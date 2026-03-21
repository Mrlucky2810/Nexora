const express = require('express');
const cors = require('cors');
const { WebSocketServer, WebSocket } = require('ws');
const http = require('http');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ═══════════════════════════════════════════════════════
// 1. STATE MANAGEMENT LAYER — In-Memory Store
// ═══════════════════════════════════════════════════════

const tickerStore = new Map(); // symbol → ticker data
let storeReady = false;

// Coin name mapping (symbol → human-readable name)
const COIN_NAMES = {
  BTC: 'Bitcoin', ETH: 'Ethereum', BNB: 'BNB', XRP: 'XRP', SOL: 'Solana',
  DOGE: 'Dogecoin', ADA: 'Cardano', TRX: 'TRON', AVAX: 'Avalanche',
  SHIB: 'Shiba Inu', DOT: 'Polkadot', LINK: 'Chainlink', BCH: 'Bitcoin Cash',
  DAI: 'Dai', LTC: 'Litecoin', UNI: 'Uniswap', NEAR: 'NEAR Protocol',
  MATIC: 'Polygon', PEPE: 'Pepe', ICP: 'Internet Computer', APT: 'Aptos',
  ETC: 'Ethereum Classic', RENDER: 'Render', FET: 'Fetch.ai', ATOM: 'Cosmos',
  FIL: 'Filecoin', ARB: 'Arbitrum', IMX: 'Immutable X', STX: 'Stacks',
  OP: 'Optimism', HBAR: 'Hedera', INJ: 'Injective', MKR: 'Maker',
  VET: 'VeChain', GRT: 'The Graph', FLOKI: 'Floki', BONK: 'Bonk',
  WIF: 'dogwifhat', SAND: 'The Sandbox', MANA: 'Decentraland',
  AAVE: 'Aave', ALGO: 'Algorand', FTM: 'Fantom', THETA: 'Theta Network',
  XLM: 'Stellar', USDT: 'Tether USDt', USDC: 'USDC', SUI: 'Sui',
  SEI: 'Sei', TIA: 'Celestia', JUP: 'Jupiter', W: 'Wormhole',
  STRK: 'Starknet', WLD: 'Worldcoin', PYTH: 'Pyth Network', JTO: 'Jito',
  ETHFI: 'Ether.fi', ENA: 'Ethena', TON: 'Toncoin', NOT: 'Notcoin',
  PEOPLE: 'ConstitutionDAO', CRV: 'Curve DAO', LDO: 'Lido DAO',
  RNDR: 'Render Token', TAO: 'Bittensor', KAS: 'Kaspa', ORDI: 'ORDI',
  LEO: 'LEO Token', XMR: 'Monero',
};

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

function getMarketSnapshot() {
  const allCoins = [];
  for (const [symbol, ticker] of tickerStore) {
    if (!symbol.endsWith('USDT')) continue;
    const base = symbol.replace('USDT', '');
    // Skip stablecoins and leveraged tokens
    if (['USDT', 'BUSD', 'TUSD', 'FDUSD', 'USDP', 'DAI', 'USDC'].includes(base)) continue;
    if (base.includes('UP') || base.includes('DOWN') || base.includes('BEAR') || base.includes('BULL')) continue;
    allCoins.push(mapTickerToMarketCoin(ticker));
  }

  // Sort by 24h quote volume descending
  allCoins.sort((a, b) => b.volume24h - a.volume24h);

  return {
    trending: allCoins.slice(0, 4),
    all: allCoins.slice(0, 100), // Top 100 by volume
  };
}

// ═══════════════════════════════════════════════════════
// 2. DATA INGESTION LAYER — Binance REST + WebSocket
// ═══════════════════════════════════════════════════════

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
    console.log(`[Binance REST] Loaded ${usdtPairs} USDT pairs in ${Date.now() - startTime}ms`);
  } catch (err) {
    console.error('[Binance REST] Failed to fetch initial snapshot:', err.message);
    // Retry after 5 seconds
    setTimeout(fetchInitialSnapshot, 5000);
  }
}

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
          // Map WebSocket mini ticker fields to REST-compatible keys
          tickerStore.set(t.s, {
            symbol: t.s,
            lastPrice: t.c,           // Close price
            priceChangePercent: t.P,   // Price change percent
            quoteVolume: t.q,          // Quote volume
            highPrice: t.h,            // High price
            lowPrice: t.l,             // Low price
            priceChange: t.p,          // Price change
            volume: t.v,               // Base volume
            openPrice: t.o,            // Open price
          });
        }
      }
      if (!storeReady) storeReady = true;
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

// ═══════════════════════════════════════════════════════
// 3. CACHE & OPTIMIZATION LAYER
// ═══════════════════════════════════════════════════════

