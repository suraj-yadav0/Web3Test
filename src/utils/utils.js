/**
 * Truncate an Ethereum address for display
 * 0x1234567890abcdef... -> 0x1234...cdef
 */
export function formatAddress(addr) {
  if (!addr || addr.length < 10) return addr || '';
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

/**
 * Format number as USD currency
 */
export function formatCurrency(value, decimals = 2) {
  if (value === null || value === undefined || isNaN(value)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format number with commas and specified decimals
 */
export function formatNumber(value, decimals = 4) {
  if (value === null || value === undefined || isNaN(value)) return '0';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Convert a Unix timestamp (seconds) to relative time string
 */
export function timeAgo(timestamp) {
  const now = Math.floor(Date.now() / 1000);
  const diff = now - Number(timestamp);

  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  if (diff < 2592000) return `${Math.floor(diff / 604800)}w ago`;

  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Convert Wei to ETH
 */
export function weiToEth(wei) {
  if (!wei) return 0;
  return Number(wei) / 1e18;
}

/**
 * Validate an Ethereum address
 */
export function isValidEthAddress(address) {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Aggregate token transfers into unique token balances
 * Groups by tokenSymbol and sums amounts adjusted for decimals
 */
export function aggregateTokens(tokenTransfers, walletAddress) {
  const tokenMap = {};
  const addr = walletAddress.toLowerCase();

  for (const tx of tokenTransfers) {
    const symbol = tx.tokenSymbol;
    if (!symbol) continue;

    const decimals = parseInt(tx.tokenDecimal) || 18;
    const value = Number(tx.value) / Math.pow(10, decimals);

    if (!tokenMap[symbol]) {
      tokenMap[symbol] = {
        symbol,
        name: tx.tokenName || symbol,
        contractAddress: tx.contractAddress,
        balance: 0,
        decimals,
      };
    }

    if (tx.to.toLowerCase() === addr) {
      tokenMap[symbol].balance += value;
    } else if (tx.from.toLowerCase() === addr) {
      tokenMap[symbol].balance -= value;
    }
  }

  return Object.values(tokenMap)
    .filter(t => t.balance > 0.0001)
    .sort((a, b) => b.balance - a.balance);
}
