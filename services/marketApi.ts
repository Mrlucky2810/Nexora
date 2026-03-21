export const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const WS_URL = import.meta.env.VITE_WS_URL || '';

export interface MarketCoin {
    id: string;
    name: string;
    symbol: string;
    pair: string;
    price: number;
    change24h: number;
    volume24h: number;
    high24h: number;
    low24h: number;
    logo: string;
}

export interface MarketData {
    trending: MarketCoin[];
    all: MarketCoin[];
}

// REST fallback — fetches snapshot from backend
export const fetchMarketData = async (): Promise<MarketData> => {
    try {
        const response = await fetch(`${API_BASE_URL}/market`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        // Save to local storage for offline use
        localStorage.setItem('nexora_market_cache', JSON.stringify(data));
        return data;
    } catch (error) {
        console.warn('Nexora Backend unreachable, attempting to load from local storage...');
        const localCache = localStorage.getItem('nexora_market_cache');
        if (localCache) {
            return JSON.parse(localCache);
        }
        throw error;
    }
};

// Fetch sparkline data (array of prices)
export const fetchSparklineData = async (symbol: string): Promise<number[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/klines/${symbol}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error(`Failed to fetch sparkline for ${symbol}`, error);
        return [];
    }
};

// WebSocket — real-time updates from backend
type MarketSocketCallback = (data: MarketData) => void;

let socket: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectAttempts = 0;
const MAX_RECONNECT = 30000;
const subscribers = new Set<MarketSocketCallback>();

function connectSocket() {
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
        return;
    }

    socket = new WebSocket(WS_URL);

    socket.onopen = () => {
        reconnectAttempts = 0;
        console.log('[Market WS] Connected to backend');
    };

    socket.onmessage = (event) => {
        try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'snapshot' || msg.type === 'update') {
                const data: MarketData = msg.data;
                // Cache latest data
                localStorage.setItem('nexora_market_cache', JSON.stringify(data));
                // Notify all subscribers
                for (const cb of subscribers) {
                    cb(data);
                }
            }
        } catch {
            // Ignore parse errors
        }
    };

    socket.onclose = () => {
        console.warn('[Market WS] Disconnected, scheduling reconnect...');
        scheduleReconnect();
    };

    socket.onerror = () => {
        socket?.close();
    };
}

function scheduleReconnect() {
    if (reconnectTimer) return;
    reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), MAX_RECONNECT);
    console.log(`[Market WS] Reconnecting in ${delay / 1000}s...`);
    reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connectSocket();
    }, delay);
}

/**
 * Subscribe to real-time market data updates.
 * Automatically manages the WebSocket lifecycle — connects on first
 * subscriber and stays connected as long as ≥1 subscriber exists.
 * Returns an unsubscribe function.
 */
export function subscribeMarketData(callback: MarketSocketCallback): () => void {
    subscribers.add(callback);

    // Connect on first subscriber
    if (subscribers.size === 1) {
        connectSocket();
    }

    // Return unsubscribe function
    return () => {
        subscribers.delete(callback);
        // Disconnect if no subscribers left
        if (subscribers.size === 0 && socket) {
            socket.close();
            socket = null;
            if (reconnectTimer) {
                clearTimeout(reconnectTimer);
                reconnectTimer = null;
            }
            reconnectAttempts = 0;
        }
    };
}