const klineCache = new Map(); // symbol → { data: number[], timestamp: number }
const inflightKlines = new Map(); // symbol → Promise<number[]>
const KLINE_TTL = 300000; // 5 minutes in ms

async function getCachedKlines(symbol) {
  const symbolKey = symbol.toUpperCase().includes('USDT') ? symbol.toUpperCase() : `${symbol.toUpperCase()}USDT`;
  
  // 1. Check Cache
  const cached = klineCache.get(symbolKey);
  if (cached && (Date.now() - cached.timestamp < KLINE_TTL)) {
    console.log(`[Cache Hit] Serving klines for ${symbolKey} from memory`);
    return cached.data;
  }

  // 2. Check Coalescing (is someone else already fetching this?)
  if (inflightKlines.has(symbolKey)) {
    console.log(`[Coalescing] Joining existing in-flight request for ${symbolKey}`);
    return inflightKlines.get(symbolKey);
  }

  console.log(`[Cache Miss] Fetching fresh klines for ${symbolKey} from Binance...`);
  // 3. Fetch from Binance
  const fetchPromise = (async () => {
    try {
      const resp = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbolKey}&interval=1h&limit=24`);
      if (!resp.ok) throw new Error(`Binance API Error: ${resp.status}`);
      const data = await resp.json();
      const prices = data.map(c => parseFloat(c[4]));
      
      // Update Cache
      klineCache.set(symbolKey, { data: prices, timestamp: Date.now() });
      return prices;
    } catch (err) {
      console.error(`[Binance Klines] Error for ${symbolKey}:`, err.message);
      // If we have stale data, return it as fallback
      if (cached) return cached.data;
      throw err;
    } finally {
      inflightKlines.delete(symbolKey);
    }
  })();

  inflightKlines.set(symbolKey, fetchPromise);
  return fetchPromise;
}

// ═══════════════════════════════════════════════════════
// 4. DELIVERY LAYER — REST API + WebSocket Server
// ═══════════════════════════════════════════════════════

// REST: GET /api/market — returns snapshot from in-memory store
app.get('/api/market', (req, res) => {
  if (!storeReady) {
    return res.status(503).json({ error: 'Market data is initializing. Please retry in a few seconds.' });
  }
  const snapshot = getMarketSnapshot();
  res.json({ ...snapshot, source: 'binance_live', pairs: tickerStore.size });
});

// REST: GET /api/ticker/:symbol — single pair ticker
app.get('/api/ticker/:symbol', (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const key = symbol.includes('USDT') ? symbol : `${symbol}USDT`;
  const ticker = tickerStore.get(key);
  if (!ticker) return res.status(404).json({ error: `Symbol ${key} not found` });
  res.json(mapTickerToMarketCoin(ticker));
});

// REST: GET /api/klines/:symbol — fetch sparkline data (with caching & coalescing)
app.get('/api/klines/:symbol', async (req, res) => {
  try {
    const prices = await getCachedKlines(req.params.symbol);
    res.json(prices);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch klines' });
  }
});

// Create HTTP server and attach WebSocket server
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Track connected frontend clients
const frontendClients = new Set();
let lastBroadcastPayload = '';

wss.on('connection', (ws) => {
  frontendClients.add(ws);
  console.log(`[WS Server] Frontend client connected (total: ${frontendClients.size})`);

  // Send initial snapshot immediately on connect
  if (storeReady) {
    ws.send(JSON.stringify({ type: 'snapshot', data: getMarketSnapshot() }));
  }

  ws.on('close', () => {
    frontendClients.delete(ws);
    console.log(`[WS Server] Frontend client disconnected (total: ${frontendClients.size})`);
  });

  ws.on('error', () => frontendClients.delete(ws));
});

// Push updates to all connected frontends every 2 seconds (Optimized)
setInterval(() => {
  if (!storeReady || frontendClients.size === 0) return;

  const snapshot = getMarketSnapshot();
  const payload = JSON.stringify({ type: 'update', data: snapshot });

  // Optimization: Avoid sending unchanged data
  if (payload === lastBroadcastPayload) return;
  lastBroadcastPayload = payload;

  for (const client of frontendClients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}, 2000);

// ═══════════════════════════════════════════════════════
// STARTUP
// ═══════════════════════════════════════════════════════

server.listen(PORT, async () => {
  console.log(`\n🚀 Nexora Backend running on port ${PORT}`);
  console.log(`   REST: http://localhost:${PORT}/api/market`);
  console.log(`   WS:   ws://localhost:${PORT}/ws\n`);

  // 1. Fetch initial snapshot via REST
  await fetchInitialSnapshot();

  // 2. Connect WebSocket for real-time updates
  connectBinanceWebSocket();
});
