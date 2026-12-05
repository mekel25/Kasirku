import React, { useEffect, useRef } from 'react';
import { formatRupiah } from '../utils/formatters';
import { PrintGlyph } from './Icons';

export default function ReceiptModal({ receipt, businessName, onClose }) {
  const printBtnRef = useRef(null);

  useEffect(() => {
    if (!receipt) return undefined;
    printBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [receipt, onClose]);

  if (!receipt) return null;

  return (
    <div
      id="receipt-modal"
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-modal-title"
        className="modal-sheet view-reveal"
      >
        <div className="no-print" style={{ marginBottom: '12px' }}>
          <h2 id="receipt-modal-title" className="panel-title">
            Pratinjau Struk Pembelian
          </h2>
          <p className="panel-desc">
            Tekan Cetak Struk untuk mencetak, atau tekan tombol Escape untuk menutup jendela ini.
          </p>
        </div>

        <div id="receipt-printable" className="receipt-paper tabular-nums">
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800 }}>{businessName}</p>
            <p style={{ margin: '4px 0 0', fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              No. Struk #{receipt.receiptNumber} • {receipt.transactionDate}
            </p>
          </div>

          <div className="receipt-divider" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {receipt.items.map((item, i) => (
              <div
                key={`${item.productName}-${i}`}
                style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}
              >
                <span>
                  {item.productName} x{item.qty}
                </span>
                <strong>{formatRupiah(item.subtotal)}</strong>
              </div>
            ))}
          </div>

          <div className="receipt-divider" />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.88rem',
              fontWeight: 800,
            }}
          >
            <span>TOTAL PENJUALAN</span>
            <span>{formatRupiah(receipt.totalAmount)}</span>
          </div>

          <div className="receipt-divider" />

          <p style={{ margin: 0, textAlign: 'center', fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
            Terima kasih telah berbelanja di {businessName}.
          </p>
        </div>

        <div className="no-print" style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
          <button
            ref={printBtnRef}
            type="button"
            onClick={() => window.print()}
            className="btn-primary"
            style={{ flex: 1 }}
          >
            <PrintGlyph />
            <span>Cetak Struk</span>
          </button>
          <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1 }}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
