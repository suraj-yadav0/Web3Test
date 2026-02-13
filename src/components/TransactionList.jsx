import { FiArrowUpRight, FiArrowDownLeft, FiExternalLink } from 'react-icons/fi';
import { formatAddress, timeAgo, weiToEth, formatNumber } from '../utils/utils';
import './TransactionList.css';

function TransactionList({ transactions, walletAddress }) {
    if (!transactions || transactions.length === 0) {
        return (
            <div className="transaction-list card">
                <h3 className="section-title">Recent Transactions</h3>
                <p className="empty-state">No transactions found</p>
            </div>
        );
    }

    const addr = walletAddress.toLowerCase();

    return (
        <div className="transaction-list card">
            <div className="section-header">
                <h3 className="section-title">Recent Transactions</h3>
                <span className="token-count">{transactions.length} txs</span>
            </div>
            <div className="tx-list">
                {transactions.map((tx, i) => {
                    const isSend = tx.from.toLowerCase() === addr;
                    const ethValue = weiToEth(tx.value);

                    return (
                        <div
                            className="tx-row"
                            key={tx.hash}
                            style={{ animationDelay: `${i * 0.04}s` }}
                        >
                            <div className={`tx-direction ${isSend ? 'send' : 'receive'}`}>
                                {isSend ? <FiArrowUpRight /> : <FiArrowDownLeft />}
                            </div>
                            <div className="tx-info">
                                <div className="tx-primary">
                                    <span className="tx-type">{isSend ? 'Sent' : 'Received'}</span>
                                    <span className="tx-time">{timeAgo(tx.timeStamp)}</span>
                                </div>
                                <div className="tx-secondary">
                                    <span className="tx-addr">
                                        {isSend ? 'To: ' : 'From: '}
                                        {formatAddress(isSend ? tx.to : tx.from)}
                                    </span>
                                </div>
                            </div>
                            <div className="tx-value-col">
                                <span className={`tx-amount ${isSend ? 'send' : 'receive'}`}>
                                    {isSend ? '-' : '+'}{formatNumber(ethValue, 4)} ETH
                                </span>
                                <a
                                    className="tx-link"
                                    href={`https://etherscan.io/tx/${tx.hash}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="View on Etherscan"
                                >
                                    <FiExternalLink />
                                </a>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default TransactionList;
