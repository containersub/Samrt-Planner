const express = require('express');
const router = express.Router();
const { admin, getDb, isInitialized } = require('../firebaseAdmin');
const axios = require('axios');

const BASE_URL = 'https://cpaas.messagecentral.com';
const CUSTOMER_ID = process.env.CUSTOMER_ID?.trim();
const EMAIL = process.env.EMAIL?.trim();
const PASSWORD = process.env.PASSWORD?.trim();

// Demo mode flag - set to true to test without MessageCentral credentials
const DEMO_MODE = process.env.DEMO_MODE === 'true';

if (DEMO_MODE) {
  console.log('⚠️ Running in DEMO MODE - OTP will be simulated');
  console.log('   Set DEMO_MODE=false in .env and add MessageCentral credentials for production');
} else if (CUSTOMER_ID && EMAIL && PASSWORD) {
  console.log('✅ Using MessageCentral for SMS');
} else {
  console.log('⚠️ No MessageCentral credentials found. Set DEMO_MODE=true for testing.');
}

let cachedToken = { token: null, expiresAt: 0 };

async function getAuthToken() {
  if (cachedToken.token && Date.now() < cachedToken.expiresAt - 60000) {
    return cachedToken.token;
  }

  if (!CUSTOMER_ID || !EMAIL || !PASSWORD) {
    throw new Error('Missing MessageCentral credentials in .env');
  }

  try {
    const key = Buffer.from(PASSWORD).toString('base64');
    const url = `${BASE_URL}/auth/v1/authentication/token?` +
      `customerId=${CUSTOMER_ID}&` +
      `key=${key}&` +
      `scope=NEW&` +
      `country=91&` +
      `email=${encodeURIComponent(EMAIL)}`;

    console.log('[Token] Requesting new token...');

    const res = await axios.get(url, { timeout: 10000 });

    if (!res.data?.token) {
      throw new Error(`No token received: ${JSON.stringify(res.data)}`);
    }

    cachedToken = {
      token: res.data.token,
      expiresAt: Date.now() + 25 * 60 * 1000, // 25 min
    };

    console.log('[Token] Refreshed successfully');
    return cachedToken.token;
  } catch (err) {
    console.error('[Token] Failed:', err.message);
    if (err.response) {
      console.error('[Token] Response:', err.response.status, err.response.data);
    }
    throw err;
  }
}

// ───────────────────────────────────────────────
// REGISTER
router.post('/register', async (req, res) => {
  const { name, email, phoneNumber } = req.body;

  if (!name || name.trim().length < 3) {
    return res.status(400).json({ success: false, error: "Name must be at least 3 characters" });
  }
  if (!email || !email.includes('@') || !email.includes('.')) {
    return res.status(400).json({ success: false, error: "Valid email is required" });
  }
  if (!phoneNumber || !/^\d{10}$/.test(phoneNumber)) {
    return res.status(400).json({ success: false, error: "Phone number must be exactly 10 digits" });
  }

  if (!isInitialized()) {
    return res.status(500).json({ success: false, error: "Firebase not initialized" });
  }

  try {
    const db = getDb();
    const userRef = db.collection('users').doc(phoneNumber);
    const userSnap = await userRef.get();

    if (userSnap.exists) {
      return res.status(400).json({
        success: false,
        error: "This phone number is already registered. Please sign in."
      });
    }

    await userRef.set({
      name: name.trim(),
      email: email.trim(),
      phoneNumber,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json({ success: true, message: "Registration successful" });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ success: false, error: "Registration failed: " + err.message });
  }
});

