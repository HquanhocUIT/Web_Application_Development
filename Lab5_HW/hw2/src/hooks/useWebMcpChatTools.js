import { useEffect, useState } from 'react';
import { registerWebMcpTools } from '../lib/webMcpTools.ts';

function findModelContext(documentHost = document, navigatorHost = navigator) {
  const legacyNavigatorContext = 'modelContext' in navigatorHost ? navigatorHost.modelContext : undefined;
  return documentHost.modelContext ?? legacyNavigatorContext;
}

function useWebMcpChatTools({ requestConsent, onDraft } = {}) {
  const [state, setState] = useState({ status: 'checking', toolNames: [], message: '' });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    let modelContext;
    try {
      modelContext = findModelContext();
    } catch {
      modelContext = undefined;
    }

    if (!modelContext || typeof modelContext.registerTool !== 'function') {
      setState({
        status: 'unsupported',
        toolNames: [],
        message: 'This browser does not expose WebMCP yet. The copilot interface remains available.',
      });
      return () => controller.abort();
    }

    const toolNames = ['queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal'];
    setState({ status: 'registering', toolNames, message: 'Registering browser tools…' });

    async function registerTools() {
      try {
        await registerWebMcpTools(modelContext, controller.signal, { requestConsent, onDraft });
        if (active) {
          setState({ status: 'ready', toolNames, message: '3 WebMCP tools are ready in this browser.' });
        }
      } catch (error) {
        if (active && !controller.signal.aborted) {
          setState({ status: 'error', toolNames: [], message: error instanceof Error ? error.message : 'WebMCP tool registration failed.' });
          controller.abort();
        }
      }
    }

    void registerTools();
    return () => {
      active = false;
      // The WebMCP API unregisters tools by aborting the signal passed to registerTool().
      controller.abort();
    };
  }, [requestConsent, onDraft]);

  return state;
}

export { useWebMcpChatTools, findModelContext };
