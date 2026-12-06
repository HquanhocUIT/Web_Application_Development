import test from 'node:test';
import assert from 'node:assert/strict';
import { telemetry } from '../src/data/evidenceData.js';
import { createWebMcpToolDefinitions, draftAppealJsonSchema, registerWebMcpTools } from '../src/lib/webMcpTools.ts';
import { findModelContext } from '../src/hooks/useWebMcpChatTools.js';

function toolsByName() {
  return Object.fromEntries(createWebMcpToolDefinitions().map((tool) => [tool.name, tool]));
}

test('registers three tools with read-only annotations on queries and a strict schema on drafts', () => {
  const tools = toolsByName();

  assert.deepEqual(Object.keys(tools).sort(), ['compareBanTimeline', 'draftCommunityAppeal', 'queryEvidenceTelemetry']);
  assert.equal(tools.queryEvidenceTelemetry.annotations.readOnlyHint, true);
  assert.equal(tools.compareBanTimeline.annotations.readOnlyHint, true);
  assert.equal(tools.draftCommunityAppeal.annotations.readOnlyHint, false);
  assert.equal(draftAppealJsonSchema.additionalProperties, false);
  assert.deepEqual(draftAppealJsonSchema.required, ['player', 'incidentSummary', 'evidenceRefs']);
});

test('telemetry tool returns the dashboard FPS stability, recoil, and desync values', () => {
  const result = toolsByName().queryEvidenceTelemetry.execute();

  assert.deepEqual(result.telemetry, {
    fpsStability: telemetry.fpsStability,
    verticalRecoilDeg: telemetry.verticalRecoilDeg,
    desyncMs: telemetry.desyncMs,
  });
  assert.equal(result.simulated, true);
  assert.equal(result.scope, 'sample case');
});

test('timeline tool compares a ban timestamp with the closest handcam marker', () => {
  const result = toolsByName().compareBanTimeline.execute({ player: 'Himass' });

  assert.equal(result.comparisons.length, 1);
  assert.equal(result.comparisons[0].banTimestamp, '02:14.280');
  assert.equal(result.comparisons[0].handcamTimestamp, '02:14.322');
  assert.equal(result.comparisons[0].offsetMs, 42);
  assert.equal(result.simulated, true);
});

test('appeal draft validates strict input and returns an unsaved draft', () => {
  const draftTool = toolsByName().draftCommunityAppeal;
  const valid = draftTool.execute({
    player: 'TanVuu',
    incidentSummary: 'Please review the decision using the original source records.',
    evidenceRefs: ['demo-frame-01'],
  });
  const invalid = draftTool.execute({
    player: 'TanVuu',
    incidentSummary: 'Please review the decision using the original source records.',
    evidenceRefs: ['demo-frame-01'],
    unexpected: 'rejected by strict validation',
  });
  const duplicateRefs = draftTool.execute({
    player: 'TanVuu',
    incidentSummary: 'Please review the decision using the original source records.',
    evidenceRefs: ['demo-frame-01', 'demo-frame-01'],
  });

  assert.equal(valid.ok, true);
  assert.equal(valid.saved, false);
  assert.match(valid.draft, /illustrative/);
  assert.equal(invalid.ok, false);
  assert.equal(invalid.code, 'INVALID_INPUT');
  assert.equal(duplicateRefs.ok, false);
});

test('registration passes AbortSignal to each API call for component cleanup', async () => {
  const controller = new AbortController();
  const registrations = [];
  const modelContext = {
    async registerTool(tool, options) {
      registrations.push({ name: tool.name, signal: options.signal });
    },
  };

  const names = await registerWebMcpTools(modelContext, controller.signal);
  controller.abort();

  assert.equal(registrations.length, 3);
  assert.deepEqual(names.sort(), ['compareBanTimeline', 'draftCommunityAppeal', 'queryEvidenceTelemetry']);
  assert.ok(registrations.every(({ signal }) => signal === controller.signal && signal.aborted));
});

test('prefers current document.modelContext and falls back to legacy navigator.modelContext', () => {
  const currentContext = { registerTool() {} };
  const legacyContext = { registerTool() {} };

  assert.equal(findModelContext({ modelContext: currentContext }, { modelContext: legacyContext }), currentContext);
  assert.equal(findModelContext({}, { modelContext: legacyContext }), legacyContext);
  assert.equal(findModelContext({}, {}), undefined);
});
