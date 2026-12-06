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
  annotations: { readOnlyHint: boolean };
  execute: (input: unknown, options?: { signal?: AbortSignal }) => ToolResult;
}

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

function draftCommunityAppeal(input: unknown): ToolResult {
  const parsed = draftCommunityAppealSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const { player, incidentSummary, evidenceRefs } = parsed.data;
  return {
    ok: true,
    saved: false,
    draft: [
      `Community appeal draft for ${player}`,
      '',
      'I respectfully request a review of the decision associated with this case. The following summary is provided for review:',
      incidentSummary.trim(),
      '',
      `Evidence references supplied: ${evidenceRefs.map((reference) => reference.trim()).join(', ')}.`,
      'Please compare these references with verified original records. The telemetry and timeline currently shown in this demo are illustrative and are not proof of an incident.',
    ].join('\n'),
  };
}

export function createWebMcpToolDefinitions(): WebMcpToolDefinition[] {
  return [
    {
      name: 'queryEvidenceTelemetry',
      title: 'Query evidence telemetry',
      description: 'Read the displayed FPS stability, vertical recoil, and desync metrics for the sample evidence workspace.',
      inputSchema: noInputJsonSchema,
      annotations: { readOnlyHint: true },
      execute: queryEvidenceTelemetry,
    },
    {
      name: 'compareBanTimeline',
      title: 'Compare ban timeline',
      description: 'Compare displayed ban-log timestamps with the nearest handcam evidence marker.',
      inputSchema: playerFilterJsonSchema,
      annotations: { readOnlyHint: true },
      execute: compareBanTimeline,
    },
    {
      name: 'draftCommunityAppeal',
      title: 'Draft community appeal',
      description: 'Create a neutral, unsaved appeal draft from a user-provided summary and evidence references.',
      inputSchema: draftAppealJsonSchema,
      annotations: { readOnlyHint: false },
      execute: draftCommunityAppeal,
    },
  ];
}

export async function registerWebMcpTools(modelContext: WebMcpModelContext, signal: AbortSignal): Promise<string[]> {
  const tools = createWebMcpToolDefinitions();
  await Promise.all(tools.map((tool) => modelContext.registerTool(tool, { signal })));
  return tools.map((tool) => tool.name);
}
