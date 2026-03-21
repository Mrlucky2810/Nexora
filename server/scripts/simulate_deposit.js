require('dotenv').config();
const { adminDb } = require('../config/firebase');

async function simulateDeposit(coin = 'ETH', amount = 0.1, network = 'ethereum') {
  // IMPORTANT: Set this to your account's UID (Copy it from the top of your Dashboard!)
  const TEST_USER_ID = 'zTQN56c265'; 
  const TEST_WALLET_ADDRESS = '0xBa71Dc70b2e4146E641867451B9eee4446503fd0'.toLowerCase();
  const ALCHEMY_URL = 'https://eth-mainnet.g.alchemy.com/v2/-jjy4qp0aCx2-CyQZMZIe';
  const WEBHOOK_URL = 'http://localhost:5000/api/webhook/alchemy';

  console.log(`🚀 Starting Webhook Simulation for ${amount} ${coin} on ${network}...`);

  try {
    // 1. Prepare Database: Set up a mock wallet record for the test user
    console.log(`Setting up mock wallet for address: ${TEST_WALLET_ADDRESS}`);
    await adminDb.collection('wallets').doc(TEST_WALLET_ADDRESS).set({
      userId: TEST_USER_ID,
      address: TEST_WALLET_ADDRESS,
      coin: coin,
      network: network,
      createdAt: new Date().toISOString()
    });

    // 2. Fetch current block number to simulate a "recent but confirmed" block
    console.log('Fetching current block height from Alchemy...');
    const blockResponse = await fetch(ALCHEMY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_blockNumber',
        params: [],
      }),
    });
    
    const blockData = await blockResponse.json();
    const currentBlockHeight = parseInt(blockData.result, 16);
    
    // Simulate a block mined ~20 blocks ago (plenty of confirmations)
    const confirmedBlockHeight = currentBlockHeight - 20;
    const hexBlockNum = '0x' + confirmedBlockHeight.toString(16);

    const mockTxHash = '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');

    // 3. Construct the Alchemy Webhook Payload
    const mockPayload = {
      webhookId: 'wh_test_123',
      id: 'webhook_event_12',
      createdAt: new Date().toISOString(),
      type: 'ADDRESS_ACTIVITY',
      event: {
        network: network === 'ethereum' ? 'ETH_MAINNET' : 'ETH_MAINNET', // Simplified
        activity: [
          {
            fromAddress: '0x0000000000000000000000000000000000000000',
            toAddress: TEST_WALLET_ADDRESS,
            blockNum: hexBlockNum,
            hash: mockTxHash,
            value: amount,
            asset: coin,
            category: coin === 'ETH' ? 'external' : 'erc20',
            rawContract: {
              rawValue: (amount * 10**18).toString(), // Simplified Wei calculation
              decimals: 18
            }
          }
        ]
      }
    };

    // 4. Send POST request to our local webhook endpoint
    console.log(`Sending mock payload for Tx: ${mockTxHash}`);
    const webhookResponse = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mockPayload),
    });
    
    const webhookData = await webhookResponse.text();
    console.log(`✅ Webhook Response Status: ${webhookResponse.status} - ${webhookData}`);

    // 5. Verify Database Update
    console.log(`Verifying balance of ${coin} in Firestore...`);
    // Small delay to allow transaction to complete
    setTimeout(async () => {
      const balanceDoc = await adminDb.doc(`users/${TEST_USER_ID}/balances/${coin}`).get();
      if (balanceDoc.exists) {
        console.log(`✅ SUCCESS: User Balance Updated! Current: ${balanceDoc.data().amount} ${coin}`);
      } else {
        console.error(`❌ FAILED: User balance record for ${coin} not found.`);
      }

      const txDoc = await adminDb.collection('transactions').doc(mockTxHash).get();
      if (txDoc.exists) {
        console.log(`✅ SUCCESS: Transaction recorded in DB for hash ${mockTxHash.substring(0, 10)}...`);
      } else {
        console.error('❌ FAILED: Transaction record not found in database.');
      }
      
      console.log('\n--- Simulation Complete ---');
      process.exit(0);
    }, 2000);

  } catch (error) {
    console.error('❌ Simulation Error:', error.message);
    process.exit(1);
  }
}

// Default to USDT if no arguments provided, or allow overriding
const args = process.argv.slice(2);
const coinArg = args[0] || 'USDT';
const amountArg = parseFloat(args[1]) || 100;
const netArg = args[2] || 'ethereum';

simulateDeposit(coinArg, amountArg, netArg);
