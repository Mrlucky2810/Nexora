import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export interface MarketCoin {
    id: number;
    name: string;
    symbol: string;
    pair: string;
    price: number;
    change24h: number;
    volume24h: number;
    marketCap: number;
    high24h: number;
    low24h: number;
    logo: string;
}

export interface MarketData {
    trending: MarketCoin[];
    all: MarketCoin[];
}

export const fetchMarketData = async (): Promise<MarketData> => {
    try {
        const response = await axios.get(`${API_BASE_URL}/market`);
        const data = response.data;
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
