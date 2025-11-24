import { create } from 'zustand';
import type { Flow, Process, ModelCost } from '../types';
import { supabase } from '../lib/supabase';
import { findModelCost } from '../utils/modelCosts';

interface Settings {
  usdToIdrRate: number;
}

interface FlowState {
  flows: Flow[];
  currentFlow: Flow | null;
  modelCosts: Map<string, ModelCost>;
  settings: Settings;
  isLoading: boolean;
  error: string | null;

  // Actions
  setFlows: (flows: Flow[]) => void;
  setCurrentFlow: (flow: Flow | null) => void;
  createFlow: (name: string, totalTransactions: number) => void;
  updateFlow: (flowId: string, updates: Partial<Flow>) => void;
  deleteFlow: (flowId: string) => void;

  addProcess: (flowId: string, process: Omit<Process, 'id'>) => void;
  updateProcess: (flowId: string, processId: string, updates: Partial<Process>) => void;
  deleteProcess: (flowId: string, processId: string) => void;

  fetchModelCosts: (providers: string[]) => Promise<void>;
  calculateCosts: (flowId: string) => Promise<void>;

  updateSettings: (settings: Partial<Settings>) => void;
  loadSettings: () => void;

  loadFlows: () => Promise<void>;
  saveFlow: (flow: Flow) => Promise<void>;
}

const SETTINGS_KEY = 'app_settings';

