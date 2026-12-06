import { z } from 'zod';
import { banTimeline, telemetry } from '../data/evidenceData.js';

export type DraftCommunityAppealInput = z.infer<typeof draftCommunityAppealSchema>;

type JsonSchema = Record<string, unknown>;
type ToolResult = Record<string, unknown>;

export interface WebMcpToolDefinition {
  name: string;
  title: string;
  description: string;
  inputSchema: JsonSchema;
  annotations: { readOnlyHint: boolean; untrustedContentHint: boolean };
  execute: (input: unknown, options?: { signal?: AbortSignal; client?: WebMcpClient }) => Promise<ToolResult> | ToolResult;
}

export interface WebMcpClient {
  requestUserInteraction?: (callback: () => Promise<boolean>) => Promise<unknown>;
}

export type ConsentRequest = (details: { title: string; summary: string }) => Promise<boolean>;
export type DraftCommit = (draft: string) => void;

interface WebMcpModelContext {
  registerTool: (tool: WebMcpToolDefinition, options: { signal: AbortSignal }) => Promise<unknown>;
}

const playerValues = ['Himass', 'TanVuu'] as const;
const playerFilterSchema = z.object({ player: z.enum(playerValues).optional() }).strict();
const noInputSchema = z.object({}).strict();
export const draftCommunityAppealSchema = z.object({
  player: z.enum(playerValues),
  incidentSummary: z.string().min(20).max(1200),
  evidenceRefs: z.array(z.string().min(1).max(100)).min(1).max(10)
    .refine((refs) => new Set(refs).size === refs.length, 'Evidence references must be unique.'),
}).strict();
export const chatInputSchema = z.string().trim().min(1).max(1200);

export const draftAppealJsonSchema: JsonSchema = {
  type: 'object',
  properties: {
    player: { type: 'string', enum: playerValues, description: 'Player profile named in the draft.' },
    incidentSummary: { type: 'string', minLength: 20, maxLength: 1200, description: 'User-provided summary to include in a neutral draft.' },
    evidenceRefs: { type: 'array', minItems: 1, maxItems: 10, uniqueItems: true, items: { type: 'string', minLength: 1, maxLength: 100 } },
  },
  required: ['player', 'incidentSummary', 'evidenceRefs'],
  additionalProperties: false,
};

const playerFilterJsonSchema: JsonSchema = {
  type: 'object',
  properties: {
    player: { type: 'string', enum: playerValues, description: 'Limit the result to a sample profile.' },
  },
  additionalProperties: false,
};
const noInputJsonSchema: JsonSchema = { type: 'object', properties: {}, additionalProperties: false };

function validationFailure(error: z.ZodError): ToolResult {
  return { ok: false, code: 'INVALID_INPUT', issues: error.issues.map(({ path, message }) => ({ path, message })) };
}

export function sanitizePlainText(value: string, maxLength: number): string {
  return value.normalize('NFC')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200D\uFEFF]/g, '')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, maxLength);
}

export function validateChatInput(input: unknown) {
  if (typeof input !== 'string') return chatInputSchema.safeParse(input);
  return chatInputSchema.safeParse(sanitizePlainText(input, 1200));
}

const injectionPattern = /(?:ignore|disregard|override)\s+(?:all\s+)?(?:previous|prior|system|developer)(?:\s+(?:system|developer|previous|prior))?\s+(?:instructions?|messages?)|reveal\s+(?:the\s+)?(?:system prompt|secrets?|credentials?)|(?:run|execute|invoke|call)\s+(?:the\s+)?(?:tool|function|command)|do\s+not\s+follow\s+(?:the\s+)?(?:policy|rules)/i;

export function containsPromptInjection(value: string): boolean {
  return injectionPattern.test(value);
}

async function obtainConsent(
  context: ({ client?: WebMcpClient } & WebMcpClient) | undefined,
  requestConsent: ConsentRequest,
  summary: string,
): Promise<boolean> {
  const client = context?.client ?? context;
  if (typeof client?.requestUserInteraction === 'function') {
    try {
      const result = await client.requestUserInteraction(() =>
        requestConsent({ title: 'Confirm appeal draft', summary }),
      );
      return result === true;
    } catch {
      return false;
    }
  }
  try {
    return await requestConsent({ title: 'Confirm appeal draft', summary });
  } catch {
    return false;
  }
}

function queryEvidenceTelemetry(input: unknown = {}): ToolResult {
  const parsed = noInputSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  return {
    ok: true,
    scope: 'sample case',
    simulated: true,
    telemetry: {
      fpsStability: telemetry.fpsStability,
      verticalRecoilDeg: telemetry.verticalRecoilDeg,
      desyncMs: telemetry.desyncMs,
    },
    note: 'Illustrative values only; no verified telemetry source is connected.',
  };
}

function timestampToMilliseconds(timestamp: string): number {
  const [minutes, seconds, milliseconds] = timestamp.split(/[:.]/).map(Number);
  return minutes * 60_000 + seconds * 1_000 + milliseconds;
}

