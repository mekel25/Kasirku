import React from 'react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-stack no-print" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast-item view-reveal ${t.type === 'error' ? 'toast-error' : 'toast-success'}`}
        >
          <span>{t.message}</span>
          <button
            type="button"
            aria-label="Tutup pemberitahuan"
            onClick={() => onDismiss(t.id)}
            style={{
              minWidth: '44px',
              minHeight: '44px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.4)',
              background: 'transparent',
              color: '#ffffff',
              fontWeight: 800,
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
