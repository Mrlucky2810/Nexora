const express = require('express');
const { verifyAuth } = require('../middleware/auth');
const { generateDepositAddress, getOnChainBalance } = require('../services/wallet');
const { adminDb } = require('../config/firebase');
const { FieldValue } = require('firebase-admin/firestore');

const router = express.Router();

// ─── Input Validation ───
const ALLOWED_COINS = new Set([
  'BTC', 'ETH', 'BNB', 'XRP', 'SOL', 'DOGE', 'ADA', 'TRX', 'AVAX',
  'SHIB', 'DOT', 'LINK', 'BCH', 'LTC', 'UNI', 'NEAR', 'MATIC',
  'USDT', 'USDC', 'DAI', 'TON', 'SUI', 'APT', 'PEPE', 'FLOKI',
]);

const ALLOWED_NETWORKS = new Set([
  'ethereum', 'erc20', 'bep20', 'trc20', 'tron', 'bitcoin', 'btc',
  'arbitrum', 'polygon', 'optimism', 'segwit', 'solana', 'sol',
  'ethereum (erc20)', 'tron (trc20)', 'bnb smart chain (bep20)', 'bitcoin (segwit)', 'bitcoin (legacy)'
]);

function validateDepositInput(body) {
  const errors = [];

  if (!body.userId || typeof body.userId !== 'string' || body.userId.length > 128) {
    errors.push('userId must be a non-empty string (max 128 chars)');
  }

  if (!body.coin || typeof body.coin !== 'string') {
    errors.push('coin is required and must be a string');
  } else if (!ALLOWED_COINS.has(body.coin.toUpperCase())) {
    errors.push(`coin "${body.coin}" is not supported. Allowed: ${[...ALLOWED_COINS].join(', ')}`);
  }

  if (!body.network || typeof body.network !== 'string') {
    errors.push('network is required and must be a string');
  } else if (!ALLOWED_NETWORKS.has(body.network.toLowerCase())) {
    errors.push(`network "${body.network}" is not supported. Allowed: ${[...ALLOWED_NETWORKS].join(', ')}`);
  }

  return errors;
}

// POST /api/wallet/deposit — protected with auth middleware
router.post('/wallet/deposit', verifyAuth, async (req, res, next) => {
  try {
    // Validate input
    const validationErrors = validateDepositInput(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: validationErrors });
    }

    // Ensure the authenticated user matches the requested userId
    const { userId, coin, network } = req.body;
    if (req.user.uid !== userId) {
      return res.status(403).json({ error: 'userId does not match authenticated user' });
    }

    const result = await generateDepositAddress({
      userId,
      coin: coin.toUpperCase(),
      network: network.toLowerCase(),
      db: adminDb,
    });

    return res.json(result);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/wallet/verify-deposit — Universal On-Chain Deposit Verification ───
router.post('/wallet/verify-deposit', verifyAuth, async (req, res, next) => {
  try {
    const { coin, network } = req.body;
    const userId = req.user.uid;

    if (!coin || !network) {
      return res.status(400).json({ error: 'coin and network are required' });
    }

    const coinUpper = coin.toUpperCase();
    const networkLower = network.toLowerCase();

    // 1. Look up the user's wallet address
    let walletAddress = null;
    if (adminDb) {
      try {
        const snapshot = await adminDb.collection('wallets')
          .where('userId', '==', userId)
          .where('coin', '==', coinUpper)
          .where('network', '==', networkLower)
          .get();
        if (!snapshot.empty) {
          walletAddress = snapshot.docs[0].data().address;
        }
      } catch (e) {
        console.warn('[Verify] Firestore lookup failed:', e.message);
      }
    }

    if (!walletAddress) {
      return res.status(404).json({ error: 'No wallet found for this coin/network. Generate an address first.' });
    }

    console.log(`[Verify] Checking on-chain balance for ${coinUpper} on ${networkLower}, address: ${walletAddress}`);

    // 2. Query on-chain balance
    const onChainBalance = await getOnChainBalance(networkLower, walletAddress, coinUpper);
    console.log(`[Verify] On-chain balance: ${onChainBalance} ${coinUpper}`);

    // 3. Get currently credited balance from Firestore
    let creditedBalance = 0;
    if (adminDb) {
      try {
        // Track per-wallet credited amounts to handle multiple networks for same coin
        const creditKey = `${coinUpper}_${networkLower}`;
        const creditRef = adminDb.doc(`users/${userId}/deposits_credited/${creditKey}`);
        const creditSnap = await creditRef.get();
        if (creditSnap.exists) {
          creditedBalance = creditSnap.data().amount || 0;
        }
      } catch (e) {
        console.warn('[Verify] Firestore credit check failed:', e.message);
      }
    }

    // 4. Calculate new deposit
    const newDeposit = onChainBalance - creditedBalance;

    if (newDeposit <= 0) {
      return res.json({
        status: 'no_new_deposit',
        message: 'No new deposit detected on-chain.',
        onChainBalance,
        creditedBalance,
        coin: coinUpper,
        network: networkLower,
        address: walletAddress,
      });
    }

    // 5. Credit the difference atomically
    if (adminDb) {
      try {
        const creditKey = `${coinUpper}_${networkLower}`;
        const txHash = `manual_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

        await adminDb.runTransaction(async (t) => {
          // Update user balance
          const balanceRef = adminDb.doc(`users/${userId}/balances/${coinUpper}`);
          const balanceSnap = await t.get(balanceRef);
          if (!balanceSnap.exists) {
            t.set(balanceRef, { amount: newDeposit, updatedAt: FieldValue.serverTimestamp() });
          } else {
            t.update(balanceRef, { amount: FieldValue.increment(newDeposit), updatedAt: FieldValue.serverTimestamp() });
          }

          // Track credited amount for this wallet
          const creditRef = adminDb.doc(`users/${userId}/deposits_credited/${creditKey}`);
          t.set(creditRef, { amount: onChainBalance, updatedAt: FieldValue.serverTimestamp() }, { merge: true });

          // Record the transaction
          const txRef = adminDb.collection('transactions').doc(txHash);
          t.set(txRef, {
            txHash,
            userId,
            coin: coinUpper,
            network: networkLower,
            amount: newDeposit,
            status: 'confirmed',
            fromAddress: 'external',
            toAddress: walletAddress,
            timestamp: FieldValue.serverTimestamp(),
            type: 'deposit',
            verifiedOnChain: true,
          });
        });

        console.log(`[Verify] ✅ Credited ${newDeposit} ${coinUpper} to user ${userId}`);
      } catch (e) {
        console.error('[Verify] Firestore transaction failed:', e.message);
        return res.status(500).json({ error: 'Failed to credit deposit. Please try again.' });
      }
    }

    return res.json({
      status: 'deposit_credited',
      message: `Successfully credited ${newDeposit} ${coinUpper} to your balance!`,
      amount: newDeposit,
      onChainBalance,
      coin: coinUpper,
      network: networkLower,
      address: walletAddress,
    });

  } catch (err) {
    console.error('[Verify] Error:', err.message);
    next(err);
  }
});

module.exports = router;

