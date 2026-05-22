import { useState, useEffect } from "react";
import { db } from "../firebase/config";
import { auth } from "../firebase/config";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

function EntryList() {
  const [ieraksti, setIeraksti] = useState([]);
  const [ielades, setIelades] = useState(true);

  useEffect(() => {
    const ieladt = async () => {
      const userId = auth.currentUser.uid;
      const q = query(
        collection(db, "users", userId, "entries"),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const dati = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setIeraksti(dati);
      setIelades(false);
    };
    ieladt();
  }, []);

  if (ielades) return <p>Ielādē...</p>;

  if (ieraksti.length === 0) return <p>Nav ierakstu.</p>;

  return (
    <div style={{ maxWidth: "900px", margin: "20px auto", padding: "20px" }}>
      <h2>Mani ieraksti</h2>

      <table style={{
        width: "100%",
        borderCollapse: "collapse",
        border: "1px solid #ddd"
      }}>
        <thead>
          <tr style={{ background: "#333", color: "white" }}>
            <th style={{ border: "1px solid #ddd", padding: "12px", textAlign: "left" }}>Datums</th>
            <th style={{ border: "1px solid #ddd", padding: "12px", textAlign: "left" }}>Apraksts</th>
            <th style={{ border: "1px solid #ddd", padding: "12px", textAlign: "left" }}>Vieta</th>
            <th style={{ border: "1px solid #ddd", padding: "12px", textAlign: "center" }}>Emocija</th>
            <th style={{ border: "1px solid #ddd", padding: "12px", textAlign: "left" }}>Tagi</th>
          </tr>
        </thead>
        <tbody>
          {ieraksti.map((ieraksts) => (
            <tr key={ieraksts.id} style={{ borderBottom: "1px solid #ddd" }}>
              <td style={{ border: "1px solid #ddd", padding: "12px", whiteSpace: "nowrap" }}>
                <strong>{ieraksts.date}</strong><br />
                <small style={{ color: "gray" }}>{ieraksts.timeOfDay}</small>
              </td>
              <td style={{ border: "1px solid #ddd", padding: "12px" }}>
                {ieraksts.description}
              </td>
              <td style={{ border: "1px solid #ddd", padding: "12px" }}>
                {ieraksts.location || "-"}
              </td>
              <td style={{ border: "1px solid #ddd", padding: "12px", textAlign: "center", fontSize: "18px" }}>
                {ieraksts.emotion}
              </td>
              <td style={{ border: "1px solid #ddd", padding: "12px" }}>
                {ieraksts.tags.length > 0 
                  ? ieraksts.tags.join(", ") 
                  : "-"
                }
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EntryList;