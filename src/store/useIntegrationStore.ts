// =========================================================================
// Integration Store (Zustand)
// Manages external AI agent connections, API credentials, and live telemetry
// =========================================================================

import { create } from 'zustand';
import { AgentIntegration, ApiRequestLog, AdminStats } from '../types';
import { agentApiClient } from '../services/agentApiClient';

interface IntegrationState {
  integrations: AgentIntegration[];
  logs: ApiRequestLog[];
  stats: AdminStats | null;
  isLoading: boolean;
  activeTestKey: string;

  initIntegrations: () => Promise<void>;
  registerIntegration: (data: {
    app_name: string;
    contact_email?: string;
    description?: string;
    permissions?: string[];
  }) => Promise<any>;
  revokeIntegration: (id: string) => Promise<void>;
  toggleIntegration: (id: string) => Promise<void>;
  regenerateKey: (id: string) => Promise<string | null>;
  refreshLogs: () => Promise<void>;
  refreshStats: () => Promise<void>;
  setActiveTestKey: (key: string) => void;
}

export const useIntegrationStore = create<IntegrationState>((set, get) => ({
  integrations: [],
  logs: [],
  stats: null,
  isLoading: true,
  activeTestKey: 'mrk_live_demo_ai_agent_key_2026',

  initIntegrations: async () => {
    set({ isLoading: true });
    try {
      const [integrations, logs, stats] = await Promise.all([
        agentApiClient.getAdminIntegrations(),
        agentApiClient.getAdminLogs(50),
        agentApiClient.getAdminStats(),
      ]);
      set({ integrations, logs, stats, isLoading: false });
    } catch (err) {
      console.error('Failed to init integrations:', err);
      set({ isLoading: false });
    }
  },

  registerIntegration: async (data) => {
    const res = await agentApiClient.registerIntegration(data);
    await get().initIntegrations();
    return res;
  },

  revokeIntegration: async (id: string) => {
    await agentApiClient.revokeIntegration(id);
    await get().initIntegrations();
  },

  toggleIntegration: async (id: string) => {
    await agentApiClient.toggleIntegration(id);
    await get().initIntegrations();
  },

  regenerateKey: async (id: string) => {
    const res = await agentApiClient.regenerateKey(id);
    await get().initIntegrations();
    return res.api_key || null;
  },

  refreshLogs: async () => {
    const logs = await agentApiClient.getAdminLogs(50);
    set({ logs });
  },

  refreshStats: async () => {
    const stats = await agentApiClient.getAdminStats();
    set({ stats });
  },

  setActiveTestKey: (activeTestKey: string) => {
    set({ activeTestKey });
  },
}));
