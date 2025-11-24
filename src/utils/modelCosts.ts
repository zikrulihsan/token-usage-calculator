import type { ModelCost } from '../types';

// Fallback costs for models not in Helicone or with custom names
// Costs are per million tokens
export const FALLBACK_MODEL_COSTS: Record<string, ModelCost> = {
  // OpenAI GPT-4 variants
  'gpt-4.1': {
    model: 'gpt-4.1',
    prompt_cost: 30.0,
    completion_cost: 60.0,
    provider: 'openai',
  },
  'gpt-4': {
    model: 'gpt-4',
    prompt_cost: 30.0,
    completion_cost: 60.0,
    provider: 'openai',
  },
  'gpt-4-turbo': {
    model: 'gpt-4-turbo',
    prompt_cost: 10.0,
    completion_cost: 30.0,
    provider: 'openai',
  },
  'gpt-4o': {
    model: 'gpt-4o',
    prompt_cost: 2.5,
    completion_cost: 10.0,
    provider: 'openai',
  },
  'gpt-4o-mini': {
    model: 'gpt-4o-mini',
    prompt_cost: 0.15,
    completion_cost: 0.6,
    provider: 'openai',
  },
  'gpt-4.1-mini': {
    model: 'gpt-4.1-mini',
    prompt_cost: 0.15,
    completion_cost: 0.6,
    provider: 'openai',
  },
  'gpt4.1-mini': {
    model: 'gpt4.1-mini',
    prompt_cost: 0.15,
    completion_cost: 0.6,
    provider: 'openai',
  },
  'gpt-3.5-turbo': {
    model: 'gpt-3.5-turbo',
    prompt_cost: 0.5,
    completion_cost: 1.5,
    provider: 'openai',
  },
  // Anthropic Claude variants
  'claude-3-opus': {
    model: 'claude-3-opus',
    prompt_cost: 15.0,
    completion_cost: 75.0,
    provider: 'anthropic',
  },
  'claude-3-sonnet': {
    model: 'claude-3-sonnet',
    prompt_cost: 3.0,
    completion_cost: 15.0,
    provider: 'anthropic',
  },
  'claude-3-haiku': {
    model: 'claude-3-haiku',
    prompt_cost: 0.25,
    completion_cost: 1.25,
    provider: 'anthropic',
  },
  'claude-3-5-sonnet': {
    model: 'claude-3-5-sonnet',
    prompt_cost: 3.0,
    completion_cost: 15.0,
    provider: 'anthropic',
  },
  'claude-sonnet-4-5': {
    model: 'claude-sonnet-4-5',
    prompt_cost: 3.0,
    completion_cost: 15.0,
    provider: 'anthropic',
  },
  // AWS Bedrock Claude models
  'us.anthropic.claude-3-5-sonnet-20241022-v2:0': {
    model: 'us.anthropic.claude-3-5-sonnet-20241022-v2:0',
    prompt_cost: 3.0,
    completion_cost: 15.0,
    provider: 'anthropic',
  },
  'us.anthropic.claude-3-7-sonnet-20250219-v1:0': {
    model: 'us.anthropic.claude-3-7-sonnet-20250219-v1:0',
    prompt_cost: 3.0,
    completion_cost: 15.0,
    provider: 'anthropic',
  },
  'us.anthropic.claude-sonnet-4-5-20250929-v1:0': {
    model: 'us.anthropic.claude-sonnet-4-5-20250929-v1:0',
    prompt_cost: 3.0,
    completion_cost: 15.0,
    provider: 'anthropic',
  },
  // OpenAI Embeddings
  'text-embedding-3-large': {
    model: 'text-embedding-3-large',
    prompt_cost: 0.13,
    completion_cost: 0.0,
    provider: 'openai',
  },
  'text-embedding-3-small': {
    model: 'text-embedding-3-small',
    prompt_cost: 0.02,
    completion_cost: 0.0,
    provider: 'openai',
  },
  'text-eml': {
    model: 'text-eml',
    prompt_cost: 0.13,
    completion_cost: 0.0,
    provider: 'openai',
  },
};

export function findModelCost(modelName: string, costsMap: Map<string, ModelCost>): ModelCost | undefined {
  // Try exact match first
  let cost = costsMap.get(modelName);
  if (cost) return cost;

  // Try normalized version with prefix
  const normalized = modelName.toLowerCase().replace(/[.\-_:]/g, '');
  cost = costsMap.get(`_normalized_${normalized}`);
  if (cost) return cost;

  // No fallback - return undefined if not found
  return undefined;
}
