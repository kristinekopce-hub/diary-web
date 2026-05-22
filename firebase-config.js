// DienaGrāmata — Firebase Configuration
// Replace these placeholders with your actual Firebase project settings.
// You can find this in: console.firebase.google.com -> Project Settings -> Add web app

export const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "YOUR_AUTH_DOMAIN_HERE",
  projectId: "YOUR_PROJECT_ID_HERE",
  storageBucket: "YOUR_STORAGE_BUCKET_HERE",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID_HERE",
  appId: "YOUR_APP_ID_HERE"
};

// Check if credentials have been set by the user.
export const isFirebaseConfigured = 
  firebaseConfig.apiKey && 
  !firebaseConfig.apiKey.includes("YOUR_API_KEY") && 
  firebaseConfig.apiKey.trim() !== "";

// Set a global flag for simple access across ES modules.
window.USE_LOCAL_STORAGE = !isFirebaseConfigured;

if (window.USE_LOCAL_STORAGE) {
  console.log("ℹ️ Running in Local Storage DEMO Mode. Config firebase-config.js for Firebase integration.");
} else {
  console.log("🔥 Firebase initialized successfully.");
}
