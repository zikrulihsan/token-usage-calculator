import { useEffect } from 'react';
import { useFlowStore } from '../store/useFlowStore';

interface FlowListProps {
  onSelectFlow: (flowId: string) => void;
  onNewFlow: () => void;
}

export const FlowList = ({ onSelectFlow, onNewFlow }: FlowListProps) => {
  const { flows, currentFlow, loadFlows, deleteFlow, isLoading } = useFlowStore();

  useEffect(() => {
    loadFlows();
  }, []);

  const handleDelete = async (flowId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this flow?')) {
      deleteFlow(flowId);
    }
  };

  if (isLoading) {
    return <div className="loading">Loading flows...</div>;
  }

  return (
    <div className="flow-list">
      <div className="flow-list-header">
        <h2>Your Flows</h2>
        <button onClick={onNewFlow} className="btn-primary">
          + New Flow
        </button>
      </div>
      <div className="flow-items">
        {flows.length === 0 ? (
          <p className="empty-state">No flows yet. Create your first flow!</p>
        ) : (
          flows.map((flow) => (
            <div
              key={flow.id}
              className={`flow-item ${currentFlow?.id === flow.id ? 'active' : ''}`}
              onClick={() => onSelectFlow(flow.id)}
            >
              <div className="flow-item-header">
                <h3>{flow.name}</h3>
                <button
                  onClick={(e) => handleDelete(flow.id, e)}
                  className="btn-delete"
                  aria-label="Delete flow"
                >
                  ×
                </button>
              </div>
              <div className="flow-item-details">
                <p>Processes: {flow.processes.length}</p>
                <p>Transactions: {flow.totalTransactions.toLocaleString()}</p>
                {flow.costPerTransaction !== undefined && (
                  <p className="cost">
                    Cost/Transaction: ${flow.costPerTransaction.toFixed(6)}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
