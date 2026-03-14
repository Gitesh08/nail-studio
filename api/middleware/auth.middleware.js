const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
// Make sure to define FIREBASE_SERVICE_ACCOUNT_KEY in your .env file
// Alternatively, if hosted on GCP/Firebase, it can auto-discover credentials
try {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
        console.log('✅ Firebase Admin Initialized via explicit credentials');
    } else {
        admin.initializeApp();
        console.log('✅ Firebase Admin Initialized via application default credentials');
    }
} catch (error) {
    console.error('❌ Firebase Admin Initialization Error:', error.message);
}

/**
 * Express Middleware to verify Firebase ID Tokens passed in the Authorization header.
 * If the token is valid, it attaches the decoded user payload to `req.user` and calls next().
 * If missing or invalid, it immediately blocks the request with a strict 401 response.
 */
const verifyToken = async (req, res, next) => {
    // 1. Check if the Authorization header exists and follows the 'Bearer <token>' pattern
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'A valid Firebase Bearer token is required to access this resource.'
        });
    }

    // 2. Extract the actual token string
    const idToken = authHeader.split('Bearer ')[1];

    try {
        // 3. Use Firebase Admin to cryptographically verify the token
        const decodedToken = await admin.auth().verifyIdToken(idToken);

        // 4. Implement Role-Based Access Control (RBAC)
        // Ensure the token has the 'admin' custom claim
        if (decodedToken.role !== 'admin') {
            return res.status(403).json({
                error: 'Forbidden',
                message: 'Your account lacks the necessary administrative privileges.'
            });
        }

        // 5. Attach the decoded user information
        req.user = decodedToken;

        // 6. Proceed to the requested controller/route
        next();
    } catch (error) {
        console.error('Auth verification failed:', error.message);

        // 7. Token is expired, invalid, or forged
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Token verification failed or token has expired.'
        });
    }
};

module.exports = {
    verifyToken
};