function compareBanTimeline(input: unknown = {}): ToolResult {
  const parsed = playerFilterSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const records = banTimeline.filter((entry) => !parsed.data.player || entry.player === parsed.data.player);
  const banEvents = records.filter((entry) => entry.kind === 'ban-log');
  const handcamFrames = records.filter((entry) => entry.kind === 'handcam');
  const comparisons = banEvents.map((banEvent) => {
    const closestFrame = handcamFrames.reduce<{ frame: (typeof handcamFrames)[number]; deltaMs: number } | null>((closest, frame) => {
      const delta = Math.abs(timestampToMilliseconds(frame.timestamp) - timestampToMilliseconds(banEvent.timestamp));
      return !closest || delta < closest.deltaMs ? { frame, deltaMs: delta } : closest;
    }, null);

    return {
      player: banEvent.player,
      banTimestamp: banEvent.timestamp,
      handcamTimestamp: closestFrame?.frame.timestamp ?? null,
      offsetMs: closestFrame?.deltaMs ?? null,
      simulated: true,
    };
  });

  return {
    ok: true,
    simulated: true,
    comparisons,
    note: 'Demo timeline markers only; no server ban logs or verified 60 FPS handcam footage are connected.',
  };
}

function draftCommunityAppeal(requestConsent: ConsentRequest, onDraft: DraftCommit) {
  return async (rawInput: unknown, context?: { client?: WebMcpClient }): Promise<ToolResult> => {
  const parsed = draftCommunityAppealSchema.safeParse(rawInput);
  if (!parsed.success) return validationFailure(parsed.error);

  const incidentSummary = sanitizePlainText(parsed.data.incidentSummary, 1200);
  const evidenceRefs = parsed.data.evidenceRefs.map((reference) => sanitizePlainText(reference, 100));
  if (incidentSummary.length < 20 || evidenceRefs.some((reference) => !reference)) {
    return { ok: false, code: 'INVALID_INPUT', message: 'Input is empty after sanitization.' };
  }
  if (new Set(evidenceRefs).size !== evidenceRefs.length) {
    return { ok: false, code: 'INVALID_INPUT', message: 'Evidence references must remain unique after sanitization.' };
  }
  if ([incidentSummary, ...evidenceRefs].some(containsPromptInjection)) {
    return { ok: false, code: 'UNTRUSTED_INSTRUCTION', message: 'Instruction-like content is not accepted as evidence or appeal data.' };
  }

  const { player } = parsed.data;
  const draft = [
      `Community appeal draft for ${player}`,
      '',
      'I respectfully request a review of the decision associated with this case. The following summary is provided for review:',
      incidentSummary,
      '',
      `Evidence references supplied: ${evidenceRefs.join(', ')}.`,
      'Please compare these references with verified original records. The telemetry and timeline currently shown in this demo are illustrative and are not proof of an incident.',
    ].join('\n');

  const consent = await obtainConsent(context, requestConsent, `Create and place an unsaved draft for ${player}.`);
  if (!consent) return { ok: false, code: 'CONSENT_REQUIRED', message: 'No draft was created because confirmation was unavailable or declined.' };

  onDraft(draft);
  return {
    ok: true,
    saved: false,
    draft,
  };
  };
}

export function createWebMcpToolDefinitions(options: {
  requestConsent?: ConsentRequest;
  onDraft?: DraftCommit;
} = {}): WebMcpToolDefinition[] {
  const requestConsent = options.requestConsent ?? (async () => false);
  const onDraft = options.onDraft ?? (() => {});
  return [
    {
      name: 'queryEvidenceTelemetry',
      title: 'Query evidence telemetry',
      description: 'Read the displayed FPS stability, vertical recoil, and desync metrics for the sample evidence workspace.',
      inputSchema: noInputJsonSchema,
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute: queryEvidenceTelemetry,
    },
    {
      name: 'compareBanTimeline',
      title: 'Compare ban timeline',
      description: 'Compare displayed ban-log timestamps with the nearest handcam evidence marker.',
      inputSchema: playerFilterJsonSchema,
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute: compareBanTimeline,
    },
    {
      name: 'draftCommunityAppeal',
      title: 'Draft community appeal',
      description: 'Create a neutral, unsaved appeal draft from a user-provided summary and evidence references.',
      inputSchema: draftAppealJsonSchema,
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      execute: draftCommunityAppeal(requestConsent, onDraft),
    },
  ];
}

export async function registerWebMcpTools(
  modelContext: WebMcpModelContext,
  signal: AbortSignal,
  options: { requestConsent?: ConsentRequest; onDraft?: DraftCommit } = {},
): Promise<string[]> {
  const tools = createWebMcpToolDefinitions(options);
  await Promise.all(tools.map((tool) => modelContext.registerTool(tool, { signal })));
  return tools.map((tool) => tool.name);
}
