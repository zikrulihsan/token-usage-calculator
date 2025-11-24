import { useState, useEffect } from 'react';
import { useFlowStore } from '../store/useFlowStore';
import { ProcessTable } from './ProcessTable';
import { BatchInput } from './BatchInput';

interface CostSummaryProps {
  totalCost: number;
  costPerTransaction: number;
  totalTransactions: number;
}

const CostSummary = ({ totalCost, costPerTransaction, totalTransactions }: CostSummaryProps) => {
  const { settings } = useFlowStore();

  const totalCostIDR = totalCost * settings.usdToIdrRate;
  const costPerTransactionIDR = costPerTransaction * settings.usdToIdrRate;

  return (
    <div className="summary-grid">
      <div className="summary-item">
        <span className="summary-label">Total Cost:</span>
        <div className="summary-value-group">
          <span className="summary-value">${totalCost.toFixed(6)}</span>
          <span className="summary-value-secondary">
            Rp {totalCostIDR.toLocaleString('id-ID', { maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>
      <div className="summary-item">
        <span className="summary-label">Cost per Transaction:</span>
        <div className="summary-value-group">
          <span className="summary-value">${costPerTransaction.toFixed(6)}</span>
          <span className="summary-value-secondary">
            Rp {costPerTransactionIDR.toLocaleString('id-ID', { maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>
      <div className="summary-item">
        <span className="summary-label">Total Transactions:</span>
        <span className="summary-value">{totalTransactions.toLocaleString()}</span>
      </div>
    </div>
  );
};

export const FlowEditor = () => {
  const { currentFlow, updateFlow, saveFlow } = useFlowStore();
  const [name, setName] = useState('');
  const [totalTransactions, setTotalTransactions] = useState(1);
  const [showBatchInput, setShowBatchInput] = useState(false);

  useEffect(() => {
    if (currentFlow) {
      setName(currentFlow.name);
      setTotalTransactions(currentFlow.totalTransactions);
    }
  }, [currentFlow]);

  const handleSave = async () => {
    if (!currentFlow) return;

    updateFlow(currentFlow.id, {
      name,
      totalTransactions,
    });

    await saveFlow({
      ...currentFlow,
      name,
      totalTransactions,
    });
  };

  if (!currentFlow) {
    return (
      <div className="flow-editor empty">
        <p>Select a flow or create a new one to get started</p>
      </div>
    );
  }

  return (
    <div className="flow-editor">
      <div className="flow-editor-header">
        <div className="form-group">
          <label htmlFor="flowName">Flow Name</label>
          <input
            id="flowName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter flow name"
          />
        </div>
        <div className="form-group">
          <label htmlFor="totalTransactions">Total Transactions</label>
          <input
            id="totalTransactions"
            type="number"
            value={totalTransactions}
            onChange={(e) => setTotalTransactions(Number(e.target.value))}
            min="1"
          />
        </div>
        <button onClick={handleSave} className="btn-primary">
          Save Flow
        </button>
      </div>

      <div className="flow-editor-actions">
        <button
          onClick={() => setShowBatchInput(!showBatchInput)}
          className="btn-secondary"
        >
          {showBatchInput ? 'Hide' : 'Show'} Batch Input
        </button>
      </div>

      {showBatchInput && <BatchInput flowId={currentFlow.id} />}

      <div className="flow-editor-content">
        <ProcessTable flowId={currentFlow.id} />
      </div>

      {currentFlow.totalCost !== undefined && (
        <div className="flow-summary">
          <div className="summary-card">
            <h3>Cost Summary</h3>
            <CostSummary
              totalCost={currentFlow.totalCost}
              costPerTransaction={currentFlow.costPerTransaction || 0}
              totalTransactions={currentFlow.totalTransactions}
            />
          </div>
        </div>
      )}
    </div>
  );
};
