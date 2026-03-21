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
    let serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    let credential = null;

    if (serviceAccountPath) {
      // Resolve path relative to server root (where this file is located in config/)
      // Since this file is in server/config/, we go up one level
      if (!path.isAbsolute(serviceAccountPath)) {
        serviceAccountPath = path.resolve(__dirname, '..', serviceAccountPath);
      }

      if (fs.existsSync(serviceAccountPath)) {
        const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
        credential = firebaseAdmin.credential.cert(serviceAccount);
        console.log('[Firebase Admin] Service account key loaded from:', serviceAccountPath);
      } else {
        console.warn('[Firebase Admin] Service account file not found at:', serviceAccountPath);
      }
    }

    // Check if we have credentials (either via file or environment)
    const hasCredentials = credential || 
                           process.env.GOOGLE_APPLICATION_CREDENTIALS || 
                           process.env.FIREBASE_CONFIG ||
                           (process.env.K_SERVICE);

    if (!hasCredentials && process.env.NODE_ENV !== 'production') {
      throw new Error('No Firebase credentials found. Local mock mode enabled.');
    }

    adminApp = firebaseAdmin.initializeApp({
      credential,
      projectId: process.env.FIREBASE_PROJECT_ID || 'nexora-f49e8',
    });
    
    adminDb = firebaseAdmin.firestore();
    adminAuth = firebaseAdmin.auth();
    
    console.log('[Firebase Admin] Initialized successfully.');
  } catch (e) {
    console.warn('[Firebase Admin] Using fallback mock database:', e.message);
    adminApp = null;
    adminDb = null;
    adminAuth = null;
  }
}

module.exports = { adminApp, adminDb, adminAuth };
