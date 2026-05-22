// DienaGrāmata — Authentication Module (Firebase + Mock Fallback)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged as fbOnAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

const MOCK_USER = {
  uid: "demo-user-123",
  displayName: "Dienasgrāmatas Viesis",
  email: "viesis@dienagramata.lv",
  photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80"
};

const MOCK_USER_STORAGE_KEY = "dg_mock_user";
let auth = null;

if (isFirebaseConfigured) {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
  } catch (error) {
    console.error("Failed to initialize Firebase Auth, falling back to Local Storage:", error);
    window.USE_LOCAL_STORAGE = true;
  }
}

// Log in function
export async function login(forceDemo = false) {
  if (window.USE_LOCAL_STORAGE || forceDemo) {
    localStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(MOCK_USER));
    // Trigger auth state listener if any
    notifyListeners(MOCK_USER);
    return MOCK_USER;
  }

  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error("Google Sign-In Error:", error);
    throw error;
  }
}

// Log out function
export async function logout() {
  if (localStorage.getItem(MOCK_USER_STORAGE_KEY)) {
    localStorage.removeItem(MOCK_USER_STORAGE_KEY);
    notifyListeners(null);
    window.location.href = "index.html";
    return;
  }

  if (auth) {
    try {
      await signOut(auth);
      window.location.href = "index.html";
    } catch (error) {
      console.error("Sign-Out Error:", error);
    }
  } else {
    window.location.href = "index.html";
  }
}

// Global listeners registry for local state updates
const listeners = new Set();

function notifyListeners(user) {
  for (const listener of listeners) {
    listener(user);
  }
}

// Observe authentication state changes
export function onAuthStateChange(callback) {
  listeners.add(callback);

  // If using local mock
  if (window.USE_LOCAL_STORAGE || !auth) {
    const storedUser = localStorage.getItem(MOCK_USER_STORAGE_KEY);
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    // Deliver state asynchronously to match Firebase behavior
    setTimeout(() => callback(parsedUser), 50);
  } else {
    // If Firebase Auth is configured
    fbOnAuthStateChanged(auth, (user) => {
      // Fallback to local storage user if signed in locally
      const storedUser = localStorage.getItem(MOCK_USER_STORAGE_KEY);
      if (storedUser && !user) {
        callback(JSON.parse(storedUser));
      } else {
        callback(user);
      }
    });
  }

  // Return unsubscribe function
  return () => {
    listeners.delete(callback);
  };
}

// Get current active user directly
export function getCurrentUser() {
  const storedUser = localStorage.getItem(MOCK_USER_STORAGE_KEY);
  if (storedUser) {
    return JSON.parse(storedUser);
  }
  return auth ? auth.currentUser : null;
}
