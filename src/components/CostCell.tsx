import { useState } from 'react';
import { useFlowStore } from '../store/useFlowStore';

interface CostCellProps {
  cost: number | undefined;
  label: string;
  details?: string;
  className?: string;
}

export const CostCell = ({ cost, label, details, className = '' }: CostCellProps) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const { settings } = useFlowStore();

  if (cost === undefined) {
    return <td className={`cost-cell ${className}`}>-</td>;
  }

  const idrCost = cost * settings.usdToIdrRate;

  return (
    <td
      className={`cost-cell ${className}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      style={{ position: 'relative' }}
    >
      <div className="cost-display">
        <div className="cost-usd">${cost.toFixed(6)}</div>
        <div className="cost-idr">Rp {idrCost.toLocaleString('id-ID', { maximumFractionDigits: 2 })}</div>
      </div>
      {showTooltip && details && (
        <div className="cost-tooltip">
          <div className="cost-tooltip-content">
            <strong>{label}</strong>
            <div className="cost-tooltip-details">{details}</div>
            <div className="cost-tooltip-details" style={{ marginTop: '0.5rem' }}>
              IDR: Rp {idrCost.toLocaleString('id-ID', { maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      )}
    </td>
  );
};
