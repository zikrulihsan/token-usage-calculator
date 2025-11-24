import { useState, useEffect } from 'react';
import { useFlowStore } from '../store/useFlowStore';
import type { Process } from '../types';
import { CostCell } from './CostCell';

interface ProcessTableProps {
  flowId: string;
}

export const ProcessTable = ({ flowId }: ProcessTableProps) => {
  const { flows, addProcess, updateProcess, deleteProcess, fetchModelCosts, calculateCosts, modelCosts } = useFlowStore();
  const flow = flows.find((f) => f.id === flowId);

  // Provider filter state
  const [selectedProviders, setSelectedProviders] = useState<Set<string>>(new Set(['ANTHROPIC', 'OPENAI']));

  // Get unique providers from model costs
  const allProviders = Array.from(
    new Set(
      Array.from(modelCosts.values())
        .map((cost) => cost.provider)
        .filter(Boolean)
    )
  ).sort();

  // Get available models from the loaded model costs, filtered by selected providers
  const availableModels = Array.from(modelCosts.entries())
    .filter(([key, cost]) => {
      // Filter out normalized keys
      if (key.includes('_normalized_') || key !== cost.model) return false;
      // Filter by selected providers
      return selectedProviders.has(cost.provider);
    })
    .map(([key]) => key)
    .sort();

  const [newProcess, setNewProcess] = useState({
    name: '',
    model: '',
    inputTokens: 0,
    outputTokens: 0,
  });

  const toggleProvider = (provider: string) => {
    setSelectedProviders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(provider)) {
        newSet.delete(provider);
      } else {
        newSet.add(provider);
      }
      return newSet;
    });
  };

  useEffect(() => {
    // Fetch model costs on mount (will use cache if available)
    fetchModelCosts().then(() => {
      if (flow && flow.processes.length > 0) {
        calculateCosts(flowId);
      }
    });
  }, []);

  useEffect(() => {
    // Recalculate costs when processes change
    if (flow && flow.processes.length > 0 && modelCosts.size > 0) {
      calculateCosts(flowId);
    }
  }, [flow?.processes.length]);

  const handleAddProcess = () => {
    if (!newProcess.name || !newProcess.model) {
      alert('Please fill in process name and model');
      return;
    }

    addProcess(flowId, newProcess);
    setNewProcess({ name: '', model: '', inputTokens: 0, outputTokens: 0 });
  };

  const handleUpdateProcess = (processId: string, field: keyof Process, value: any) => {
    updateProcess(flowId, processId, { [field]: value });
  };

  const handleDeleteProcess = (processId: string) => {
    if (confirm('Are you sure you want to delete this process?')) {
      deleteProcess(flowId, processId);
    }
  };

  if (!flow) return null;

  return (
    <div className="process-table">
      <h3>Processes</h3>

      {/* Provider Filter */}
      <div className="provider-filter">
        <label className="provider-filter-label">Filter by Provider:</label>
        <div className="provider-checkboxes">
          {allProviders.map((provider) => (
            <label key={provider} className="provider-checkbox">
              <input
                type="checkbox"
                checked={selectedProviders.has(provider)}
                onChange={() => toggleProvider(provider)}
              />
              <span>{provider}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="add-process-form">
        <input
          type="text"
          placeholder="Process name"
          value={newProcess.name}
          onChange={(e) => setNewProcess({ ...newProcess, name: e.target.value })}
        />
        <select
          value={newProcess.model}
          onChange={(e) => setNewProcess({ ...newProcess, model: e.target.value })}
          className="model-select"
        >
          <option value=""></option>
          {availableModels.map((model) => {
            const cost = modelCosts.get(model);
            const label = cost
              ? `${model} - Input: $${cost.input_cost_per_1m}/1M | Output: $${cost.output_cost_per_1m}/1M`
              : model;
            return (
              <option
                key={model}
                value={model}
              >
                {label}
              </option>
            );
          })}
        </select>
        <input
          type="number"
          placeholder="Input tokens"
          value={newProcess.inputTokens}
          onChange={(e) => setNewProcess({ ...newProcess, inputTokens: Number(e.target.value) })}
        />
        <input
          type="number"
          placeholder="Output tokens"
          value={newProcess.outputTokens}
          onChange={(e) => setNewProcess({ ...newProcess, outputTokens: Number(e.target.value) })}
        />
        <button onClick={handleAddProcess} className="btn-primary">
          Add Process
        </button>
      </div>

      {flow.processes.length === 0 ? (
        <p className="empty-state">No processes yet. Add your first process above!</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Enabled</th>
                <th>Process Name</th>
                <th>Model</th>
                <th>Input Tokens</th>
                <th>Output Tokens</th>
                <th>Input Cost</th>
                <th>Output Cost</th>
                <th>Total Cost</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {flow.processes.map((process) => (
                <tr key={process.id} className={process.enabled === false ? 'row-disabled' : ''}>
                  <td className="toggle-cell">
                    <button
                      onClick={() => handleUpdateProcess(process.id, 'enabled', process.enabled === false)}
                      className={`btn-toggle ${process.enabled !== false ? 'enabled' : 'disabled'}`}
                      aria-label={process.enabled !== false ? 'Disable process' : 'Enable process'}
                      title={process.enabled !== false ? 'Click to exclude from calculation' : 'Click to include in calculation'}
                    >
                      {process.enabled !== false ? '✓' : '✕'}
                    </button>
                  </td>
                  <td>
                    <input
                      type="text"
                      value={process.name}
                      onChange={(e) => handleUpdateProcess(process.id, 'name', e.target.value)}
                    />
                  </td>
                  <td className="model-cell">
                    <select
                      value={process.model}
                      onChange={(e) => handleUpdateProcess(process.id, 'model', e.target.value)}
                      className="model-select"
                    >
                      {/* Keep current model in dropdown even if not in list */}
                      {!availableModels.includes(process.model) && (
                        <option value={process.model}>{process.model} (custom)</option>
                      )}
                      {availableModels.map((model) => {
                        const cost = modelCosts.get(model);
                        const label = cost
                          ? `${model} - Input: $${cost.input_cost_per_1m}/1M | Output: $${cost.output_cost_per_1m}/1M`
                          : model;
                        return (
                          <option
                            key={model}
                            value={model}
                          >
                            {label}
                          </option>
                        );
                      })}
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      value={process.inputTokens}
                      onChange={(e) =>
                        handleUpdateProcess(process.id, 'inputTokens', Number(e.target.value))
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={process.outputTokens}
                      onChange={(e) =>
                        handleUpdateProcess(process.id, 'outputTokens', Number(e.target.value))
                      }
                    />
                  </td>
                  <CostCell
                    cost={process.inputCost}
                    label="Input Cost Details"
                    details={`${process.inputTokens.toLocaleString()} tokens × ${modelCosts.get(process.model)?.input_cost_per_1m || 0}/1M = $${(process.inputCost || 0).toFixed(6)}`}
                  />
                  <CostCell
                    cost={process.outputCost}
                    label="Output Cost Details"
                    details={`${process.outputTokens.toLocaleString()} tokens × ${modelCosts.get(process.model)?.output_cost_per_1m || 0}/1M = $${(process.outputCost || 0).toFixed(6)}`}
                  />
                  <CostCell
                    cost={process.totalCost}
                    label="Total Cost Breakdown"
                    details={`Input: $${(process.inputCost || 0).toFixed(6)} + Output: $${(process.outputCost || 0).toFixed(6)}`}
                    className="total"
                  />
                  <td>
                    <button
                      onClick={() => handleDeleteProcess(process.id)}
                      className="btn-delete"
                      aria-label="Delete process"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