export const useFlowStore = create<FlowState>((set, get) => ({
  flows: [],
  currentFlow: null,
  modelCosts: new Map(),
  settings: {
    usdToIdrRate: 15000, // Default rate
  },
  isLoading: false,
  error: null,

  setFlows: (flows) => set({ flows }),

  setCurrentFlow: (flow) => set({ currentFlow: flow }),

  createFlow: (name, totalTransactions) => {
    const newFlow: Flow = {
      id: crypto.randomUUID(),
      name,
      totalTransactions,
      processes: [],
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ flows: [...state.flows, newFlow], currentFlow: newFlow }));
  },

  updateFlow: (flowId, updates) => {
    set((state) => ({
      flows: state.flows.map((flow) =>
        flow.id === flowId ? { ...flow, ...updates, updatedAt: new Date().toISOString() } : flow
      ),
      currentFlow:
        state.currentFlow?.id === flowId
          ? { ...state.currentFlow, ...updates, updatedAt: new Date().toISOString() }
          : state.currentFlow,
    }));
  },

  deleteFlow: (flowId) => {
    set((state) => ({
      flows: state.flows.filter((flow) => flow.id !== flowId),
      currentFlow: state.currentFlow?.id === flowId ? null : state.currentFlow,
    }));
  },

  addProcess: (flowId, process) => {
    const newProcess: Process = {
      ...process,
      id: crypto.randomUUID(),
      enabled: process.enabled !== undefined ? process.enabled : true, // Default to enabled
    };

    set((state) => {
      const updatedFlows = state.flows.map((flow) =>
        flow.id === flowId
          ? { ...flow, processes: [...flow.processes, newProcess] }
          : flow
      );
      return {
        flows: updatedFlows,
        currentFlow:
          state.currentFlow?.id === flowId
            ? { ...state.currentFlow, processes: [...state.currentFlow.processes, newProcess] }
            : state.currentFlow,
      };
    });

    get().calculateCosts(flowId);
  },

  updateProcess: (flowId, processId, updates) => {
    set((state) => {
      const updatedFlows = state.flows.map((flow) =>
        flow.id === flowId
          ? {
              ...flow,
              processes: flow.processes.map((proc) =>
                proc.id === processId ? { ...proc, ...updates } : proc
              ),
            }
          : flow
      );
      return {
        flows: updatedFlows,
        currentFlow:
          state.currentFlow?.id === flowId
            ? {
                ...state.currentFlow,
                processes: state.currentFlow.processes.map((proc) =>
                  proc.id === processId ? { ...proc, ...updates } : proc
                ),
              }
            : state.currentFlow,
      };
    });

    get().calculateCosts(flowId);
  },

  deleteProcess: (flowId, processId) => {
    set((state) => {
      const updatedFlows = state.flows.map((flow) =>
        flow.id === flowId
          ? {
              ...flow,
              processes: flow.processes.filter((proc) => proc.id !== processId),
            }
          : flow
      );
      return {
        flows: updatedFlows,
        currentFlow:
          state.currentFlow?.id === flowId
            ? {
                ...state.currentFlow,
                processes: state.currentFlow.processes.filter((proc) => proc.id !== processId),
              }
            : state.currentFlow,
      };
    });

    get().calculateCosts(flowId);
  },

  fetchModelCosts: async () => {
    set({ isLoading: true, error: null });

    try {
      const CACHE_KEY = 'helicone_model_costs';
      const CACHE_TTL_KEY = 'helicone_model_costs_ttl';
      const TTL_HOURS = 24;

      // Check if we have cached data and it's still valid
      const cachedData = localStorage.getItem(CACHE_KEY);
      const cacheTTL = localStorage.getItem(CACHE_TTL_KEY);

      if (cachedData && cacheTTL) {
        const ttlTimestamp = parseInt(cacheTTL, 10);
        const now = Date.now();

        if (now < ttlTimestamp) {
          // Cache is still valid, use it
          console.log('Using cached model costs from localStorage');
          const parsedData = JSON.parse(cachedData);

          // Handle both array and object responses
          const modelArray: ModelCost[] = Array.isArray(parsedData) ? parsedData : parsedData.data || [];

          if (!Array.isArray(modelArray) || modelArray.length === 0) {
            console.warn('Invalid cached data format, clearing cache');
            localStorage.removeItem(CACHE_KEY);
            localStorage.removeItem(CACHE_TTL_KEY);
          } else {
            const costsMap = new Map<string, ModelCost>();

            modelArray.forEach((cost: ModelCost) => {
              costsMap.set(cost.model, cost);
              // Store normalized version with a special key prefix for lookup
              const normalized = cost.model.toLowerCase().replace(/[.\-_:]/g, '');
              costsMap.set(`_normalized_${normalized}`, cost);
            });

            console.log(`Loaded ${modelArray.length} models from cache`);
            set({ modelCosts: costsMap, isLoading: false });
            return;
          }
        } else {
          // Cache expired, clear it
          console.log('Cache expired, fetching fresh data');
          localStorage.removeItem(CACHE_KEY);
          localStorage.removeItem(CACHE_TTL_KEY);
        }
      }

      // Fetch from Helicone API (all models, no provider filter)
      console.log('Fetching model costs from Helicone API...');
      const response = await fetch('https://www.helicone.ai/api/llm-costs');

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const responseData = await response.json();
      console.log('API response type:', typeof responseData, 'Is array:', Array.isArray(responseData));

      // Handle both array and object responses
      const data: ModelCost[] = Array.isArray(responseData) ? responseData : responseData.data || [];

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Invalid API response format - no model data found');
      }

      console.log(`Fetched ${data.length} models from Helicone API`);

      // Store in localStorage with TTL
      const ttl = Date.now() + (TTL_HOURS * 60 * 60 * 1000);
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      localStorage.setItem(CACHE_TTL_KEY, ttl.toString());
      console.log(`Cached data in localStorage, expires in ${TTL_HOURS} hours`);

      // Build the Map
      const costsMap = new Map<string, ModelCost>();
      data.forEach((cost: ModelCost) => {
        costsMap.set(cost.model, cost);
        // Store normalized version with a special key prefix for lookup
        const normalized = cost.model.toLowerCase().replace(/[.\-_:]/g, '');
        costsMap.set(`_normalized_${normalized}`, cost);
      });

      console.log('Total models in cost map:', costsMap.size);
      set({ modelCosts: costsMap, isLoading: false });
    } catch (error) {
      console.error('Error in fetchModelCosts:', error);
      set({ modelCosts: new Map(), isLoading: false, error: 'Failed to fetch model costs' });
    }
  },

  calculateCosts: async (flowId) => {
    const state = get();
    const flow = state.flows.find((f) => f.id === flowId);

    if (!flow) return;

    const updatedProcesses = flow.processes.map((process) => {
      // Default enabled to true if not set
      const isEnabled = process.enabled !== false;

      // Try exact matching and normalized matching only (no AI)
      const modelCost = findModelCost(process.model, state.modelCosts);

      if (modelCost) {
        const inputCost = (process.inputTokens / 1_000_000) * modelCost.input_cost_per_1m;
        const outputCost = (process.outputTokens / 1_000_000) * modelCost.output_cost_per_1m;
        const totalCost = inputCost + outputCost;

        console.log(`Calculated cost for ${process.name} (${process.model}):`, {
          matchedModel: modelCost.model,
          inputCost,
          outputCost,
          totalCost,
          enabled: isEnabled,
        });

        return {
          ...process,
          inputCost,
          outputCost,
          totalCost,
          enabled: isEnabled,
        };
      } else {
        console.warn(`No cost found for model: ${process.model}`);
      }

      return { ...process, enabled: isEnabled };
    });

    // Only include enabled processes in total cost calculation
    const totalCost = updatedProcesses.reduce((sum, proc) => {
      return sum + ((proc.enabled !== false && proc.totalCost) ? proc.totalCost : 0);
    }, 0);
    const costPerTransaction = flow.totalTransactions > 0 ? totalCost / flow.totalTransactions : 0;

    get().updateFlow(flowId, {
      processes: updatedProcesses,
      totalCost,
      costPerTransaction,
    });
  },

  updateSettings: (newSettings) => {
    const updatedSettings = { ...get().settings, ...newSettings };
    set({ settings: updatedSettings });
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updatedSettings));
  },

  loadSettings: () => {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        set({ settings: { ...get().settings, ...settings } });
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    }
  },

  loadFlows: async () => {
    set({ isLoading: true, error: null });

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        set({ isLoading: false });
        return;
      }

      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const flows: Flow[] = (data || []).map((row: any) => ({
        id: row.id,
        name: row.name,
        totalTransactions: row.total_transactions,
        processes: row.processes || [],
        totalCost: row.total_cost,
        costPerTransaction: row.cost_per_transaction,
        userId: row.user_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      set({ flows, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load flows', isLoading: false });
    }
  },

  saveFlow: async (flow) => {
    set({ isLoading: true, error: null });

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        throw new Error('User not authenticated');
      }

      const { error } = await supabase
        .from('flows')
        .upsert({
          id: flow.id,
          user_id: user.id,
          name: flow.name,
          total_transactions: flow.totalTransactions,
          processes: flow.processes,
          total_cost: flow.totalCost,
          cost_per_transaction: flow.costPerTransaction,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      set({ isLoading: false });
    } catch (error) {
      set({ error: 'Failed to save flow', isLoading: false });
    }
  },
}));
