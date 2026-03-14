const admin = require('firebase-admin');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Ensure credentials exist
if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    console.error('❌ Error: Missing FIREBASE_SERVICE_ACCOUNT_KEY in api/.env');
    process.exit(1);
}

// Initialize Admin SDK with explicit cert
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

// Grab the email arg from the command line execution string
const email = process.argv[2];

if (!email) {
    console.error('❌ Usage: node set-admin.js <user-email>');
    process.exit(1);
}

/**
 * Executes a one-sided lookup applying the {role: 'admin'} Firebase Custom Claim
 */
const makeAdmin = async () => {
    try {
        // 1. Resolve User Record mathematically
        const user = await admin.auth().getUserByEmail(email);

        // 2. Append Custom Role Payload
        await admin.auth().setCustomUserClaims(user.uid, { role: 'admin' });

        console.log(`\n✅ Success! The user [${email}] has been elevated to Admin status.`);
        console.log(`They must log out and log back in for the new token claims to propagate to the frontend.`);

        process.exit(0);
    } catch (error) {
        if (error.code === 'auth/user-not-found') {
            console.error(`❌ User not found. Has [${email}] created an account via the login flow yet?`);
        } else {
            console.error('❌ Error applying custom claims:', error.message);
        }
        process.exit(1);
    }
};

// Fire
makeAdmin();
