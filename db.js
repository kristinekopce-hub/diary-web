// DienaGrāmata — Database Module (Firebase Firestore + Local Storage Fallback)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  getDocs, 
  orderBy 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

let db = null;
const COLLECTION_NAME = "entries";
const LOCAL_STORAGE_KEY = "dg_diary_entries";

if (isFirebaseConfigured) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (e) {
    console.error("Firestore initialization failed. Using LocalStorage fallback.", e);
    window.USE_LOCAL_STORAGE = true;
  }
}

// Local Storage Helper Methods
function getLocalEntries() {
  const entries = localStorage.getItem(LOCAL_STORAGE_KEY);
  return entries ? JSON.parse(entries) : [];
}

function saveLocalEntries(entries) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(entries));
}

// Helper to standardise entry before saving
function sanitizeEntry(entry) {
  // Convert date format "YYYY.MM.DD" into numeric sorting form e.g. 20260521
  const dateSort = parseInt(entry.date.replace(/\./g, ''));
  return {
    ...entry,
    dateSort: isNaN(dateSort) ? 0 : dateSort,
    createdAt: entry.createdAt || new Date().toISOString()
  };
}

// --- CRUD API ---

// 1. Add new entry
export async function addEntry(entry) {
  const sanitized = sanitizeEntry(entry);

  if (window.USE_LOCAL_STORAGE || !db) {
    const entries = getLocalEntries();
    const newEntry = {
      ...sanitized,
      id: "local_" + Math.random().toString(36).substr(2, 9) + "_" + Date.now()
    };
    entries.push(newEntry);
    saveLocalEntries(entries);
    return newEntry.id;
  } else {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), sanitized);
      return docRef.id;
    } catch (error) {
      console.error("Firestore addEntry error:", error);
      throw error;
    }
  }
}

// 2. Update existing entry
export async function updateEntry(id, updatedFields) {
  if (window.USE_LOCAL_STORAGE || !db) {
    const entries = getLocalEntries();
    const index = entries.findIndex(e => e.id === id);
    if (index !== -1) {
      // Re-evaluate sorting if date is updated
      let newEntry = { ...entries[index], ...updatedFields };
      if (updatedFields.date) {
        newEntry = sanitizeEntry(newEntry);
      }
      entries[index] = newEntry;
      saveLocalEntries(entries);
      return true;
    }
    throw new Error("Entry not found in Local Storage");
  } else {
    try {
      // Re-evaluate sorting if date is updated
      let newFields = { ...updatedFields };
      if (updatedFields.date) {
        const dateSort = parseInt(updatedFields.date.replace(/\./g, ''));
        newFields.dateSort = isNaN(dateSort) ? 0 : dateSort;
      }
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, newFields);
      return true;
    } catch (error) {
      console.error("Firestore updateEntry error:", error);
      throw error;
    }
  }
}

// 3. Delete entry
export async function deleteEntry(id) {
  if (window.USE_LOCAL_STORAGE || !db) {
    const entries = getLocalEntries();
    const filtered = entries.filter(e => e.id !== id);
    saveLocalEntries(filtered);
    return true;
  } else {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error("Firestore deleteEntry error:", error);
      throw error;
    }
  }
}

// 4. Retrieve entry by ID
export async function getEntryById(id) {
  if (window.USE_LOCAL_STORAGE || !db) {
    const entries = getLocalEntries();
    return entries.find(e => e.id === id) || null;
  } else {
    // We can query by document path directly
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const snapshot = await getDocs(query(collection(db, COLLECTION_NAME))); // simple fallback scan or direct doc fetch
      // For simplicity in a dynamic static script, let's grab all and filter, or fetch direct doc:
      // Note: modular SDK doc fetch is standard:
      const { getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      console.error("Firestore getEntryById error:", error);
      throw error;
    }
  }
}

// 5. Query entries for a specific day ("YYYY.MM.DD")
export async function getEntriesForDate(userId, date) {
  if (window.USE_LOCAL_STORAGE || !db) {
    const entries = getLocalEntries();
    return entries
      .filter(e => e.userId === userId && e.date === date)
      .sort((a, b) => {
        // Chronological order by time segment and creation
        const segments = { "rīts": 1, "diena": 2, "vakars": 3 };
        const valA = segments[a.timeOfDay] || 2;
        const valB = segments[b.timeOfDay] || 2;
        if (valA !== valB) return valA - valB;
        return new Date(a.createdAt) - new Date(b.createdAt);
      });
  } else {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where("userId", "==", userId),
        where("date", "==", date)
      );
      const querySnapshot = await getDocs(q);
      const results = [];
      querySnapshot.forEach((doc) => {
        results.push({ id: doc.id, ...doc.data() });
      });
      // Sort in memory to avoid index requirements in Firestore console for new users
      const segments = { "rīts": 1, "diena": 2, "vakars": 3 };
      return results.sort((a, b) => {
        const valA = segments[a.timeOfDay] || 2;
        const valB = segments[b.timeOfDay] || 2;
        if (valA !== valB) return valA - valB;
        return new Date(a.createdAt) - new Date(b.createdAt);
      });
    } catch (error) {
      console.error("Firestore getEntriesForDate error:", error);
      throw error;
    }
  }
}

// 6. Query all entries for a specific month ("YYYY.MM")
export async function getEntriesForMonth(userId, year, month) {
  const formattedMonth = String(month).padStart(2, '0');
  const datePrefix = `${year}.${formattedMonth}`; // e.g. "2026.05"

  if (window.USE_LOCAL_STORAGE || !db) {
    const entries = getLocalEntries();
    return entries.filter(e => e.userId === userId && e.date.startsWith(datePrefix));
  } else {
    try {
      // In Firestore, match strings that start with "YYYY.MM"
      // Using >= YYYY.MM.00 and <= YYYY.MM.99
      const startString = `${datePrefix}.00`;
      const endString = `${datePrefix}.99`;
      const q = query(
        collection(db, COLLECTION_NAME),
        where("userId", "==", userId),
        where("date", ">=", startString),
        where("date", "<=", endString)
      );
      const querySnapshot = await getDocs(q);
      const results = [];
      querySnapshot.forEach((doc) => {
        results.push({ id: doc.id, ...doc.data() });
      });
      return results;
    } catch (error) {
      console.error("Firestore getEntriesForMonth error:", error);
      throw error;
    }
  }
}

// 7. Get all entries for search & archive dashboards
export async function getAllEntries(userId) {
  if (window.USE_LOCAL_STORAGE || !db) {
    const entries = getLocalEntries();
    return entries
      .filter(e => e.userId === userId)
      .sort((a, b) => b.dateSort - a.dateSort || new Date(b.createdAt) - new Date(a.createdAt));
  } else {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where("userId", "==", userId)
      );
      const querySnapshot = await getDocs(q);
      const results = [];
      querySnapshot.forEach((doc) => {
        results.push({ id: doc.id, ...doc.data() });
      });
      // Sort in-memory to prevent requiring compound indexes in Firestore
      return results.sort((a, b) => b.dateSort - a.dateSort || new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
      console.error("Firestore getAllEntries error:", error);
      throw error;
    }
  }
}
