// DienaGrāmata — Storage Module (Firebase Storage + Local Base64 Compression Fallback)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

let storage = null;

if (isFirebaseConfigured) {
  try {
    const app = initializeApp(firebaseConfig);
    storage = getStorage(app);
  } catch (e) {
    console.error("Storage initialization failed. Using LocalStorage base64 compression fallback.", e);
    window.USE_LOCAL_STORAGE = true;
  }
}

// Client-Side Image Compression using Canvas
// Scales images to max 800px width/height and quality 0.7 to optimize storage space
export function compressImage(file, maxWidth = 800, maxHeight = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        // Resize calculation maintaining aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        // Export as compressed JPEG
        const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

// Helper to convert base64 dataURL to Blob for Firebase uploads
function dataURLtoBlob(dataurl) {
  const arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while(n--){
      u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], {type:mime});
}

// Main upload handler
// Accepts an array of File objects, compresses them, and uploads to Firebase or returns base64
export async function uploadPhotos(files, userId) {
  if (!files || files.length === 0) return [];

  const uploadPromises = Array.from(files).map(async (file) => {
    // 1. Always compress the photo locally first (high-end optimization)
    const compressedDataUrl = await compressImage(file);

    // 2. If in local storage demo mode, just return the compressed base64 data url
    if (window.USE_LOCAL_STORAGE || !storage) {
      return compressedDataUrl;
    }

    // 3. Otherwise, convert compressed base64 back to Blob and send to Firebase Storage
    try {
      const blob = dataURLtoBlob(compressedDataUrl);
      const filename = `${Date.now()}_${Math.random().toString(36).substr(2, 5)}.jpg`;
      const storageRef = ref(storage, `users/${userId}/${filename}`);
      
      const snapshot = await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
      const downloadUrl = await getDownloadURL(snapshot.ref);
      return downloadUrl;
    } catch (error) {
      console.error("Firebase Storage Upload Error, returning local compressed string as fallback:", error);
      return compressedDataUrl;
    }
  });

  return Promise.all(uploadPromises);
}
