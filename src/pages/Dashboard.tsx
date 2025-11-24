import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useFlowStore } from '../store/useFlowStore';
import { FlowList } from '../components/FlowList';
import { FlowEditor } from '../components/FlowEditor';

export const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { flows, createFlow, setCurrentFlow } = useFlowStore();
  const [showNewFlowModal, setShowNewFlowModal] = useState(false);
  const [newFlowName, setNewFlowName] = useState('');
  const [newFlowTransactions, setNewFlowTransactions] = useState(1);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const handleSelectFlow = (flowId: string) => {
    const flow = flows.find((f) => f.id === flowId);
    if (flow) {
      setCurrentFlow(flow);
    }
  };

  const handleCreateFlow = () => {
    if (!newFlowName.trim()) {
      alert('Please enter a flow name');
      return;
    }

    createFlow(newFlowName, newFlowTransactions);
    setNewFlowName('');
    setNewFlowTransactions(1);
    setShowNewFlowModal(false);
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Token Usage Calculator</h1>
        <div className="header-actions">
          <span className="user-email">{user?.email}</span>
          <button onClick={() => navigate('/settings')} className="btn-secondary">
            Settings
          </button>
          <button onClick={handleSignOut} className="btn-secondary">
            Sign Out
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <aside className="dashboard-sidebar">
          <FlowList
            onSelectFlow={handleSelectFlow}
            onNewFlow={() => setShowNewFlowModal(true)}
          />
        </aside>

        <main className="dashboard-main">
          <FlowEditor />
        </main>
      </div>

      {showNewFlowModal && (
        <div className="modal-overlay" onClick={() => setShowNewFlowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Flow</h2>
              <button
                onClick={() => setShowNewFlowModal(false)}
                className="btn-close"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="flowName">Flow Name</label>
                <input
                  id="flowName"
                  type="text"
                  value={newFlowName}
                  onChange={(e) => setNewFlowName(e.target.value)}
                  placeholder="Enter flow name"
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label htmlFor="transactions">Total Transactions</label>
                <input
                  id="transactions"
                  type="number"
                  value={newFlowTransactions}
                  onChange={(e) => setNewFlowTransactions(Number(e.target.value))}
                  min="1"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowNewFlowModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handleCreateFlow} className="btn-primary">
                Create Flow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
