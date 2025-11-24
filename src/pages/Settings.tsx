import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFlowStore } from '../store/useFlowStore';

export const Settings = () => {
  const navigate = useNavigate();
  const { settings, updateSettings } = useFlowStore();
  const [usdToIdrRate, setUsdToIdrRate] = useState(settings.usdToIdrRate.toString());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setUsdToIdrRate(settings.usdToIdrRate.toString());
  }, [settings.usdToIdrRate]);

  const handleSave = () => {
    const rate = parseFloat(usdToIdrRate);
    if (isNaN(rate) || rate <= 0) {
      alert('Please enter a valid exchange rate');
      return;
    }

    updateSettings({ usdToIdrRate: rate });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <button onClick={() => navigate('/')} className="btn-secondary">
          Back to Dashboard
        </button>
      </div>

      <div className="settings-content">
        <div className="settings-card">
          <h2>Currency Settings</h2>

          <div className="form-group">
            <label htmlFor="usd-to-idr">
              USD to IDR Exchange Rate
            </label>
            <input
              id="usd-to-idr"
              type="number"
              value={usdToIdrRate}
              onChange={(e) => setUsdToIdrRate(e.target.value)}
              placeholder="15000"
              step="1"
              min="0"
            />
            <p className="help-text">
              Enter the current exchange rate from US Dollar to Indonesian Rupiah.
              This will be used to display costs in both USD and IDR.
            </p>
          </div>

          <div className="settings-actions">
            <button onClick={handleSave} className="btn-primary">
              Save Settings
            </button>
            {saved && <span className="save-indicator">Saved successfully!</span>}
          </div>
        </div>

        <div className="settings-card">
          <h2>Current Exchange Rate</h2>
          <div className="exchange-rate-display">
            <div className="rate-item">
              <span className="rate-label">1 USD =</span>
              <span className="rate-value">Rp {settings.usdToIdrRate.toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
