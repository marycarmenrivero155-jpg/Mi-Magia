import random
import cv2
import mediapipe as mp
import numpy as np
from PIL import Image

mp_face = mp.solutions.face_mesh


# 🔥 FALLBACK (si no detecta cara)
def generate_basic_from_image(image_path):
    
    img = Image.open(image_path).convert("RGB")
    img = img.resize((128, 128))

    arr = np.array(img)

    brightness = arr.mean() / 255
    r, g, b = arr[:, :, 0].mean(), arr[:, :, 1].mean(), arr[:, :, 2].mean()

    params = {
        "ID_Eye_Size": min(max(0.5 + brightness * 0.5, 0), 1),
        "ID_Jaw_Width": min(max(0.3 + (r / 255) * 0.5, 0), 1),
        "ID_Cheek_Fullness": min(max(0.3 + (g / 255) * 0.5, 0), 1),
        "Eye_Color":[0.2, 0.5 ,1],
        "EX_Smile": min(max(0.2 + (b / 255) * 0.5, 0), 1),
    }

    # pequeña variación
    for k in params:
        params[k] += random.uniform(-0.05, 0.05)
        params[k] = max(0, min(1, params[k]))

    return params



# 🚀 PRO: análisis facial real
def generate_character_from_image(image_path):
    print("⚡ entrando a generator")
    img = cv2.imread(image_path)

    if img is None:
        raise Exception("No se pudo leer la imagen")

    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    with mp_face.FaceMesh(static_image_mode=True) as face_mesh:
        results = face_mesh.process(img_rgb)

        # ⚠️ fallback si no detecta cara
        if not results.multi_face_landmarks:
            print("⚠ No se detectó cara, usando fallback")
            return generate_basic_from_image(image_path)

        face = results.multi_face_landmarks[0]

        h, w, _ = img.shape

        def get_point(i):
            p = face.landmark[i]
            return np.array([p.x * w, p.y * h])

        # 👁️ tamaño de ojos
        left_eye = np.linalg.norm(get_point(33) - get_point(133))
        right_eye = np.linalg.norm(get_point(362) - get_point(263))
        eye_size = (left_eye + right_eye) / 2

        # 😀 ancho de boca (sonrisa)
        mouth_left = get_point(61)
        mouth_right = get_point(291)
        mouth_width = np.linalg.norm(mouth_left - mouth_right)

        # 💀 mandíbula
        jaw_left = get_point(234)
        jaw_right = get_point(454)
        jaw_width = np.linalg.norm(jaw_left - jaw_right)

        # 📏 normalización (ajustable según tu modelo)
        eye_norm = min(eye_size / 100, 1)
        mouth_norm = min(mouth_width / 150, 1)
        jaw_norm = min(jaw_width / 200, 1)

        params = {
            "ID_Eye_Size": eye_norm,
            "ID_Jaw_Width": jaw_norm,
            "EX_Smile": mouth_norm,
        }

        # 🔥 suavizado + variación ligera (para que no sea rígido)
        for k in params:
            params[k] += random.uniform(-0.03, 0.03)
            params[k] = max(0, min(1, params[k]))

        return params