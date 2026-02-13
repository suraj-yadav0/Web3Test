import { formatNumber } from '../utils/utils';
import './TokenHoldings.css';

function TokenHoldings({ tokens }) {
    if (!tokens || tokens.length === 0) {
        return (
            <div className="token-holdings card">
                <h3 className="section-title">Token Holdings</h3>
                <p className="empty-state">No ERC-20 tokens found for this wallet</p>
            </div>
        );
    }

    return (
        <div className="token-holdings card">
            <div className="section-header">
                <h3 className="section-title">Token Holdings</h3>
                <span className="token-count">{tokens.length} tokens</span>
            </div>
            <div className="token-list">
                {tokens.slice(0, 20).map((token, i) => (
                    <div
                        className="token-row"
                        key={token.symbol + i}
                        style={{ animationDelay: `${i * 0.05}s` }}
                    >
                        <div className="token-avatar" style={{ background: getTokenColor(token.symbol) }}>
                            {token.symbol.charAt(0)}
                        </div>
                        <div className="token-info">
                            <span className="token-symbol">{token.symbol}</span>
                            <span className="token-name">{token.name}</span>
                        </div>
                        <div className="token-balance">
                            <span className="token-amount">{formatNumber(token.balance, 4)}</span>
                            <span className="token-unit">{token.symbol}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function getTokenColor(symbol) {
    const colors = [
        '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
        '#f97316', '#eab308', '#22c55e', '#14b8a6',
        '#06b6d4', '#3b82f6',
    ];
    let hash = 0;
    for (let i = 0; i < symbol.length; i++) {
        hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx = Math.abs(hash) % colors.length;
    return `${colors[idx]}20`;
}

export default TokenHoldings;
