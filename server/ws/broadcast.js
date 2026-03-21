const { WebSocket } = require('ws');
const { isStoreReady, getMarketSnapshot, getSnapshotVersion } = require('../services/market');

const frontendClients = new Set();
let lastBroadcastVersion = -1;

/**
 * Set up WebSocket event handlers for connected frontend clients.
 */
function setupWSS(wss) {
  wss.on('connection', (ws) => {
    frontendClients.add(ws);
    console.log(`[WS Server] Frontend client connected (total: ${frontendClients.size})`);

    // Send initial snapshot immediately on connect
    if (isStoreReady()) {
      ws.send(JSON.stringify({ type: 'snapshot', data: getMarketSnapshot() }));
    }

    ws.on('close', () => {
      frontendClients.delete(ws);
      console.log(`[WS Server] Frontend client disconnected (total: ${frontendClients.size})`);
    });

    ws.on('error', () => frontendClients.delete(ws));
  });
}

/**
 * Start the broadcast interval.
 * Uses a version counter instead of full JSON string comparison for efficiency.
 * Returns the interval ID so it can be cleared on shutdown.
 */
function startBroadcastInterval() {
  return setInterval(() => {
    if (!isStoreReady() || frontendClients.size === 0) return;

    const currentVersion = getSnapshotVersion();
    if (currentVersion === lastBroadcastVersion) return;
    lastBroadcastVersion = currentVersion;

    const snapshot = getMarketSnapshot();
    const payload = JSON.stringify({ type: 'update', data: snapshot });

    for (const client of frontendClients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  }, 2000);
}

/**
 * Close all frontend WebSocket connections (for graceful shutdown).
 */
function closeAllClients() {
  for (const client of frontendClients) {
    client.close();
  }
  frontendClients.clear();
}

module.exports = { setupWSS, startBroadcastInterval, closeAllClients };
