import React, { useState, useEffect, useRef } from 'react';
import { formatRupiah } from '../utils/formatters';

export default function InteractiveBarChart({ totalRevenue, netProfit, periodLabel }) {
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

    const profitVal = Number(netProfit) || 0;
    const isPositive = profitVal >= 0;

    chartInstanceRef.current = new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: [`Periode ${periodLabel}`],
        datasets: [
          {
            label: 'Total Harga Jual (Penjualan)',
            data: [Number(totalRevenue) || 0],
            backgroundColor: '#be185d',
            hoverBackgroundColor: '#881337',
            borderRadius: 20,
            barPercentage: 0.52,
            categoryPercentage: 0.58,
          },
          {
            label: 'Akumulasi Keuntungan (Harga Jual - HPP)',
            data: [profitVal],
            backgroundColor: isPositive ? '#fbbf24' : '#b91c1c',
            borderColor: isPositive ? '#b45309' : '#991b1b',
            borderWidth: 2,
            hoverBackgroundColor: isPositive ? '#f59e0b' : '#991b1b',
            borderRadius: 20,
            barPercentage: 0.52,
            categoryPercentage: 0.58,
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
            backgroundColor: '#1c1017',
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
            grid: { color: '#f3d6e2' },
            ticks: {
              color: '#4a333d',
              font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' },
              callback: (value) => formatRupiah(value),
            },
          },
          x: {
            grid: { display: false },
            ticks: {
              color: '#1c1017',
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
  }, [chartReady, totalRevenue, netProfit, periodLabel]);

  const maxVal = Math.max(Number(totalRevenue) || 0, Math.abs(Number(netProfit) || 0), 1);
  const revHeight = Math.max(10, Math.round(((Number(totalRevenue) || 0) / maxVal) * 100));
  const profHeight = Math.max(10, Math.round((Math.abs(Number(netProfit) || 0) / maxVal) * 100));

  return (
    <div
      className="chart-canvas-stage"
      aria-label={`Grafik perbandingan penjualan dan akumulasi keuntungan periode ${periodLabel}`}
    >
      {chartReady ? (
        <canvas ref={canvasRef} />
      ) : (
        <div
          style={{
            height: '270px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: '34px',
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
            <span className="tabular-nums" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#9d174d' }}>
              {formatRupiah(totalRevenue)}
            </span>
            <div style={{ width: '74px', height: `${revHeight}%`, background: '#be185d', borderRadius: '20px' }} />
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Total Harga Jual</span>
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
            <span className="tabular-nums" style={{ fontSize: '0.82rem', fontWeight: 800, color: '#b45309' }}>
              {formatRupiah(netProfit)}
            </span>
            <div
              style={{
                width: '74px',
                height: `${profHeight}%`,
                background: '#fbbf24',
                border: '2px solid #b45309',
                borderRadius: '20px',
              }}
            />
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Akumulasi Untung</span>
          </div>
        </div>
      )}
    </div>
  );
}
