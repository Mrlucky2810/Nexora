const { ethers } = require('ethers');
const ecc = require('tiny-secp256k1');
const { BIP32Factory } = require('bip32');
const bip32 = BIP32Factory(ecc);
const bitcoin = require('bitcoinjs-lib');
const { TronWeb } = require('tronweb');
const bip39 = require('bip39');
const QRCode = require('qrcode');
const { Keypair } = require('@solana/web3.js');
const { derivePath } = require('ed25519-hd-key');
const bs58 = require('bs58');

// ─── Initialize Master Seed ───
let MASTER_SEED = process.env.MASTER_SEED;
if (!MASTER_SEED || !bip39.validateMnemonic(MASTER_SEED)) {
  MASTER_SEED = bip39.generateMnemonic();
  console.log('──────────────────────────────────────────────────');
  console.warn('[CRITICAL] No valid MASTER_SEED found in .env.');
  console.warn('[CRITICAL] A new mnemonic has been generated. Add it to your .env file.');
  console.warn('[CRITICAL] The generated mnemonic will NOT be logged for security reasons.');
  console.log('──────────────────────────────────────────────────');
}

const seedBuffer = bip39.mnemonicToSeedSync(MASTER_SEED);
const tronWeb = new TronWeb({ fullHost: 'https://api.trongrid.io' });

// ─── Mock DB (fallback when Firestore is unavailable) ───
const mockWalletsDB = [];

// ─── Network Classification ───
function classifyNetwork(networkName) {
  if (!networkName) return 'ethereum';
  const name = networkName.toLowerCase();
  if (['erc20', 'ethereum', 'bep20', 'arbitrum', 'polygon', 'optimism', 'bnb'].some(n => name.includes(n))) {
    return 'ethereum';
  } else if (['trc20', 'tron'].some(n => name.includes(n))) {
    return 'tron';
  } else if (['bitcoin', 'segwit', 'btc'].some(n => name.includes(n))) {
    return 'bitcoin';
  } else if (['solana', 'sol'].some(n => name.includes(n))) {
    return 'solana';
  }
  return 'ethereum';
}

// ─── Deterministic Address Derivation ───
function deriveDeterministicAddress(networkClass, index) {
  if (networkClass === 'ethereum') {
    const path = `m/44'/60'/0'/0/${index}`;
    const wallet = ethers.HDNodeWallet.fromMnemonic(ethers.Mnemonic.fromPhrase(MASTER_SEED), path);
    return wallet.address;
  } else if (networkClass === 'bitcoin') {
    const root = bip32.fromSeed(seedBuffer);
    const path = `m/44'/0'/0'/0/${index}`;
    const child = root.derivePath(path);
    const { address } = bitcoin.payments.p2pkh({ pubkey: child.publicKey });
    return address;
  } else if (networkClass === 'tron') {
    const path = `m/44'/195'/0'/0/${index}`;
    const wallet = ethers.HDNodeWallet.fromMnemonic(ethers.Mnemonic.fromPhrase(MASTER_SEED), path);
    const address = TronWeb.address.fromHex('41' + wallet.address.slice(2));
    return address;
  } else if (networkClass === 'solana') {
    const path = `m/44'/501'/${index}'/0'`;
    const derivedSeed = derivePath(path, seedBuffer.toString('hex')).key;
    const keypair = Keypair.fromSeed(derivedSeed);
    return keypair.publicKey.toBase58();
  }
  throw new Error(`Unsupported network class: ${networkClass}`);
}

