import axios from 'axios';
import apikey from '../../const.js';

// Etherscan free API key — replace with your own for higher limits
const ETHERSCAN_KEY = apikey;
const ETHERSCAN_BASE = 'https://api.etherscan.io/v2/api';
const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

/**
 * Fetch ETH balance for an address (in Wei)
 */
export async function fetchBalance(address) {
    const res = await axios.get(ETHERSCAN_BASE, {
        params: {
            chainid: 1,
            module: 'account',
            action: 'balance',
            address,
            tag: 'latest',
            apikey: ETHERSCAN_KEY,
        },
    });
    if (res.data.status !== '1' && res.data.message !== 'OK') {
        throw new Error(res.data.result || 'Failed to fetch balance');
    }
    return res.data.result; // in Wei
}

/**
 * Fetch ERC-20 token transfers for an address
 */
export async function fetchTokenTransfers(address) {
    const res = await axios.get(ETHERSCAN_BASE, {
        params: {
            chainid: 1,
            module: 'account',
            action: 'tokentx',
            address,
            page: 1,
            offset: 100,
            sort: 'desc',
            apikey: ETHERSCAN_KEY,
        },
    });
    if (res.data.status !== '1') {
        // No token txs is not really an error
        if (res.data.message === 'No transactions found') return [];
        // rate limit or other issues just return empty
        return [];
    }
    return res.data.result || [];
}

/**
 * Fetch normal transactions for an address
 */
export async function fetchTransactions(address) {
    const res = await axios.get(ETHERSCAN_BASE, {
        params: {
            chainid: 1,
            module: 'account',
            action: 'txlist',
            address,
            startblock: 0,
            endblock: 99999999,
            page: 1,
            offset: 25,
            sort: 'desc',
            apikey: ETHERSCAN_KEY,
        },
    });
    if (res.data.status !== '1') {
        if (res.data.message === 'No transactions found') return [];
        return [];
    }
    return res.data.result || [];
}

/**
 * Fetch current ETH price in USD from CoinGecko
 */
export async function fetchEthPrice() {
    const res = await axios.get(`${COINGECKO_BASE}/simple/price`, {
        params: {
            ids: 'ethereum',
            vs_currencies: 'usd',
            include_24hr_change: true,
        },
    });
    return {
        usd: res.data.ethereum.usd,
        change24h: res.data.ethereum.usd_24h_change,
    };
}

/**
 * Fetch ETH price history from CoinGecko
 * @param {number} days - Number of days (7, 30, 90, 365)
 */
export async function fetchPriceHistory(days = 30) {
    const res = await axios.get(`${COINGECKO_BASE}/coins/ethereum/market_chart`, {
        params: {
            vs_currency: 'usd',
            days,
        },
    });
    return res.data.prices; // [[timestamp, price], ...]
}

/**
 * Fetch all wallet data at once
 */
export async function fetchAllWalletData(address) {
    const [balanceWei, tokenTransfers, transactions, ethPrice] = await Promise.all([
        fetchBalance(address),
        fetchTokenTransfers(address),
        fetchTransactions(address),
        fetchEthPrice(),
    ]);

    return {
        balanceWei,
        tokenTransfers,
        transactions,
        ethPrice,
    };
}
