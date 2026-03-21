const { WebSocket } = require('ws');
const { COIN_NAMES, LEVERAGED_SUFFIXES, STABLECOINS } = require('../config/constants');

// ─── In-Memory State ───
const tickerStore = new Map(); // symbol → ticker data
let storeReady = false;
let snapshotVersion = 0; // Version counter for efficient broadcast diffing

// ─── Mapping Helpers ───
function mapTickerToMarketCoin(ticker) {
  const baseAsset = ticker.symbol.replace('USDT', '');
  const name = COIN_NAMES[baseAsset] || baseAsset;
  return {
    id: baseAsset,
    name,
    symbol: baseAsset,
    pair: `${baseAsset}/USDT`,
    price: parseFloat(ticker.lastPrice || ticker.c || 0),
    change24h: parseFloat(ticker.priceChangePercent || ticker.P || 0),
    volume24h: parseFloat(ticker.quoteVolume || ticker.q || 0),
    high24h: parseFloat(ticker.highPrice || ticker.h || 0),
    low24h: parseFloat(ticker.lowPrice || ticker.l || 0),
    logo: `https://assets.coincap.io/assets/icons/${baseAsset.toLowerCase()}@2x.png`,
  };
}

function isLeveragedToken(base) {
  return LEVERAGED_SUFFIXES.some(suffix => base.endsWith(suffix) && base.length > suffix.length);
}

function getMarketSnapshot() {
  const allCoins = [];
  for (const [symbol, ticker] of tickerStore) {
    if (!symbol.endsWith('USDT')) continue;
    const base = symbol.replace('USDT', '');
    if (STABLECOINS.has(base)) continue;
    if (isLeveragedToken(base)) continue;
    allCoins.push(mapTickerToMarketCoin(ticker));
  }
  
  // Inject stablecoins manually so users can deposit them
  allCoins.push({
    id: 'USDT', name: 'Tether USDt', symbol: 'USDT', pair: 'USDT/USD',
    price: 1.0, change24h: 0.01, volume24h: 50000000000,
    high24h: 1.01, low24h: 0.99, logo: `https://assets.coincap.io/assets/icons/usdt@2x.png`,
  });
  allCoins.push({
    id: 'USDC', name: 'USDC', symbol: 'USDC', pair: 'USDC/USD',
    price: 1.0, change24h: 0.01, volume24h: 40000000000,
    high24h: 1.01, low24h: 0.99, logo: `https://assets.coincap.io/assets/icons/usdc@2x.png`,
  });

  allCoins.sort((a, b) => b.volume24h - a.volume24h);

  return {
    trending: allCoins.slice(0, 4),
    all: allCoins.slice(0, 100),
  };
}

// ─── Binance REST: Initial Snapshot ───
async function fetchInitialSnapshot() {
  console.log('[Binance REST] Fetching initial 24hr ticker snapshot...');
  const startTime = Date.now();
  try {
    const response = await fetch('https://api.binance.com/api/v3/ticker/24hr');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    let usdtPairs = 0;
    for (const ticker of data) {
      if (ticker.symbol.endsWith('USDT')) {
        tickerStore.set(ticker.symbol, ticker);
        usdtPairs++;
      }
    }

    storeReady = true;
    snapshotVersion++;
    console.log(`[Binance REST] Loaded ${usdtPairs} USDT pairs in ${Date.now() - startTime}ms`);
  } catch (err) {
    console.error('[Binance REST] Failed to fetch initial snapshot:', err.message);
    setTimeout(fetchInitialSnapshot, 5000);
  }
}

// ─── Binance WebSocket: Real-Time Updates ───
let binanceWs = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_DELAY = 30000;

function connectBinanceWebSocket() {
  const wsUrl = 'wss://stream.binance.com:9443/ws/!ticker@arr';
  console.log('[Binance WS] Connecting to real-time ticker stream...');

  binanceWs = new WebSocket(wsUrl);

  binanceWs.on('open', () => {
    reconnectAttempts = 0;
    console.log('[Binance WS] ✅ Connected to !ticker@arr stream');
  });

  binanceWs.on('message', (raw) => {
    try {
      const tickers = JSON.parse(raw);
      for (const t of tickers) {
        if (t.s && t.s.endsWith('USDT')) {
          tickerStore.set(t.s, {
            symbol: t.s,
            lastPrice: t.c,
            priceChangePercent: t.P,
            quoteVolume: t.q,
            highPrice: t.h,
            lowPrice: t.l,
            priceChange: t.p,
            volume: t.v,
            openPrice: t.o,
          });
        }
      }
      if (!storeReady) storeReady = true;
      snapshotVersion++;
    } catch (err) {
      // Ignore parse errors on non-JSON pings
    }
  });

  binanceWs.on('close', () => {
    console.warn('[Binance WS] Connection closed. Reconnecting...');
    scheduleReconnect();
  });

  binanceWs.on('error', (err) => {
    console.error('[Binance WS] Error:', err.message);
    binanceWs.close();
  });
}

function scheduleReconnect() {
  reconnectAttempts++;
  const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), MAX_RECONNECT_DELAY);
  console.log(`[Binance WS] Retrying in ${delay / 1000}s (attempt ${reconnectAttempts})...`);
  setTimeout(connectBinanceWebSocket, delay);
}

// ─── Kline Cache ───
const klineCache = new Map();
const inflightKlines = new Map();
const KLINE_TTL = 300000; // 5 minutes

async function getCachedKlines(symbol) {
  const symbolKey = symbol.toUpperCase().includes('USDT') ? symbol.toUpperCase() : `${symbol.toUpperCase()}USDT`;

  const cached = klineCache.get(symbolKey);
  if (cached && (Date.now() - cached.timestamp < KLINE_TTL)) {
    return cached.data;
  }

  if (inflightKlines.has(symbolKey)) {
    return inflightKlines.get(symbolKey);
  }

  const fetchPromise = (async () => {
    try {
      const resp = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbolKey}&interval=1h&limit=24`);
      if (!resp.ok) throw new Error(`Binance API Error: ${resp.status}`);
      const data = await resp.json();
      const prices = data.map(c => parseFloat(c[4]));
      klineCache.set(symbolKey, { data: prices, timestamp: Date.now() });
      return prices;
    } catch (err) {
      console.error(`[Binance Klines] Error for ${symbolKey}:`, err.message);
      if (cached) return cached.data;
      throw err;
    } finally {
      inflightKlines.delete(symbolKey);
    }
  })();

  inflightKlines.set(symbolKey, fetchPromise);
  return fetchPromise;
}

// ─── Close Binance connection (for graceful shutdown) ───
function closeBinanceConnection() {
  if (binanceWs) {
    binanceWs.removeAllListeners();
    binanceWs.close();
    binanceWs = null;
  }
}

module.exports = {
  tickerStore,
  isStoreReady: () => storeReady,
  getSnapshotVersion: () => snapshotVersion,
  getMarketSnapshot,
  mapTickerToMarketCoin,
  fetchInitialSnapshot,
  connectBinanceWebSocket,
  closeBinanceConnection,
  getCachedKlines,
};