// ─── Generate or Retrieve Deposit Address ───
async function generateDepositAddress({ userId, coin, network, db }) {
  const netClass = classifyNetwork(network);
  const walletId = `${userId}_${coin}_${network.replace(/\s+/g, '_')}`;
  
  if (!db) {
    // Fallback: Local mock DB mode
    let existingWallet = mockWalletsDB.find(w => w.userId === userId && w.coin === coin && w.network === network);
    if (existingWallet) {
      const qrDataUrl = await QRCode.toDataURL(existingWallet.address);
      return { address: existingWallet.address, qr: qrDataUrl, index: existingWallet.derivation_index, isNew: false };
    }

    const networkWallets = mockWalletsDB.filter(w => w.coin === coin && w.network === network);
    const newIndex = networkWallets.length > 0 ? Math.max(...networkWallets.map(w => w.derivation_index)) + 1 : 0;
    
    const newAddress = deriveDeterministicAddress(netClass, newIndex);
    const newWalletDoc = { userId, coin, network, address: newAddress, derivation_index: newIndex, createdAt: new Date().toISOString() };
    mockWalletsDB.push(newWalletDoc);
    
    const qrDataUrl = await QRCode.toDataURL(newAddress);
    return { address: newAddress, qr: qrDataUrl, index: newIndex, isNew: true };
  }

  try {
    // Check if the exact wallet already exists for this user
    const existingDoc = await db.collection('wallets').doc(walletId).get();
    if (existingDoc.exists) {
      const existingWallet = existingDoc.data();
      const qrDataUrl = await QRCode.toDataURL(existingWallet.address);
      return { address: existingWallet.address, qr: qrDataUrl, index: existingWallet.derivation_index, isNew: false };
    }

    // Atomic transaction to reserve the next available index for this specific coin + network
    const indexDocRef = db.collection('system_config').doc(`wallet_index_${coin}_${network.replace(/\s+/g, '_')}`);
    
    const newIndex = await db.runTransaction(async (transaction) => {
      // 1. Double-check if the user's wallet was created during the race condition window
      const doubleCheck = await transaction.get(db.collection('wallets').doc(walletId));
      if (doubleCheck.exists) {
        throw new Error('WALLET_ALREADY_EXISTS');
      }

      // 2. Safely read and increment the global counter for this currency/network
      const indexDoc = await transaction.get(indexDocRef);
      let nextIdx = 0;
      if (indexDoc.exists && indexDoc.data().currentIndex !== undefined) {
        nextIdx = indexDoc.data().currentIndex + 1;
      }
      
      // 3. Save the new index state
      transaction.set(indexDocRef, { currentIndex: nextIdx }, { merge: true });

      // 4. Save the actual wallet assignment
      const newAddress = deriveDeterministicAddress(netClass, nextIdx);
      const newWalletDoc = {
        userId,
        coin,
        network,
        address: newAddress,
        derivation_index: nextIdx,
        createdAt: new Date().toISOString(),
      };
      
      transaction.set(db.collection('wallets').doc(walletId), newWalletDoc);
      
      return nextIdx;
    });

    const newAddress = deriveDeterministicAddress(netClass, newIndex);
    const qrDataUrl = await QRCode.toDataURL(newAddress);
    return { address: newAddress, qr: qrDataUrl, index: newIndex, isNew: true };
    
  } catch (err) {
    if (err.message === 'WALLET_ALREADY_EXISTS') {
      // It was created milliseconds ago by another request from this user
      const existingDoc = await db.collection('wallets').doc(walletId).get();
      const existingWallet = existingDoc.data();
      const qrDataUrl = await QRCode.toDataURL(existingWallet.address);
      return { address: existingWallet.address, qr: qrDataUrl, index: existingWallet.derivation_index, isNew: false };
    }
    
    console.error('[Wallet Service] Critical Firestore Generation Error:', err.message);
    throw new Error('Failed to securely generate wallet address. Please try again.');
  }
}

// ─── RPC Endpoints per Network ───
const RPC_ENDPOINTS = {
  'ethereum (erc20)': process.env.ETH_RPC_URL || 'https://eth-mainnet.g.alchemy.com/v2/-jjy4qp0aCx2-CyQZMZIe',
  'bnb smart chain (bep20)': process.env.BSC_RPC_URL || 'https://bsc-dataseed.binance.org/',
  'tron (trc20)': 'https://api.trongrid.io',
  'bitcoin': 'https://blockstream.info/api',
  'solana': 'https://api.mainnet-beta.solana.com',
};

// Map network name strings to their RPC key
function getRpcKey(networkName) {
  const n = networkName.toLowerCase();
  if (n.includes('bep20') || n.includes('bnb')) return 'bnb smart chain (bep20)';
  if (n.includes('erc20') || n === 'ethereum' || n.includes('ethereum')) return 'ethereum (erc20)';
  if (n.includes('trc20') || n.includes('tron')) return 'tron (trc20)';
  if (n.includes('bitcoin') || n.includes('btc')) return 'bitcoin';
  if (n.includes('solana') || n === 'sol') return 'solana';
  return 'ethereum (erc20)';
}

