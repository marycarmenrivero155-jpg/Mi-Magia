import { useState } from "react";

export default function UI({ onGenerated }) {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file || loading) return;

    setLoading(true);
    setStatus("Subiendo imagen...");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:8000/generate", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!data.id) {
        throw new Error("No se recibió ID del backend");
      }

      setStatus("Procesando en Blender...");

      // 🔥 polling estado backend
      const interval = setInterval(async () => {
        try {
          const statusRes = await fetch(
            `http://localhost:8000/status/${data.id}`
          );
          const statusData = await statusRes.json();

          console.log("STATUS:", statusData.status);

          if (statusData.status === "done") {
            clearInterval(interval);
            setStatus("Listo ✅");
            setLoading(false);

            // 🔥 devolvemos el ID al padre
            onGenerated(data.id);
          }

          if (statusData.status === "error") {
            clearInterval(interval);
            setStatus("Error ❌");
            setLoading(false);
          }

        } catch (err) {
          console.error("Error polling:", err);
          clearInterval(interval);
          setStatus("Error ❌");
          setLoading(false);
        }

      }, 1500); // 🔥 un poco más rápido

    } catch (err) {
      console.error("Error subida:", err);
      setStatus("Error ❌");
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>🔥 MiMagia</h2>

      <input
        type="file"
        accept="image/*"
        onChange={handleFile}
        disabled={loading}
      />

      <p>{status}</p>
    </div>
  );
}