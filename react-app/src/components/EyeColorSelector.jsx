import { useState } from "react";

export default function EyeColorSelector({ onChange }) {
  const colors = [
    { name: "Azul", value: [0.2, 0.5, 1] },
    { name: "Verde", value: [0.1, 0.8, 0.2] },
    { name: "Marrón", value: [0.4, 0.2, 0.1] },
    { name: "Negro", value: [0.05, 0.05, 0.05] },
    { name: "Rojo", value: [1, 0.2, 0.2] },
  ];

  return (
    <div>
      <h3>Color de ojos</h3>

      {colors.map((c, i) => (
        <button
          key={i}
          onClick={() => onChange(c.value)}
          style={{
            margin: 5,
            padding: 10,
            backgroundColor: `rgb(${c.value[0]*255}, ${c.value[1]*255}, ${c.value[2]*255})`,
            border: "none",
            cursor: "pointer"
          }}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}