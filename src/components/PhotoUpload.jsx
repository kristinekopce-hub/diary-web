import { useState } from "react";
import { storage } from "../firebase/config";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { auth } from "../firebase/config";

function PhotoUpload({ entryId, onPhotosChange }) {
  const [bildes, setBildes] = useState([]);
  const [uploadesanas, setUploadesanas] = useState(false);

  // Drag & drop
  const handleDrop = (e) => {
    e.preventDefault();
    const faili = Array.from(e.dataTransfer.files);
    apstradatFailus(faili);
  };

  const handleFileSelect = (e) => {
    const faili = Array.from(e.target.files);
    apstradatFailus(faili);
  };

  const apstradatFailus = async (faili) => {
    setUploadesanas(true);
    const userId = auth.currentUser.uid;

    for (const fails of faili) {
      // Pārbauda vai tas ir attēls
      if (!fails.type.startsWith("image/")) {
        alert("Lūdzu augšupielādē tikai attēlus!");
        continue;
      }

      try {
        // Augšupielāde uz Firebase Storage
        const faila_nosaukums = `${Date.now()}_${fails.name}`;
        const storage_path = `users/${userId}/${entryId}/${faila_nosaukums}`;
        const fails_ref = ref(storage, storage_path);

        await uploadBytes(fails_ref, fails);
        const url = await getDownloadURL(fails_ref);

        // Pievieno bildes sarakstam
        setBildes([...bildes, { url, path: storage_path }]);
        onPhotosChange([...bildes, { url, path: storage_path }]);
      } catch (error) {
        console.error("Kļūda augšupielādējot:", error);
      }
    }
    setUploadesanas(false);
  };

  // Dzēš bildi
  const dzestBildi = async (path) => {
    try {
      const fails_ref = ref(storage, path);
      await deleteObject(fails_ref);
      const jaunas_bildes = bildes.filter((b) => b.path !== path);
      setBildes(jaunas_bildes);
      onPhotosChange(jaunas_bildes);
    } catch (error) {
      console.error("Kļūda dzēšot:", error);
    }
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <label>📸 Bildes:</label><br />

      {/* Drag & Drop zona */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        style={{
          border: "2px dashed #ccc",
          borderRadius: "8px",
          padding: "30px",
          textAlign: "center",
          cursor: "pointer",
          background: "#f9f9f9",
          marginBottom: "15px",
        }}
      >
        <p>Velc bildes šeit vai klikšķini lai augšupielādētu</p>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          style={{
            position: "absolute",
            opacity: 0,
            cursor: "pointer",
          }}
          id="file-input"
        />
        <label htmlFor="file-input" style={{ cursor: "pointer" }}>
          💾 Izvēlieties bildes
        </label>
      </div>

      {uploadesanas && <p style={{ color: "blue" }}>Augšupielādē...</p>}

      {/* Bilžu priekšskatījums */}
      {bildes.length > 0 && (
        <div style={{ marginTop: "15px" }}>
          <p><strong>Augšupielādētās bildes ({bildes.length}):</strong></p>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))",
            gap: "10px",
          }}>
            {bildes.map((bilde, index) => (
              <div key={index} style={{ position: "relative" }}>
                <img
                  src={bilde.url}
                  alt={`bilde-${index}`}
                  style={{
                    width: "100%",
                    height: "100px",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                />
                <button
                  onClick={() => dzestBildi(bilde.path)}
                  style={{
                    position: "absolute",
                    top: "5px",
                    right: "5px",
                    background: "red",
                    color: "white",
                    border: "none",
                    borderRadius: "50%",
                    width: "25px",
                    height: "25px",
                    cursor: "pointer",
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default PhotoUpload;