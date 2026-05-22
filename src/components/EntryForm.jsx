import { useState } from "react";
import { db } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { auth } from "../firebase/config";

function EntryForm() {
  const [datums, setDatums] = useState("");
  const [laiksPosms, setLaiksPosms] = useState("diena");
  const [apraksts, setApraksts] = useState("");
  const [laiks, setLaiks] = useState("");
  const [vieta, setVieta] = useState("");
  const [emocija, setEmocija] = useState("😊");
  const [tagi, setTagi] = useState([]);
  const [saglabats, setSaglabats] = useState(false);

  const visiTagi = ["Darbs", "Sports", "Ceļojums", "Ģimene", "Ikdiena"];
  const emocijas = ["😊", "😢", "😡", "😴", "🤩", "😰", "🥳"];

  // Pievieno vai noņem tagu
  const mainTagu = (tags) => {
    if (tagi.includes(tags)) {
      setTagi(tagi.filter((t) => t !== tags));
    } else {
      setTagi([...tagi, tags]);
    }
  };

  // Saglabā ierakstu
  const saglabat = async () => {
    if (!apraksts || !datums) {
      alert("Lūdzu aizpildi datumu un aprakstu!");
      return;
    }

    const userId = auth.currentUser.uid;

    await addDoc(collection(db, "users", userId, "entries"), {
      date: datums,
      timeOfDay: laiksPosms,
      description: apraksts,
      weather: laiks,
      location: vieta,
      emotion: emocija,
      tags: tagi,
      photos: [],
      createdAt: serverTimestamp(),
    });

    setSaglabats(true);
    setApraksts("");
    setLaiks("");
    setVieta("");
    setTagi([]);
    setTimeout(() => setSaglabats(false), 3000);
  };

  return (
    <div style={{ maxWidth: "500px", margin: "20px auto", padding: "20px" }}>
      <h2>Jauns ieraksts</h2>

      {/* Datums */}
      <div style={{ marginBottom: "15px" }}>
        <label>Datums:</label><br />
        <input type="date" value={datums}
          onChange={(e) => setDatums(e.target.value)}
          style={{ width: "100%", padding: "8px" }} />
      </div>

      {/* Laika posms */}
      <div style={{ marginBottom: "15px" }}>
        <label>Laika posms:</label><br />
        {["rīts", "diena", "vakars"].map((l) => (
          <label key={l} style={{ marginRight: "15px" }}>
            <input type="radio" value={l}
              checked={laiksPosms === l}
              onChange={() => setLaiksPosms(l)} />
            {" "}{l.charAt(0).toUpperCase() + l.slice(1)}
          </label>
        ))}
      </div>

      {/* Apraksts */}
      <div style={{ marginBottom: "15px" }}>
        <label>Apraksts:</label><br />
        <textarea value={apraksts}
          onChange={(e) => setApraksts(e.target.value)}
          rows={4} style={{ width: "100%", padding: "8px" }} />
      </div>

      {/* Laika apstākļi */}
      <div style={{ marginBottom: "15px" }}>
        <label>Laika apstākļi:</label><br />
        <input type="text" value={laiks}
          onChange={(e) => setLaiks(e.target.value)}
          placeholder="Saulains, lietains..."
          style={{ width: "100%", padding: "8px" }} />
      </div>

      {/* Vieta */}
      <div style={{ marginBottom: "15px" }}>
        <label>Vieta:</label><br />
        <input type="text" value={vieta}
          onChange={(e) => setVieta(e.target.value)}
          placeholder="Rīga, mājas..."
          style={{ width: "100%", padding: "8px" }} />
      </div>

      {/* Emocija */}
      <div style={{ marginBottom: "15px" }}>
        <label>Emocija:</label><br />
        {emocijas.map((e) => (
          <span key={e}
            onClick={() => setEmocija(e)}
            style={{ fontSize: "24px", cursor: "pointer",
              opacity: emocija === e ? 1 : 0.4, marginRight: "8px" }}>
            {e}
          </span>
        ))}
      </div>

      {/* Tagi */}
      <div style={{ marginBottom: "15px" }}>
        <label>Tagi:</label><br />
        {visiTagi.map((t) => (
          <label key={t} style={{ marginRight: "15px" }}>
            <input type="checkbox"
              checked={tagi.includes(t)}
              onChange={() => mainTagu(t)} />
            {" "}{t}
          </label>
        ))}
      </div>

      {/* Poga */}
      <button onClick={saglabat}
        style={{ padding: "10px 20px", fontSize: "16px", cursor: "pointer" }}>
        Saglabāt ierakstu
      </button>

      {saglabats && <p style={{ color: "green" }}>✓ Ieraksts saglabāts!</p>}
    </div>
  );
}
export default EntryForm;