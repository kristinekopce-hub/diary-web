import { useState, useEffect } from "react";
import { db } from "../firebase/config";
import { auth } from "../firebase/config";
import { collection, getDocs, orderBy, query, doc, deleteDoc, updateDoc } from "firebase/firestore";

function EntryList() {
  const [ieraksti, setIeraksti] = useState([]);
  const [ielades, setIelades] = useState(true);
  const [redigejams, setRedigejams] = useState(null);
  const [formaDati, setFormaDati] = useState({});

  // Ielādē ierakstus
  useEffect(() => {
    ieladt();
  }, []);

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

  // Dzēš ierakstu
  const dzest = async (id) => {
    if (!window.confirm("Vai tiešām dzēst?")) return;
    
    const userId = auth.currentUser.uid;
    await deleteDoc(doc(db, "users", userId, "entries", id));
    setIeraksti(ieraksti.filter((i) => i.id !== id));
  };

  // Sāk rediģēšanu
  const saktRedigejumu = (ieraksts) => {
    setRedigejams(ieraksts.id);
    setFormaDati({ ...ieraksts });
  };

  // Saglabā izmaiņas
  const saglabatIzmaiņas = async () => {
    const userId = auth.currentUser.uid;
    await updateDoc(
      doc(db, "users", userId, "entries", redigejams),
      {
        description: formaDati.description,
        location: formaDati.location,
        weather: formaDati.weather,
        emotion: formaDati.emotion,
        tags: formaDati.tags || [],
      }
    );
    setRedigejams(null);
    ieladt();
  };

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
            <th style={{ border: "1px solid #ddd", padding: "12px", textAlign: "center" }}>Darbības</th>
          </tr>
        </thead>
        <tbody>
          {ieraksti.map((ieraksts) => (
            <tr key={ieraksts.id} style={{ borderBottom: "1px solid #ddd" }}>
              {redigejams === ieraksts.id ? (
                // REDIĢĒŠANAS REŽĪMS
                <>
                  <td style={{ border: "1px solid #ddd", padding: "12px" }}>
                    <small>{ieraksts.date}</small>
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "12px" }}>
                    <textarea
                      value={formaDati.description}
                      onChange={(e) => setFormaDati({ ...formaDati, description: e.target.value })}
                      style={{ width: "100%", padding: "5px", height: "60px" }}
                    />
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "12px" }}>
                    <input
                      type="text"
                      value={formaDati.location}
                      onChange={(e) => setFormaDati({ ...formaDati, location: e.target.value })}
                      style={{ width: "100%", padding: "5px" }}
                    />
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "12px", textAlign: "center" }}>
                    {formaDati.emotion}
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "12px" }}>
                    <small>{formaDati.tags?.join(", ") || "-"}</small>
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "12px", textAlign: "center" }}>
                    <button 
                      onClick={saglabatIzmaiņas}
                      style={{ padding: "5px 10px", marginRight: "5px", background: "green", color: "white", cursor: "pointer", border: "none", borderRadius: "4px" }}>
                      ✓ Saglabāt
                    </button>
                    <button 
                      onClick={() => setRedigejams(null)}
                      style={{ padding: "5px 10px", background: "gray", color: "white", cursor: "pointer", border: "none", borderRadius: "4px" }}>
                      ✕ Atcelt
                    </button>
                  </td>
                </>
              ) : (
                // PARĀDĪŠANAS REŽĪMS
                <>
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
                    {ieraksts.tags?.length > 0 
                      ? ieraksts.tags.join(", ") 
                      : "-"
                    }
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "12px", textAlign: "center" }}>
                    <button 
                      onClick={() => saktRedigejumu(ieraksts)}
                      style={{ padding: "5px 10px", marginRight: "5px", background: "blue", color: "white", cursor: "pointer", border: "none", borderRadius: "4px" }}>
                      ✏️ Rediģēt
                    </button>
                    <button 
                      onClick={() => dzest(ieraksts.id)}
                      style={{ padding: "5px 10px", background: "red", color: "white", cursor: "pointer", border: "none", borderRadius: "4px" }}>
                      🗑 Dzēst
                    </button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EntryList;