export interface Process {
  id: string;
  name: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  inputCost?: number;
  outputCost?: number;
  totalCost?: number;
  enabled?: boolean;
}

export interface Flow {
  id: string;
  name: string;
  totalTransactions: number;
  processes: Process[];
  totalCost?: number;
  costPerTransaction?: number;
  userId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ModelCost {
  model: string;
  provider: string;
  operator: string;
  input_cost_per_1m: number;
  output_cost_per_1m: number;
  prompt_cache_write_per_1m?: number;
  prompt_cache_read_per_1m?: number;
  prompt_audio_per_1m?: number;
  completion_audio_per_1m?: number;
  per_image?: number;
  show_in_playground?: boolean;
}

export interface BatchInputRow {
  processName: string;
  inputTokens: number;
  outputTokens: number;
}