// ─── Token Contract Addresses ───
const TOKEN_CONTRACTS = {
  'ethereum (erc20)': {
    USDT: { address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', decimals: 6 },
    USDC: { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', decimals: 6 },
    SHIB: { address: '0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE', decimals: 18 },
    PEPE: { address: '0x6982508145454Ce325dDbE47a25d4ec3d2311933', decimals: 18 },
    LINK: { address: '0x514910771AF9Ca656af840dff83E8264EcF986CA', decimals: 18 },
    UNI:  { address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', decimals: 18 },
  },
  'bnb smart chain (bep20)': {
    USDT: { address: '0x55d398326f99059fF775485246999027B3197955', decimals: 18 },
    USDC: { address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d', decimals: 18 },
    FLOKI: { address: '0xfb5B838b6cfEEdC2873aB27866079AC55363D37E', decimals: 9 },
  },
  'tron (trc20)': {
    USDT: { address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', decimals: 6 },
  },
};

// Native coins per network class — these use native balance calls, not token contracts
const NATIVE_COINS = {
  'ethereum (erc20)': 'ETH',
  'bnb smart chain (bep20)': 'BNB',
  'tron (trc20)': 'TRX',
  'bitcoin': 'BTC',
  'solana': 'SOL',
};

// ─── Universal On-Chain Balance Checker ───
async function getOnChainBalance(networkName, address, coin) {
  const rpcKey = getRpcKey(networkName);
  const rpcUrl = RPC_ENDPOINTS[rpcKey];
  const nativeCoin = NATIVE_COINS[rpcKey];
  const isNative = coin.toUpperCase() === nativeCoin;

  console.log(`[Balance Check] Network: ${rpcKey}, Address: ${address}, Coin: ${coin}, Native: ${isNative}`);

  // ──── EVM chains (Ethereum, BSC) ────
  if (rpcKey === 'ethereum (erc20)' || rpcKey === 'bnb smart chain (bep20)') {
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    if (isNative) {
      const balanceWei = await provider.getBalance(address);
      return parseFloat(ethers.formatEther(balanceWei));
    } else {
      // ERC20/BEP20 token balance
      const tokenInfo = (TOKEN_CONTRACTS[rpcKey] || {})[coin.toUpperCase()];
      if (!tokenInfo) throw new Error(`Token ${coin} contract not configured for ${rpcKey}`);

      const erc20Abi = ['function balanceOf(address) view returns (uint256)'];
      const contract = new ethers.Contract(tokenInfo.address, erc20Abi, provider);
      const rawBalance = await contract.balanceOf(address);
      return parseFloat(ethers.formatUnits(rawBalance, tokenInfo.decimals));
    }
  }

  // ──── TRON ────
  if (rpcKey === 'tron (trc20)') {
    if (isNative) {
      const account = await tronWeb.trx.getAccount(address);
      return (account.balance || 0) / 1e6; // TRX uses 6 decimals (sun)
    } else {
      const tokenInfo = (TOKEN_CONTRACTS[rpcKey] || {})[coin.toUpperCase()];
      if (!tokenInfo) throw new Error(`Token ${coin} contract not configured for TRON`);

      const contract = await tronWeb.contract().at(tokenInfo.address);
      const rawBalance = await contract.methods.balanceOf(address).call();
      return Number(rawBalance) / Math.pow(10, tokenInfo.decimals);
    }
  }

  // ──── Bitcoin ────
  if (rpcKey === 'bitcoin') {
    const resp = await fetch(`${rpcUrl}/address/${address}`);
    if (!resp.ok) throw new Error(`Blockstream API error: ${resp.status}`);
    const data = await resp.json();
    // chain_stats.funded_txo_sum - chain_stats.spent_txo_sum = current balance in satoshis
    const balanceSats = (data.chain_stats.funded_txo_sum || 0) - (data.chain_stats.spent_txo_sum || 0);
    return balanceSats / 1e8;
  }

  // ──── Solana ────
  if (rpcKey === 'solana') {
    const resp = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0', id: 1,
        method: 'getBalance',
        params: [address],
      }),
    });
    const data = await resp.json();
    if (data.error) throw new Error(`Solana RPC error: ${data.error.message}`);
    return (data.result?.value || 0) / 1e9; // lamports → SOL
  }

  throw new Error(`Unsupported network for balance check: ${rpcKey}`);
}

module.exports = { generateDepositAddress, classifyNetwork, deriveDeterministicAddress, getOnChainBalance };
