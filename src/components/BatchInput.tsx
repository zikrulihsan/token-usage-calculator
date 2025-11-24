import { useState } from 'react';
import { useFlowStore } from '../store/useFlowStore';

interface BatchInputProps {
  flowId: string;
}

interface BatchInputRow {
  processName: string;
  inputTokens: number;
  outputTokens: number;
}

export const BatchInput = ({ flowId }: BatchInputProps) => {
  const [inputText, setInputText] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [error, setError] = useState('');
  const { addProcess, modelCosts } = useFlowStore();

  // Get available models from the loaded model costs
  const availableModels = Array.from(modelCosts.entries())
    .filter(([key, cost]) => {
      // Filter out normalized keys
      return !key.includes('_normalized_') && key === cost.model;
    })
    .map(([key]) => key)
    .sort();

  const parseBatchInput = (text: string): BatchInputRow[] => {
    const lines = text.trim().split('\n');
    const rows: BatchInputRow[] = [];

    for (const line of lines) {
      const parts = line.split('\t');
      if (parts.length !== 3) {
        throw new Error(`Invalid format: expected 3 tab-separated values, got ${parts.length}`);
      }

      const [processName, inputTokensStr, outputTokensStr] = parts;
      const inputTokens = parseInt(inputTokensStr, 10);
      const outputTokens = parseInt(outputTokensStr, 10);

      if (isNaN(inputTokens) || isNaN(outputTokens)) {
        throw new Error(`Invalid token values for process: ${processName}`);
      }

      rows.push({
        processName: processName.trim(),
        inputTokens,
        outputTokens,
      });
    }

    return rows;
  };

  const handleImport = () => {
    setError('');

    if (!inputText.trim()) {
      setError('Please enter batch data');
      return;
    }

    if (!selectedModel) {
      setError('Please select a model');
      return;
    }

    try {
      const rows = parseBatchInput(inputText);

      rows.forEach((row) => {
        addProcess(flowId, {
          name: row.processName,
          model: selectedModel,
          inputTokens: row.inputTokens,
          outputTokens: row.outputTokens,
        });
      });

      setInputText('');
      alert(`Successfully imported ${rows.length} processes with model: ${selectedModel}`);
    } catch (err: any) {
      setError(err.message || 'Failed to parse batch input');
    }
  };

  return (
    <div className="batch-input">
      <h3>Batch Input</h3>
      <p className="batch-input-help">
        Select a model and paste tab-separated data in the format: process_name [TAB] input_tokens [TAB] output_tokens
      </p>
      {error && <div className="error-message">{error}</div>}

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
          Select Model for All Processes:
        </label>
        <select
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="model-select"
          style={{ width: '100%', padding: '0.5rem' }}
        >
          <option value="">-- Select a model --</option>
          {availableModels.map((model) => {
            const cost = modelCosts.get(model);
            const label = cost
              ? `${model} - Input: $${cost.input_cost_per_1m}/1M | Output: $${cost.output_cost_per_1m}/1M`
              : model;
            return (
              <option key={model} value={model}>
                {label}
              </option>
            );
          })}
        </select>
      </div>

      <textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="process_query_intent	1759842	113610
generate_llm_categorized	4642501	868832"
        rows={10}
      />
      <button onClick={handleImport} className="btn-primary">
        Import Processes
      </button>
    </div>
  );
};