// ───────────────────────────────────────────────
// SEND OTP - Requests 6-digit OTP
router.post('/send-otp', async (req, res) => {
  const { phoneNumber } = req.body;

  if (!phoneNumber || !/^\d{10}$/.test(phoneNumber)) {
    return res.status(400).json({ success: false, error: "Invalid 10-digit phone number" });
  }

  if (!isInitialized()) {
    return res.status(500).json({ success: false, error: "Firebase not initialized" });
  }

  // DEMO MODE: Simulate OTP sending without MessageCentral
  if (DEMO_MODE) {
    console.log(`[Send OTP] DEMO MODE - Simulating OTP for ${phoneNumber}`);
    const demoVerificationId = `demo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return res.json({
      success: true,
      verificationId: demoVerificationId,
      demo: true,
      message: "Demo mode: Any 6-digit code will work (e.g., 123456)"
    });
  }

  // Check if MessageCentral credentials are configured
  if (!CUSTOMER_ID || !EMAIL || !PASSWORD) {
    return res.status(500).json({
      success: false,
      error: "MessageCentral not configured. Please add credentials to .env or set DEMO_MODE=true"
    });
  }

  try {
    const db = getDb();
    const userRef = db.collection('users').doc(phoneNumber);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({
        success: false,
        error: "Phone number not registered. Please create an account."
      });
    }

    const authToken = await getAuthToken();

    // Request 6-digit OTP
    const url = `${BASE_URL}/verification/v3/send?` +
      `countryCode=91&` +
      `customerId=${CUSTOMER_ID}&` +
      `flowType=SMS&` +
      `otpLength=6&` +
      `mobileNumber=${phoneNumber}`;

    console.log(`[Send OTP] Requesting 6-digit OTP for ${phoneNumber}`);

    const response = await axios.post(url, {}, {
      headers: { 'authToken': authToken },
      timeout: 15000,
    });

    const data = response.data;

    console.log('[Send OTP] Response:', JSON.stringify(data, null, 2));

    if (data.responseCode === 200 && data.data?.verificationId) {
      res.json({
        success: true,
        verificationId: data.data.verificationId
      });
    } else {
      res.status(400).json({
        success: false,
        error: data.message || data.errorMessage || 'Failed to send OTP'
      });
    }
  } catch (err) {
    console.error('[Send OTP] Error:', err.message);
    if (err.response) {
      console.error('[Send OTP] API response:', err.response.status, err.response.data);
    }
    res.status(500).json({
      success: false,
      error: 'Failed to send OTP - check server logs'
    });
  }
});

// ───────────────────────────────────────────────
// VERIFY OTP - Requires 6-digit code
router.post('/verify-otp', async (req, res) => {
  const { verificationId, code, phoneNumber } = req.body;

  if (!verificationId) {
    return res.status(400).json({ success: false, error: "verificationId is required" });
  }
  if (!code || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ success: false, error: "Valid 6-digit OTP code required" });
  }
  if (!phoneNumber || !/^\d{10}$/.test(phoneNumber)) {
    return res.status(400).json({ success: false, error: "Phone number is required for verification" });
  }

  if (!isInitialized()) {
    return res.status(500).json({ success: false, error: "Firebase not initialized" });
  }

  // DEMO MODE: Simulate OTP verification without MessageCentral
  if (DEMO_MODE || verificationId.startsWith('demo_')) {
    console.log(`[Verify OTP] DEMO MODE - Simulating verification for ${phoneNumber}`);
    
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ success: false, error: "Invalid OTP format" });
    }

    const db = getDb();
    const userRef = db.collection('users').doc(phoneNumber);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    await userRef.update({
      lastLogin: admin.firestore.FieldValue.serverTimestamp()
    });

    const userData = userSnap.data();

    return res.json({ 
      success: true, 
      user: {
        phoneNumber: userData.phoneNumber,
        name: userData.name,
        email: userData.email
      }
    });
  }

  try {
    const authToken = await getAuthToken();

    const url = `${BASE_URL}/verification/v3/validateOtp?` +
      `countryCode=91&` +
      `mobileNumber=${phoneNumber}&` +
      `verificationId=${verificationId}&` +
      `customerId=${CUSTOMER_ID}&` +
      `code=${code}`;

    console.log(`[Verify OTP] Verifying 6-digit OTP for ${phoneNumber}, verificationId ${verificationId}`);

    const response = await axios.get(url, {
      headers: { 'authToken': authToken },
      timeout: 10000,
    });

    const data = response.data;

    console.log('[Verify OTP] Response:', JSON.stringify(data, null, 2));

    if (data.responseCode === 200 && data.data?.verificationStatus === "VERIFICATION_COMPLETED") {
      // Update lastLogin and return user data
      const db = getDb();
      const userRef = db.collection('users').doc(phoneNumber);
      const userSnap = await userRef.get();

      if (!userSnap.exists) {
        return res.status(404).json({ success: false, error: "User not found after verification" });
      }

      await userRef.update({
        lastLogin: admin.firestore.FieldValue.serverTimestamp()
      });

      const userData = userSnap.data();

      res.json({ 
        success: true, 
        user: {
          phoneNumber: userData.phoneNumber,
          name: userData.name,
          email: userData.email
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: data.data?.errorMessage || data.message || 'Invalid or expired OTP'
      });
    }
  } catch (err) {
    console.error('[Verify OTP] Error:', err.message);
    if (err.response) {
      console.error('[Verify OTP] API response:', err.response.status, err.response.data);
    }
    res.status(500).json({
      success: false,
      error: 'Verification failed - check server logs'
    });
  }
});

router.get('/health', (req, res) => {
  res.json({ status: 'ok', firebase: isInitialized() });
});

module.exports = router;
