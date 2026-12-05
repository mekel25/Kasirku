import React, { useState, useEffect, useRef } from 'react';
import { formatRupiah } from '../utils/formatters';

export default function InteractiveBarChart({ totalIncome, totalExpense, periodLabel }) {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const [chartReady, setChartReady] = useState(
    () => typeof window !== 'undefined' && Boolean(window.Chart)
  );

  useEffect(() => {
    if (window.Chart) {
      setChartReady(true);
      return undefined;
    }
    const scriptEl = document.querySelector('script[src*="chart.umd"]');
    if (!scriptEl) return undefined;
    const onLoad = () => setChartReady(true);
    scriptEl.addEventListener('load', onLoad);
    return () => scriptEl.removeEventListener('load', onLoad);
  }, []);

  useEffect(() => {
    if (!chartReady || !canvasRef.current || !window.Chart) return undefined;
    const ctx = canvasRef.current.getContext('2d');

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    chartInstanceRef.current = new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: [`Periode ${periodLabel}`],
        datasets: [
          {
            label: 'Uang Masuk (Pemasukan)',
            data: [Number(totalIncome) || 0],
            backgroundColor: '#1d4ed8',
            hoverBackgroundColor: '#1e40af',
            borderRadius: 8,
            barPercentage: 0.56,
            categoryPercentage: 0.62,
          },
          {
            label: 'Uang Keluar (Pengeluaran)',
            data: [Number(totalExpense) || 0],
            backgroundColor: '#be123c',
            hoverBackgroundColor: '#9f1239',
            borderRadius: 8,
            barPercentage: 0.56,
            categoryPercentage: 0.62,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: prefersReducedMotion ? false : { duration: 360 },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0b192c',
            padding: 12,
            titleFont: { family: 'Plus Jakarta Sans', size: 13, weight: '700' },
            bodyFont: { family: 'Plus Jakarta Sans', size: 13, weight: '700' },
            callbacks: {
              label: (context) => `${context.dataset.label}: ${formatRupiah(context.raw)}`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#dbeafe' },
            ticks: {
              color: '#334155',
              font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' },
              callback: (value) => formatRupiah(value),
            },
          },
          x: {
            grid: { display: false },
            ticks: {
              color: '#0b192c',
              font: { family: 'Plus Jakarta Sans', size: 13, weight: '800' },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [chartReady, totalIncome, totalExpense, periodLabel]);

  const maxVal = Math.max(Number(totalIncome) || 0, Number(totalExpense) || 0, 1);
  const inHeight = Math.max(8, Math.round(((Number(totalIncome) || 0) / maxVal) * 100));
  const outHeight = Math.max(8, Math.round(((Number(totalExpense) || 0) / maxVal) * 100));

  return (
    <div className="chart-canvas-stage" aria-label={`Grafik perbandingan kas periode ${periodLabel}`}>
      {chartReady ? (
        <canvas ref={canvasRef} />
      ) : (
        <div
          style={{
            height: '290px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: '32px',
            padding: '20px 16px 8px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              height: '100%',
              justifyContent: 'flex-end',
            }}
          >
            <span className="tabular-nums" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1d4ed8' }}>
              {formatRupiah(totalIncome)}
            </span>
            <div style={{ width: '76px', height: `${inHeight}%`, background: '#1d4ed8', borderRadius: '8px 8px 0 0' }} />
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Pemasukan</span>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              height: '100%',
              justifyContent: 'flex-end',
            }}
          >
            <span className="tabular-nums" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#be123c' }}>
              {formatRupiah(totalExpense)}
            </span>
            <div style={{ width: '76px', height: `${outHeight}%`, background: '#be123c', borderRadius: '8px 8px 0 0' }} />
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Pengeluaran</span>
          </div>
        </div>
      )}
    </div>
  );
}
