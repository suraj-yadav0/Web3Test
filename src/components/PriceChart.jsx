import { useState, useEffect, useRef } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { fetchPriceHistory } from '../services/api';
import { formatCurrency } from '../utils/utils';
import './PriceChart.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

const TIME_PERIODS = [
    { label: '7D', days: 7 },
    { label: '30D', days: 30 },
    { label: '90D', days: 90 },
    { label: '1Y', days: 365 },
];

function PriceChart() {
    const [period, setPeriod] = useState(30);
    const [priceData, setPriceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const chartRef = useRef(null);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);

        fetchPriceHistory(period)
            .then((data) => {
                if (!cancelled) {
                    setPriceData(data);
                    setLoading(false);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError('Failed to load price data');
                    setLoading(false);
                }
            });

        return () => { cancelled = true; };
    }, [period]);

    const getChartData = () => {
        if (!priceData) return null;

        const labels = priceData.map(([ts]) => {
            const d = new Date(ts);
            if (period <= 7) {
                return d.toLocaleDateString('en-US', { weekday: 'short' });
            }
            if (period <= 90) {
                return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }
            return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        });

        const prices = priceData.map(([, price]) => price);

        // Sample data to avoid overcrowding
        const maxPoints = 60;
        const step = Math.max(1, Math.floor(prices.length / maxPoints));
        const sampledLabels = labels.filter((_, i) => i % step === 0);
        const sampledPrices = prices.filter((_, i) => i % step === 0);

        return {
            labels: sampledLabels,
            datasets: [
                {
                    data: sampledPrices,
                    borderColor: '#6366f1',
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 5,
                    pointHoverBackgroundColor: '#6366f1',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2,
                    fill: true,
                    backgroundColor: (context) => {
                        const chart = context.chart;
                        const { ctx, chartArea } = chart;
                        if (!chartArea) return 'rgba(99, 102, 241, 0.1)';
                        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                        gradient.addColorStop(0, 'rgba(99, 102, 241, 0.2)');
                        gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
                        return gradient;
                    },
                    tension: 0.4,
                },
            ],
        };
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            intersect: false,
            mode: 'index',
        },
        plugins: {
            tooltip: {
                backgroundColor: 'rgba(17, 24, 39, 0.95)',
                titleColor: '#94a3b8',
                bodyColor: '#f1f5f9',
                titleFont: { size: 11 },
                bodyFont: { size: 14, weight: 600 },
                padding: 12,
                borderColor: 'rgba(99, 102, 241, 0.3)',
                borderWidth: 1,
                cornerRadius: 8,
                displayColors: false,
                callbacks: {
                    title: (items) => items[0]?.label || '',
                    label: (item) => formatCurrency(item.raw),
                },
            },
        },
        scales: {
            x: {
                display: true,
                grid: { display: false },
                ticks: {
                    color: '#64748b',
                    font: { size: 10 },
                    maxTicksLimit: 8,
                    maxRotation: 0,
                },
                border: { display: false },
            },
            y: {
                display: true,
                grid: {
                    color: 'rgba(255, 255, 255, 0.03)',
                    drawBorder: false,
                },
                ticks: {
                    color: '#64748b',
                    font: { size: 10 },
                    callback: (val) => `$${(val / 1000).toFixed(1)}k`,
                    maxTicksLimit: 5,
                },
                border: { display: false },
            },
        },
    };

    const chartData = getChartData();

    return (
        <div className="price-chart card">
            <div className="chart-header">
                <div>
                    <h3 className="section-title">ETH Price</h3>
                    {priceData && priceData.length > 0 && (
                        <span className="chart-current-price">
                            {formatCurrency(priceData[priceData.length - 1][1])}
                        </span>
                    )}
                </div>
                <div className="period-tabs">
                    {TIME_PERIODS.map((p) => (
                        <button
                            key={p.days}
                            className={`period-tab ${period === p.days ? 'active' : ''}`}
                            onClick={() => setPeriod(p.days)}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>
            <div className="chart-container">
                {loading ? (
                    <div className="chart-loading">
                        <div className="spinner" />
                        <span>Loading chart data...</span>
                    </div>
                ) : error ? (
                    <div className="chart-error">{error}</div>
                ) : chartData ? (
                    <Line ref={chartRef} data={chartData} options={options} />
                ) : null}
            </div>
        </div>
    );
}

export default PriceChart;
