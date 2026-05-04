from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

import uuid
import json
import os
import subprocess

from backend.generator import generate_character_from_image
from backend.rules import apply_rules

app = FastAPI()

# 🔐 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# 📁 PATHS SEGUROS
# -----------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

STORAGE = os.path.abspath(os.path.join(BASE_DIR, "storage"))
BLENDER_FILE = os.path.abspath(os.path.join(BASE_DIR, "blender", "character1.blend"))
BLENDER_SCRIPT = os.path.abspath(os.path.join(BASE_DIR, "blender", "apply_params.py"))

BLENDER_PATH = r"C:\Program Files\Blender Foundation\Blender 4.2\blender.exe"

# 🔥 crear carpeta storage si no existe
os.makedirs(STORAGE, exist_ok=True)

print("📁 BASE_DIR:", BASE_DIR)
print("📁 STORAGE:", STORAGE)

# 🔥 SERVIR ARCHIVOS
app.mount("/storage", StaticFiles(directory=STORAGE), name="storage")

# -----------------------------
# 🧠 ESTADO DE JOBS
# -----------------------------
jobs = {}

# -----------------------------
# 🚀 GENERAR PERSONAJE
# -----------------------------
@app.post("/generate")
async def generate(file: UploadFile = File(...)):
    char_id = str(uuid.uuid4())

    image_path = os.path.join(STORAGE, f"{char_id}.png")
    json_path = os.path.join(STORAGE, f"{char_id}.json")

    try:
        print("⚡ Generando personaje:", char_id)
        
        
        # validar tipo de archivo
        if not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="El archivo debe ser una imagen")


        # guardar imagen
        with open(image_path, "wb") as f:
            f.write(await file.read())

        jobs[char_id] = "processing"

        # 🧠 generar parámetros
        params = generate_character_from_image(image_path)

        # 🔧 aplicar reglas
        params = apply_rules(params)

        # guardar json
        with open(json_path, "w") as f:
            json.dump(params, f)

        # 🚀 lanzar Blender (SIN tocar STORAGE acá 🔥)
        subprocess.Popen([
            BLENDER_PATH,
            "-b",
            BLENDER_FILE,
            "-P",
            BLENDER_SCRIPT,
            "--",
            json_path,
            char_id,
            STORAGE
        ])

        return {"id": char_id, "status": "processing"}

    except Exception as e:
        print("❌ ERROR:", e)
        jobs[char_id] = "error"
        raise HTTPException(status_code=500, detail=str(e))

# -----------------------------
# 📊 STATUS
# -----------------------------
@app.get("/status/{char_id}")
def status(char_id: str):
    return {
        "id": char_id,
        "status": jobs.get(char_id, "unknown")
    }

# -----------------------------
# ✅ BLENDER TERMINÓ
# -----------------------------
@app.get("/status_done/{char_id}")
def done(char_id: str):
    print("✅ Blender terminó:", char_id)
    jobs[char_id] = "done"
    return {"ok": True}

# -----------------------------
# 🎯 OBTENER MODELO
# -----------------------------
@app.get("/model/{char_id}")
def get_model(char_id: str):
    file_path = os.path.join(STORAGE, f"{char_id}.glb")

    if not os.path.exists(file_path):
        return {"error": "Modelo no encontrado"}

    return {
        "url": f"http://127.0.0.1:8000/storage/{char_id}.glb"
    }