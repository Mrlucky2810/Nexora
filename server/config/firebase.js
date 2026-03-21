const firebaseAdmin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// ─── Firebase Admin SDK (Server-Side) ───
let adminApp = null;
let adminDb = null;
let adminAuth = null;

if (process.env.USE_FIRESTORE === 'true') {
  try {
    let credential = null;
    let serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

    // 1. Try loading from environment variable JSON (best for Render/Vercel)
    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      try {
        const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
        credential = firebaseAdmin.credential.cert(sa);
        console.log('[Firebase Admin] Service account loaded from FIREBASE_SERVICE_ACCOUNT_JSON');
      } catch (err) {
        console.warn('[Firebase Admin] Failed to parse service account JSON from env:', err.message);
      }
    }

    // 2. Try loading from service account file
    if (!credential && serviceAccountPath) {
      if (!path.isAbsolute(serviceAccountPath)) {
        serviceAccountPath = path.resolve(__dirname, '..', serviceAccountPath);
      }
      if (fs.existsSync(serviceAccountPath)) {
        const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
        credential = firebaseAdmin.credential.cert(serviceAccount);
        console.log('[Firebase Admin] Service account key loaded from file:', serviceAccountPath);
      }
    }

    // Check if we have credentials (either via file or environment)
    const hasCredentials = credential || 
                           process.env.GOOGLE_APPLICATION_CREDENTIALS || 
                           process.env.FIREBASE_CONFIG ||
                           (process.env.K_SERVICE);

    if (!credential) {
      console.warn('[Firebase Admin] ⚠️ No valid credentials found (JSON env or file). Local mock mode enabled.');
      throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_JSON');
    }

    adminApp = firebaseAdmin.initializeApp({
      credential,
      projectId: process.env.FIREBASE_PROJECT_ID || 'nexora-f49e8',
    });
    
    adminDb = firebaseAdmin.firestore();
    adminAuth = firebaseAdmin.auth();
    
    console.log('[Firebase Admin] ✅ Initialized successfully.');
  } catch (e) {
    console.error('[Firebase Admin] ❌ Initialization failed:', e.message);
    adminApp = null;
    adminDb = null;
    adminAuth = null;
  }
}

module.exports = { adminApp, adminDb, adminAuth };
