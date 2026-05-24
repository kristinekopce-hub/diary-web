import { useState, useEffect } from "react";
import { db } from "../firebase/config";
import { auth } from "../firebase/config";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

function PhotoGallery() {
  const [bildes, setBildes] = useState([]);
  const [ielades, setIelades] = useState(true);
  const [izveletaBilde, setIzveletaBilde] = useState(null);

  useEffect(() => {
    ieladt();
  }, []);

  const ieladt = async () => {
    const userId = auth.currentUser.uid;
    const q = query(
      collection(db, "users", userId, "entries"),
      orderBy("date", "desc")
    );
    const snapshot = await getDocs(q);
    
    const visasBildes = [];
    snapshot.docs.forEach((doc) => {
      const ieraksts = doc.data();
      if (ieraksts.photos && ieraksts.photos.length > 0) {
        ieraksts.photos.forEach((foto) => {
          visasBildes.push({
            url: foto,
            date: ieraksts.date,
            description: ieraksts.description,
          });
        });
      }
    });
    
    setBildes(visasBildes);
    setIelades(false);
  };

  if (ielades) return <p>Ielādē...</p>;

  if (bildes.length === 0) return <p>Nav nevienas bildes.</p>;

  return (
    <div style={{ maxWidth: "900px", margin: "20px auto", padding: "20px" }}>
      <h2>📸 Bilžu albūms</h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
        gap: "15px",
        marginBottom: "30px"
      }}>
        {bildes.map((bilde, index) => (
          <div
            key={index}
            onClick={() => setIzveletaBilde(bilde)}
            style={{
              cursor: "pointer",
              borderRadius: "8px",
              overflow: "hidden",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              transition: "transform 0.2s",
              transform: "scale(1)"
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"}
            onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
          >
            <img
              src={bilde.url}
              alt={`bilde-${index}`}
              style={{
                width: "100%",
                height: "150px",
                objectFit: "cover"
              }}
            />
          </div>
        ))}
      </div>

      {izveletaBilde && (
        <div
          onClick={() => setIzveletaBilde(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "80vw",
              maxHeight: "80vh",
              background: "white",
              borderRadius: "8px",
              padding: "20px",
              position: "relative"
            }}
          >
            <button
              onClick={() => setIzveletaBilde(null)}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                background: "red",
                color: "white",
                border: "none",
                borderRadius: "50%",
                width: "30px",
                height: "30px",
                cursor: "pointer",
                fontSize: "18px"
              }}
            >
              ✕
            </button>
            <img
              src={izveletaBilde.url}
              alt="pilnekrāns"
              style={{
                maxWidth: "100%",
                maxHeight: "60vh",
                objectFit: "contain"
              }}
            />
            <div style={{ marginTop: "15px" }}>
              <p><strong>Datums:</strong> {izveletaBilde.date}</p>
              <p><strong>Apraksts:</strong> {izveletaBilde.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PhotoGallery;