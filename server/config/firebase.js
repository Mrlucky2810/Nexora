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
    let serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

    // Foolproof check: If the user accidentally pasted the JSON string into the PATH variable
    if (serviceAccountPath && serviceAccountPath.trim().startsWith('{')) {
      serviceAccountJson = serviceAccountPath;
    }

    // 1. Try loading from environment variable JSON (best for Render/Vercel)
    if (serviceAccountJson) {
      try {
        const sa = JSON.parse(serviceAccountJson);
        credential = firebaseAdmin.credential.cert(sa);
        console.log('[Firebase Admin] Service account loaded from Environment Variable JSON');
      } catch (err) {
        console.warn('[Firebase Admin] Failed to parse service account JSON from env:', err.message);
      }
    }

    // 2. Try loading from service account file
    if (!credential && serviceAccountPath && !serviceAccountPath.trim().startsWith('{')) {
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
