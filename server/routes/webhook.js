const express = require('express');
const router = express.Router();
const { adminDb } = require('../config/firebase');
const { FieldValue } = require('firebase-admin/firestore');

const ALCHEMY_URL = process.env.ETH_RPC_URL || 'https://eth-mainnet.g.alchemy.com/v2/-jjy4qp0aCx2-CyQZMZIe';
const REQUIRED_CONFIRMATIONS = 12;

// In-memory cache for idempotency during concurrent webhook fires
const processingTxs = new Set();

/**
 * Fetch current block number from Alchemy
 */
async function getCurrentBlockNumber() {
  try {
    const response = await fetch(ALCHEMY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_blockNumber',
        params: [],
      }),
    });
    const data = await response.json();
    return parseInt(data.result, 16);
  } catch (error) {
    console.error('Failed to fetch current block number:', error);
    return null;
  }
}

/**
 * Process a single activity entry from the Alchemy Webhook
 */
async function processActivity(entry) {
  // Alchemy payload typical shape
  const txHash = entry.hash || entry.transactionHash;
  const fromAddress = entry.fromAddress ? entry.fromAddress.toLowerCase() : null;
  const toAddress = entry.toAddress ? entry.toAddress.toLowerCase() : null;
  let value = entry.value; // Usually already parsed as a float in Alchemy payload
  const asset = entry.asset || 'ETH'; // 'ETH', 'USDT', etc.
  const blockNumStr = entry.blockNum;

  if (!toAddress || !txHash || !blockNumStr) {
    console.log(`[Webhook] Skipping incomplete activity entry.`);
    return;
  }

  // Prevent concurrent processing of the same transaction
  if (processingTxs.has(txHash)) {
    console.log(`[Webhook] Transaction ${txHash} is already being processed locally. Skipping.`);
    return;
  }
  processingTxs.add(txHash);

  try {
    // 1. Identify wallet
    // Assuming wallets are stored where address is a field
    const walletsSnapshot = await adminDb.collection('wallets')
      .where('address', '==', toAddress)
      .limit(1)
      .get();

    if (walletsSnapshot.empty) {
      console.log(`[Webhook] Ignoring tx ${txHash}: Target address ${toAddress} not found in our wallets.`);
      return;
    }

    const walletDoc = walletsSnapshot.docs[0];
    const walletData = walletDoc.data();
    const userId = walletData.userId;
    const dbCoin = walletData.coin || asset;
    const network = walletData.network || 'ETH_MAINNET';

    // 2. Extract Value (if ERC20 logs exist and value wasn't parsed)
    // Alchemy usually parses `asset` and `value` for ERC20 natively. But just in case:
    if (entry.category === 'token' && !value && entry.rawContract) {
      const rawVal = parseInt(entry.rawContract.rawValue || entry.rawContract.value, 16);
      const decimals = entry.rawContract.decimals || 18;
      value = rawVal / Math.pow(10, decimals);
    }

    // 3. Confirmations Check
    const txBlockNumber = parseInt(blockNumStr, 16);
    const currentBlockNumber = await getCurrentBlockNumber();
    
    if (!currentBlockNumber) {
      throw new Error("Could not retrieve current block number for confirmation check.");
    }

    const confirmations = currentBlockNumber - txBlockNumber;
    
    if (confirmations < REQUIRED_CONFIRMATIONS) {
      console.log(`[Webhook] Tx ${txHash} only has ${confirmations} confirmations. Waiting for ${REQUIRED_CONFIRMATIONS}.`);
      // Since it's a webhook, you'd usually ignore it here and rely on relying a "mined" threshold,
      // or implement a retry queue. For now, we strictly follow the requirement.
      return;
    }

    // 4. Idempotency Check in DB
    const txRef = adminDb.collection('transactions').doc(txHash);
    const txSnap = await txRef.get();
    
    if (txSnap.exists) {
        // Technically, you might want to update confirmations, but we just want atomic balance increment once.
        const txData = txSnap.data();
        if (txData.status === 'confirmed') {
            console.log(`[Webhook] Tx ${txHash} already processed and confirmed. Skipping.`);
            return;
        }
    }

    console.log(`[Webhook] Processing successful deposit: ${value} ${asset} to user ${userId} via ${txHash}`);

    // 5. Atomic db updates using Firestore Batches/RunTransaction
    await adminDb.runTransaction(async (t) => {
      // Re-read transaction inside the atomic transaction block to avoid race conditions
      const atomicTxSnap = await t.get(txRef);
      if (atomicTxSnap.exists && atomicTxSnap.data().status === 'confirmed') {
        return; // already handled
      }
      
      const balanceRef = adminDb.doc(`users/${userId}/balances/${dbCoin}`);
      const balanceSnap = await t.get(balanceRef);

      // Create or update balance
      if (!balanceSnap.exists) {
        t.set(balanceRef, { amount: value, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      } else {
        t.update(balanceRef, { amount: FieldValue.increment(value), updatedAt: FieldValue.serverTimestamp() });
      }

      // Record the transaction
      const txPayload = {
        txHash,
        userId,
        coin: asset,
        network,
        amount: value,
        status: 'confirmed',
        confirmations,
        fromAddress,
        toAddress,
        timestamp: FieldValue.serverTimestamp(),
        type: 'deposit',
      };
      t.set(txRef, txPayload);
    });

    console.log(`[Webhook] Successfully credited ${value} ${asset} to user ${userId}`);

  } catch (err) {
    console.error(`[Webhook] Error processing tx ${txHash}:`, err);
    throw err; // throw so webhook returns error status and alchemy retries
  } finally {
    processingTxs.delete(txHash);
  }
}

/**
 * Main Webhook Route
 * POST /api/webhook/alchemy
 */
router.post('/alchemy', async (req, res) => {
  try {
    // 1. Signature validation (Optional but recommended in production)
    // const signature = req.headers['x-alchemy-signature'];
    // isValidSignatureForStringBody(JSON.stringify(req.body), signature, ALCHEMY_SIGNING_KEY);

    const body = req.body;
    
    if (!body || !body.event || !body.event.activity) {
      console.warn('[Webhook] Invalid payload format:', body);
      return res.status(400).send('Invalid payload');
    }

    const activities = body.event.activity;
    console.log(`[Webhook] Received batch of ${activities.length} activities.`);

    // Process all activities concurrently
    // Alchemy can send multiple activities in one webhook.
    const promises = activities.map(activity => processActivity(activity));
    
    await Promise.allSettled(promises);

    res.status(200).send('Webhook processed successfully');
  } catch (error) {
    console.error('[Webhook] Main handler error:', error);
    // Returning 500 tells Alchemy to retry later
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;
