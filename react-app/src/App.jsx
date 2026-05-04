import UI from "./components/UI";
import Viewer from "./components/Viewer";
import { useState } from "react";
import EyeColorSelector from "./components/EyeColorSelector";



export default function App() {
  const [modelId, setModelId] = useState(null);
  const [eyeColor, setEyeColor] = useState([0.2, 0.5, 1]);


  const generateCharacter = async () => {
    await fetch("http://localhost:8000/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ID_Eye_Color: eyeColor
      })
    });
  const data = await res.json();

  console.log("ID generado:", data.id);

  setModelId(data.id); // actualizara con el nuevo modelo 

  };




  return (
    <div>
      <EyeColorSelector onChange={setEyeColor} />

      <button onClick={generateCharacter}>
        Generar personaje
      </button>

    <div style={{ display: "flex" }}>
      <UI onGenerated={setModelId} />
      <Viewer modelId={modelId} />
    </div>
    </div>
  );
}