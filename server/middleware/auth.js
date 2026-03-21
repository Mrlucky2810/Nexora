const { adminAuth } = require('../config/firebase');

/**
 * Firebase Auth Middleware
 * Verifies the Firebase ID token from the Authorization header.
 * Attaches the decoded user to req.user on success.
 * Falls back to a pass-through if Firebase Admin is not initialized (dev mode).
 */
async function verifyAuth(req, res, next) {
  // If Firebase Admin is not initialized, allow requests in dev mode
  if (!adminAuth) {
    console.warn('[Auth] Firebase Admin not initialized — skipping auth verification (dev mode)');
    req.user = { uid: req.body?.userId || 'dev-user' };
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header. Use: Bearer <idToken>' });
  }

  const idToken = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    req.user = decodedToken;
    next();
  } catch (err) {
    console.error('[Auth] Token verification failed:', err.message);
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }
}

module.exports = { verifyAuth };
