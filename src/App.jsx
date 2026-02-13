import { useState } from 'react';
import WalletInput from './components/WalletInput';
import Dashboard from './components/Dashboard';
import TokenHoldings from './components/TokenHoldings';
import TransactionList from './components/TransactionList';
import PriceChart from './components/PriceChart';
import { fetchAllWalletData } from './services/api';
import { aggregateTokens, formatAddress } from './utils/utils';
import './App.css';

function App() {
  const [walletData, setWalletData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [address, setAddress] = useState('');

  const handleSearch = async (addr) => {
    setLoading(true);
    setError(null);
    setAddress(addr);

    try {
      const data = await fetchAllWalletData(addr);
      const tokens = aggregateTokens(data.tokenTransfers, addr);

      setWalletData({
        balanceWei: data.balanceWei,
        ethPrice: data.ethPrice,
        tokens,
        transactions: data.transactions,
      });
    } catch (err) {
      console.error('Error fetching wallet data:', err);
      setError(
        err.response?.status === 429
          ? 'Rate limited by API. Please wait a moment and try again.'
          : 'Failed to fetch wallet data. Please check the address and try again.'
      );
      setWalletData(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <WalletInput onSearch={handleSearch} isLoading={loading} />

      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
        </div>
      )}

      {loading && (
        <div className="loading-section">
          <div className="loading-spinner" />
          <p>Fetching wallet data...</p>
        </div>
      )}

      {walletData && !loading && (
        <div className="results-container">
          <div className="wallet-address-bar">
            <span className="address-label">Tracking</span>
            <span className="address-value">{formatAddress(address)}</span>
            <a
              className="etherscan-link"
              href={`https://etherscan.io/address/${address}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on Etherscan ↗
            </a>
          </div>

          <Dashboard
            balanceWei={walletData.balanceWei}
            ethPrice={walletData.ethPrice}
            tokenCount={walletData.tokens.length}
            txCount={walletData.transactions.length}
          />

          <div className="content-grid">
            <div className="content-main">
              <PriceChart />
              <TransactionList
                transactions={walletData.transactions}
                walletAddress={address}
              />
            </div>
            <div className="content-sidebar">
              <TokenHoldings tokens={walletData.tokens} />
            </div>
          </div>
        </div>
      )}

      {!walletData && !loading && !error && (
        <div className="empty-hero">
          <div className="hero-grid">
            <div className="hero-card">
              <span className="hero-emoji">💰</span>
              <h4>Portfolio Value</h4>
              <p>See your total holdings in USD</p>
            </div>
            <div className="hero-card">
              <span className="hero-emoji">🪙</span>
              <h4>Token Holdings</h4>
              <p>View all ERC-20 token balances</p>
            </div>
            <div className="hero-card">
              <span className="hero-emoji">📊</span>
              <h4>Price Charts</h4>
              <p>ETH price with interactive charts</p>
            </div>
            <div className="hero-card">
              <span className="hero-emoji">🔄</span>
              <h4>Transactions</h4>
              <p>Recent sends & receives</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
