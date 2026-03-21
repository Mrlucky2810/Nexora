// ─── Coin Name Mapping ───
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

// ─── Known Leveraged Token Suffixes ───
// Use exact suffixes to avoid false-positive filtering of legit coins
const LEVERAGED_SUFFIXES = ['UP', 'DOWN', 'BEAR', 'BULL', '3L', '3S', '5L', '5S'];

// ─── Stablecoins to exclude from market list ───
const STABLECOINS = new Set(['USDT', 'BUSD', 'TUSD', 'FDUSD', 'USDP', 'DAI', 'USDC']);

module.exports = { COIN_NAMES, LEVERAGED_SUFFIXES, STABLECOINS };
