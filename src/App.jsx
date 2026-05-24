import { useState, useEffect } from "react";
import { auth } from "./firebase/config";
import { googleLogin, logout } from "./firebase/auth";
import { onAuthStateChanged } from "firebase/auth";
import EntryForm from "./components/EntryForm";
import EntryList from "./components/EntryList";
import ArchiveView from "./components/ArchiveView";
import PhotoGallery from "./components/PhotoGallery";

function App() {
  const [lietotajs, setLietotajs] = useState(null);
  const [lapA, setLapA] = useState("jauns");

  useEffect(() => {
    const atcels = onAuthStateChanged(auth, (lietotajs) => {
      setLietotajs(lietotajs);
    });
    return atcels;
  }, []);

  if (!lietotajs) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px" }}>
        <h1>Mana Dienagrāmata</h1>
        <button onClick={googleLogin}>
          Ielogoties ar Google
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ 
        background: "#333", 
        color: "white", 
        padding: "15px", 
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <h1 style={{ margin: 0 }}>📓 Mana Dienagrāmata</h1>
        <div>
          <span style={{ marginRight: "20px" }}>Sveika, {lietotajs.displayName}!</span>
          <button onClick={logout}>Izlogoties</button>
        </div>
      </div>

      <div style={{ 
        background: "#f0f0f0", 
        padding: "10px", 
        textAlign: "center",
        borderBottom: "1px solid #ddd"
      }}>
        <button 
          onClick={() => setLapA("jauns")}
          style={{
            padding: "10px 20px",
            marginRight: "10px",
            background: lapA === "jauns" ? "#333" : "white",
            color: lapA === "jauns" ? "white" : "black",
            border: "1px solid #ddd",
            cursor: "pointer",
            borderRadius: "4px"
          }}>
          ➕ Jauns ieraksts
        </button>
        <button 
          onClick={() => setLapA("saraksts")}
          style={{
            padding: "10px 20px",
            marginRight: "10px",
            background: lapA === "saraksts" ? "#333" : "white",
            color: lapA === "saraksts" ? "white" : "black",
            border: "1px solid #ddd",
            cursor: "pointer",
            borderRadius: "4px"
          }}>
          📝 Mani ieraksti
        </button>
        <button 
          onClick={() => setLapA("bildes")}
          style={{
            padding: "10px 20px",
            marginRight: "10px",
            background: lapA === "bildes" ? "#333" : "white",
            color: lapA === "bildes" ? "white" : "black",
            border: "1px solid #ddd",
            cursor: "pointer",
            borderRadius: "4px"
          }}>
          📸 Bildes
        </button>
        <button 
          onClick={() => setLapA("arhivs")}
          style={{
            padding: "10px 20px",
            background: lapA === "arhivs" ? "#333" : "white",
            color: lapA === "arhivs" ? "white" : "black",
            border: "1px solid #ddd",
            cursor: "pointer",
            borderRadius: "4px"
          }}>
          📁 Arhīvs
        </button>
      </div>

      <div>
        {lapA === "jauns" && <EntryForm />}
        {lapA === "saraksts" && <EntryList />}
        {lapA === "bildes" && <PhotoGallery />}
        {lapA === "arhivs" && <ArchiveView />}
      </div>
    </div>
  );
}

export default App;