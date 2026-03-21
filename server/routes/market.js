const express = require('express');
const { isStoreReady, getMarketSnapshot, mapTickerToMarketCoin, tickerStore, getCachedKlines } = require('../services/market');

const router = express.Router();

// GET /api/market — full market snapshot
router.get('/market', (req, res) => {
  if (!isStoreReady()) {
    return res.status(503).json({ error: 'Market data is initializing. Please retry in a few seconds.' });
  }
  const snapshot = getMarketSnapshot();
  res.json({ ...snapshot, source: 'binance_live', pairs: tickerStore.size });
});

// GET /api/ticker/:symbol — single pair ticker
router.get('/ticker/:symbol', (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const key = symbol.includes('USDT') ? symbol : `${symbol}USDT`;
  const ticker = tickerStore.get(key);
  if (!ticker) return res.status(404).json({ error: `Symbol ${key} not found` });
  res.json(mapTickerToMarketCoin(ticker));
});

// GET /api/klines/:symbol — sparkline data (cached)
router.get('/klines/:symbol', async (req, res, next) => {
  try {
    const prices = await getCachedKlines(req.params.symbol);
    res.json(prices);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
