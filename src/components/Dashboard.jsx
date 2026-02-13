import { FiDollarSign, FiLayers, FiActivity, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { formatCurrency, formatNumber, weiToEth } from '../utils/utils';
import './Dashboard.css';

function Dashboard({ balanceWei, ethPrice, tokenCount, txCount }) {
    const ethBalance = weiToEth(balanceWei);
    const usdValue = ethBalance * (ethPrice?.usd || 0);
    const priceChange = ethPrice?.change24h || 0;
    const isPositive = priceChange >= 0;

    const stats = [
        {
            label: 'ETH Balance',
            value: formatNumber(ethBalance, 4),
            sub: 'Ether',
            icon: <FiDollarSign />,
            color: 'var(--accent-primary)',
        },
        {
            label: 'Portfolio Value',
            value: formatCurrency(usdValue),
            sub: (
                <span className={`change ${isPositive ? 'positive' : 'negative'}`}>
                    {isPositive ? <FiTrendingUp /> : <FiTrendingDown />}
                    {Math.abs(priceChange).toFixed(2)}% (24h)
                </span>
            ),
            icon: <FiTrendingUp />,
            color: 'var(--green)',
        },
        {
            label: 'Tokens',
            value: tokenCount.toString(),
            sub: 'ERC-20 tokens',
            icon: <FiLayers />,
            color: 'var(--accent-secondary)',
        },
        {
            label: 'Transactions',
            value: txCount.toString(),
            sub: 'Recent txs',
            icon: <FiActivity />,
            color: 'var(--yellow)',
        },
    ];

    return (
        <div className="dashboard">
            {stats.map((stat, i) => (
                <div
                    className="stat-card card"
                    key={stat.label}
                    style={{ animationDelay: `${i * 0.1}s` }}
                >
                    <div className="stat-icon" style={{ background: `${stat.color}15`, color: stat.color }}>
                        {stat.icon}
                    </div>
                    <div className="stat-info">
                        <span className="stat-label">{stat.label}</span>
                        <span className="stat-value">{stat.value}</span>
                        <span className="stat-sub">{stat.sub}</span>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default Dashboard;
