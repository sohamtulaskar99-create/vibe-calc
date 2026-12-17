import React from 'react';
import './History.css';

interface HistoryProps {
  history: Array<{ expression: string; result: string }>;
  onClear: () => void;
  onSelect: (result: string) => void;
}

export const History: React.FC<HistoryProps> = ({ history, onClear, onSelect }) => {
  if (history.length === 0) return null;

  return (
    <div className="history-panel">
      <div className="history-header">
        <span>History</span>
        <button className="clear-history" onClick={onClear} aria-label="Clear history">
          Clear
        </button>
      </div>
      <div className="history-list">
        {history.slice().reverse().map((item, index) => (
          <div
            key={index}
            className="history-item"
            onClick={() => onSelect(item.result)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(item.result);
              }
            }}
          >
            <span className="history-expression">{item.expression}</span>
            <span className="history-result">= {item.result}</span>
          </div>
        ))}
      </div>
    </div>
  );
};