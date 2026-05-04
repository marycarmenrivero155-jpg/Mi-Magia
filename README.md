# 🎭 MiMagia — Real-Time 3D Character Generator

> Plataforma de generación de personajes 3D en tiempo real con calidad visual tipo AAA, combinando Blender, Three.js y procesamiento automatizado.

---

## 🚀 Descripción

**MiMagia** es un sistema completo para crear personajes 3D personalizados de forma automática.
Integra modelado procedural, materiales avanzados y visualización en tiempo real en web.

El objetivo es lograr un flujo **end-to-end**:

```
Parámetros → Blender → Generación → Export GLB → Visualización Web
```

---

## ✨ Features

* 👁️ **Sistema de ojos hiper realistas**

  * Iris procedural con textura dinámica
  * Pupila independiente
  * Cornea con efecto húmedo (clearcoat)

* 💄 **Labios automáticos**

  * Detectados por Vertex Groups
  * Material independiente tipo maquillaje

* 🧴 **Material de piel**

  * Shader optimizado para tiempo real
  * Ajuste de tonos dinámico

* 💧 **Lagrimal (wet look)**

  * Efecto húmedo estilo cine

* 🎛 **Shape Keys**

  * Expresiones faciales (Smile, Jaw, Eyes, etc.)
  * Sistema de presets

* 🌐 **Viewer Web (Three.js)**

  * HDRI lighting
  * Cámara automática
  * Controles interactivos

* ⚙️ **Pipeline automatizado**

  * Generación desde backend
  * Export GLB optimizado
  * Render en navegador

---

## 🏗️ Arquitectura

```
MiMagia/
│
├── blender/          # Scripts Python (generación)
├── backend/          # API (Node.js / Python)
├── react-app/        # Viewer (Three.js)
├── storage/          # Assets generados (IGNORADO)
├── libs/             # Módulos reutilizables
└── presets/          # Configuraciones de personaje
```

---

## 🧠 Tecnologías

* **Blender 4.x** → generación 3D
* **Python** → automatización y lógica
* **Three.js** → render en tiempo real
* **React** → interfaz web
* **GLTF / GLB** → formato de exportación

---

## ⚡ Instalación

### 1. Clonar repo

```bash
git clone https://github.com/TU_USUARIO/MiMagia.git
cd MiMagia
```

---

### 2. Backend

```bash
cd backend
npm install
npm run dev
```

---

### 3. Frontend

```bash
cd react-app
npm install
npm run dev
```

---

### 4. Blender

Ejecutar scripts desde:

```
blender/apply_params.py
```

---

## 🎮 Uso

1. Generar personaje desde backend
2. Blender procesa automáticamente
3. Exporta `.glb`
4. Viewer lo renderiza en tiempo real

---

## 🧪 Ejemplo de flujo

```bash
POST /generate
→ procesa parámetros
→ genera personaje
→ exporta modelo
→ disponible en /model/:id
```

---

## 📸 Visual

* Render en tiempo real con iluminación HDR
* Materiales físicos (PBR)
* Cámara automática adaptativa

---

## 🔥 Roadmap

* [ ] Pestañas AAA (geometry hair)
* [ ] Sistema de cabello procedural
* [ ] Animaciones faciales (lip sync)
* [ ] Export a motores (Unity / Unreal)
* [ ] Sistema de ropa dinámica

---

## 🧠 Filosofía

MiMagia busca acercar herramientas de creación de personajes
tipo estudio AAA a un entorno accesible y automatizado.

---

## 🤝 Contribución

Pull requests y mejoras son bienvenidas.

---

## 📄 Licencia

MIT

---

## 👩‍💻 Autor

Proyecto desarrollado por **María del Carmen Rivero**

---

## ⭐ Nota

Este proyecto está en constante evolución hacia un pipeline profesional de generación de personajes 3D en tiempo real.

---
