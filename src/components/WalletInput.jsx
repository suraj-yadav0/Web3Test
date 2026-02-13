import { useState } from 'react';
import { FiSearch, FiCopy, FiArrowRight } from 'react-icons/fi';
import { isValidEthAddress } from '../utils/utils';
import './WalletInput.css';

function WalletInput({ onSearch, isLoading }) {
    const [address, setAddress] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = address.trim();
        if (!trimmed) {
            setError('Please enter a wallet address');
            return;
        }
        if (!isValidEthAddress(trimmed)) {
            setError('Invalid Ethereum address (must start with 0x and be 42 characters)');
            return;
        }
        setError('');
        onSearch(trimmed);
    };

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            setAddress(text.trim());
            setError('');
        } catch {
            // clipboard access denied
        }
    };

    const handleDemoWallet = () => {
        const vitalik = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
        setAddress(vitalik);
        setError('');
        onSearch(vitalik);
    };

    return (
        <div className="wallet-input-container">
            <div className="wallet-input-header">
                <div className="logo-row">
                    <div className="logo-icon">
                        <svg viewBox="0 0 32 32" width="32" height="32">
                            <defs>
                                <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#6366f1" />
                                    <stop offset="100%" stopColor="#a78bfa" />
                                </linearGradient>
                            </defs>
                            <rect width="32" height="32" rx="8" fill="url(#logoGrad)" />
                            <path d="M16 6 L24 16 L16 21 L8 16 Z" fill="rgba(255,255,255,0.9)" />
                            <path d="M16 23 L24 17 L16 26 L8 17 Z" fill="rgba(255,255,255,0.6)" />
                        </svg>
                    </div>
                    <h1 className="app-title">Wallet Tracker</h1>
                </div>
                <p className="app-subtitle">Track any Ethereum wallet's holdings, transactions & portfolio value</p>
            </div>

            <form className="search-form" onSubmit={handleSubmit}>
                <div className="search-input-wrapper">
                    <FiSearch className="search-icon" />
                    <input
                        type="text"
                        className="search-input"
                        value={address}
                        onChange={(e) => { setAddress(e.target.value); setError(''); }}
                        placeholder="Enter Ethereum wallet address (0x...)"
                        disabled={isLoading}
                        spellCheck="false"
                        autoComplete="off"
                    />
                    <button type="button" className="paste-btn" onClick={handlePaste} title="Paste from clipboard">
                        <FiCopy />
                    </button>
                    <button type="submit" className="search-btn" disabled={isLoading}>
                        {isLoading ? (
                            <span className="spinner" />
                        ) : (
                            <FiArrowRight />
                        )}
                    </button>
                </div>
                {error && <p className="search-error">{error}</p>}
            </form>

            <button className="demo-btn" onClick={handleDemoWallet} disabled={isLoading}>
                Try with Vitalik's wallet →
            </button>
        </div>
    );
}

export default WalletInput;
