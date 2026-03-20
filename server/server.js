const express = require('express');
const axios = require('axios');
const cors = require('cors');
const NodeCache = require('node-cache');
require('dotenv').config();

const app = express();
const cache = new NodeCache({ stdTTL: 60 }); // 60 seconds cache
const PORT = process.env.PORT || 5000;
const CMC_API_KEY = process.env.CMC_API_KEY;

app.use(cors());
app.use(express.json());

// Main Market Data Endpoint
app.get('/api/market', async (req, res) => {
    try {
        const cachedData = cache.get('market_data');
        if (cachedData) {
            console.log('Serving from cache');
            return res.json(cachedData);
        }

        console.log('Fetching from CMC API...');
        const response = await axios.get('https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest', {
            headers: {
                'X-CMC_PRO_API_KEY': CMC_API_KEY
            },
            params: {
                start: '1',
                limit: '100',
                convert: 'USDT'
            }
        });

        const rawData = response.data.data;
        
        // Map CMC data to Nexora structure
        const mappedData = rawData.map(coin => ({
            id: coin.id,
            name: coin.name,
            symbol: coin.symbol,
            pair: `${coin.symbol}/USDT`,
            price: coin.quote.USDT.price,
            change24h: coin.quote.USDT.percent_change_24h,
            volume24h: coin.quote.USDT.volume_24h,
            marketCap: coin.quote.USDT.market_cap,
            high24h: coin.quote.USDT.price * (1 + Math.abs(coin.quote.USDT.percent_change_24h / 100) * 0.8), // Mock high/low if not provided by CMC free tier
            low24h: coin.quote.USDT.price * (1 - Math.abs(coin.quote.USDT.percent_change_24h / 100) * 0.8),
            logo: `https://s2.coinmarketcap.com/static/img/coins/64x64/${coin.id}.png`
        }));

        const result = {
            trending: mappedData.slice(0, 4), // Top 4 for "Hot Coins"
            all: mappedData
        };

        cache.set('market_data', result);
        res.json(result);
    } catch (error) {
        console.error('Error fetching CMC data:', error.message);
        res.status(500).json({ error: 'Failed to fetch market data' });
    }
});

app.listen(PORT, () => {
    console.log(`Nexora Backend running on port ${PORT}`);
});
