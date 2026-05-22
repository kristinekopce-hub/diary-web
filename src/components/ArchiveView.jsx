import { useState, useEffect } from "react";
import { db } from "../firebase/config";
import { auth } from "../firebase/config";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

function ArchiveView() {
  const [ieraksti, setIeraksti] = useState([]);
  const [ielades, setIelades] = useState(true);
  const [filtrs, setFiltrs] = useState("visi");
  const [meklesana, setMeklesana] = useState("");

  useEffect(() => {
    const ieladt = async () => {
      const userId = auth.currentUser.uid;
      const q = query(
        collection(db, "users", userId, "entries"),
        orderBy("date", "desc")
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

  // Filtrē pēc kategorijas (taga)
  const filtreti = ieraksti.filter((ieraksts) => {
    if (filtrs !== "visi" && !ieraksts.tags.includes(filtrs)) {
      return false;
    }
    if (
      meklesana &&
      !ieraksts.description.toLowerCase().includes(meklesana.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  // Grupē pēc mēnešiem
  const grupets = {};
  filtreti.forEach((ieraksts) => {
    const mensic = ieraksts.date.substring(0, 7); // "2026-05"
    if (!grupets[mensic]) {
      grupets[mensic] = [];
    }
    grupets[mensic].push(ieraksts);
  });

  const menesi = Object.keys(grupets).sort().reverse();

  if (ielades) return <p>Ielādē...</p>;

  const visiTagi = ["Darbs", "Sports", "Ceļojums", "Ģimene", "Ikdiena"];

  return (
    <div style={{ maxWidth: "700px", margin: "20px auto", padding: "20px" }}>
      <h2>Arhīvs</h2>

      {/* Meklēšana */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Meklēt aprakstā..."
          value={meklesana}
          onChange={(e) => setMeklesana(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
            border: "1px solid #ddd",
            borderRadius: "4px",
          }}
        />
      </div>

      {/* Filtri pēc tagiem */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ marginRight: "10px" }}>
          <input
            type="radio"
            value="visi"
            checked={filtrs === "visi"}
            onChange={() => setFiltrs("visi")}
          />
          Visi
        </label>
        {visiTagi.map((tags) => (
          <label key={tags} style={{ marginRight: "10px" }}>
            <input
              type="radio"
              value={tags}
              checked={filtrs === tags}
              onChange={() => setFiltrs(tags)}
            />
            {tags}
          </label>
        ))}
      </div>

      {/* Tabula pa mēnešiem */}
      {menesi.length === 0 ? (
        <p>Nav ierakstu.</p>
      ) : (
        menesi.map((mensic) => (
          <div key={mensic} style={{ marginBottom: "30px" }}>
            <h3 style={{ borderBottom: "2px solid #333", paddingBottom: "10px" }}>
              {mensic}
            </h3>

            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "20px"
            }}>
              <thead>
                <tr style={{ background: "#f0f0f0" }}>
                  <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left" }}>
                    Datums
                  </th>
                  <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left" }}>
                    Apraksts
                  </th>
                  <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left" }}>
                    Vieta
                  </th>
                  <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left" }}>
                    Emocija
                  </th>
                </tr>
              </thead>
              <tbody>
                {grupets[mensic].map((ieraksts) => (
                  <tr key={ieraksts.id} style={{ borderBottom: "1px solid #ddd" }}>
                    <td style={{ border: "1px solid #ddd", padding: "10px" }}>
                      {ieraksts.date}
                    </td>
                    <td style={{ border: "1px solid #ddd", padding: "10px" }}>
                      {ieraksts.description.substring(0, 50)}...
                    </td>
                    <td style={{ border: "1px solid #ddd", padding: "10px" }}>
                      {ieraksts.location || "-"}
                    </td>
                    <td style={{ border: "1px solid #ddd", padding: "10px" }}>
                      {ieraksts.emotion}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  );
}

export default ArchiveView;