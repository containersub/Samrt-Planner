const admin = require('firebase-admin');
const path = require('path');

// Load service account key
const serviceAccount = require('./ai-trip-planner-849a6-firebase-adminsdk-fbsvc-aab2bb845c.json');

// Initialize Firebase Admin
let db;
let isInitialized = false;

try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
  
  db = admin.firestore();
  isInitialized = true;
  console.log('✅ Connected to Firebase Firestore');
} catch (error) {
  console.error('❌ Firebase initialization error:', error);
  console.log('⚠️ Falling back to file-based database');
  
  // Fallback to file-based database
  const fs = require('fs');
  const DATA_FILE = path.join(__dirname, 'data', 'users.json');
  
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({}));
  }
  
  function getUsers() {
    try {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (e) {
      return {};
    }
  }
  
  function saveUsers(users) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
  }
  
  const adminUtils = {
    firestore: {
      FieldValue: {
        serverTimestamp: () => new Date().toISOString()
      }
    }
  };
  
  const fileDb = {
    collection: (collectionName) => ({
      doc: (docId) => ({
        get: async () => {
          if (collectionName === 'users') {
            const users = getUsers();
            if (users[docId]) {
              return { exists: true, data: () => users[docId] };
            }
            return { exists: false };
          }
          return { exists: false };
        },
        set: async (data) => {
          if (collectionName === 'users') {
            const users = getUsers();
            users[docId] = data;
            saveUsers(users);
            console.log(`[FILE DB] User created: ${docId}`);
            return { id: docId };
          }
        },
        update: async (data) => {
          if (collectionName === 'users') {
            const users = getUsers();
            if (users[docId]) {
              users[docId] = { ...users[docId], ...data };
              saveUsers(users);
            }
          }
        }
      })
    })
  };
  
  module.exports = {
    admin: adminUtils,
    getDb: () => fileDb,
    isInitialized: () => true
  };
  return;
}

module.exports = {
  admin,
  getDb: () => db,
  isInitialized: () => isInitialized
};
