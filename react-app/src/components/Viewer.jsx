import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EXRLoader } from "three/examples/jsm/loaders/EXRLoader.js";

export default function Viewer({ modelId }) {
  const mountRef = useRef(null);

  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const currentModelRef = useRef(null);

  const [status, setStatus] = useState("");

  // 🔧 INIT
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.001, 1000);
    //camera.position.set(0, 1.5, 3);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 2.0;

    container.appendChild(renderer.domElement);

    // 🌍 HDRI (ILUMINACIÓN PRO) 
    
    new EXRLoader().load("/hdr/wooden_studio_01_4k.exr", (texture) => { 
      const pmrem = new THREE.PMREMGenerator(renderer); 
      const envMap = pmrem.fromEquirectangular(texture).texture; 

      scene.environment = envMap; // 🔥 ilumina el modelo 
      
      scene.background = envMap;
      
            
      // fondo oscuro pro 
      texture.dispose(); 
      pmrem.dispose(); 
    });

    // 🎮 CONTROLES PRO
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 0.01;
    controls.maxDistance = 10;
    controls.maxPolarAngle = Math.PI / 2;
    controls.target.set(0, 1, 0);
    controls.update()

    // 💡 LUCES BALANCEADAS
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 10, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // 👇 luz frontal suave (clave para cara)
    const frontLight = new THREE.PointLight(0xffffff, 1.2);
    frontLight.position.set(0, 1.5, 2);
    scene.add(frontLight);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    controlsRef.current = controls;

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => renderer.dispose();
  }, []);

  // 🔥 LOAD MODEL
  useEffect(() => {
    if (!modelId) return;

    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;

    const loader = new GLTFLoader();

    const removeOld = () => {
      if (currentModelRef.current) {
        scene.remove(currentModelRef.current);
        currentModelRef.current = null;
      }
    };

    const load = async () => {
      try {
        setStatus("Cargando modelo...");

        const res = await fetch(`http://localhost:8000/model/${modelId}`);
        const data = await res.json();

        loader.load(data.url, (gltf) => {
          removeOld();

          const model = gltf.scene;

         
          // 🎨 MATERIALES
          model.traverse((child) => {
            if (child.isMesh) {
              child.geometry.computeVertexNormals();
              
              const name = child.name.toLowerCase(); 
              // ------------------------- 
              //  👁️ OJOS (BRILLO PRO) 
              // ------------------------- 
              if (name.includes("eye")) { 
                child.material.roughness = 0.02;
                child.material.metalness = 0; 
                child.material.envMapIntensity = 4; 
                child.material.clearcoat = 1; 
                child.material.clearcoatRoughness = 0; 
                return; 
              } 
              // ------------------------- 
              // 💧 LAGRIMAL (WET LOOK REAL) 
              // ------------------------- 
              if (name.includes("lagrimal")) { 
                  const mat = child.material;

                  mat.color.setRGB(1.0, 0.6, 0.65); // 💄 rosado suave

                  mat.roughness = 0.08;
                  mat.metalness = 0;

                  // 💧 efecto húmedo SIN perder color
                  mat.transmission = 0.25;   // 🔥 BAJAR (antes 0.6)
                  mat.ior = 1.33;

                  mat.envMapIntensity = 1.5;

                  // ✨ brillo tipo lágrima
                  mat.clearcoat = 1;
                  mat.clearcoatRoughness = 0.03;

                  return;
                
                } 
                // ------------------------- 
                // 🧴 PIEL (NO ROMPER) 
                // ------------------------- 
              if (name.includes("body") || name.includes("skin")) { 
                child.material.envMapIntensity = 1.2; 
                return; 
              } 
              // ------------------------- 
              // ⚙️ DEFAULT SUAVE 
              // ------------------------- 
              
              if (child.material) { 
                child.material.roughness = 0.5; 
                child.material.metalness = 0; 
                child.material.envMapIntensity = 1; 
              }
            

              child.castShadow = true; 
              child.receiveShadow = true;




            }
          });

          // 📦 CENTRAR + ESCALAR (ANTES de agregar a escena) 
          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3()); 
          const size = box.getSize(new THREE.Vector3());

          model.position.sub(center);

          const scale = 2 / Math.max(size.x, size.y, size.z); 
          model.scale.setScalar(scale);
          
          
          const box2 = new THREE.Box3().setFromObject(model); 
          model.position.y -= box2.min.y; 
          
          model.rotation.y = Math.PI;





          scene.add(model);
          currentModelRef.current = model;

          

          // 📷 CÁMARA PERFECTA
          const sphere = new THREE.Sphere(); 
          new THREE.Box3().setFromObject(model).getBoundingSphere(sphere); 

          const r = sphere.radius;

          camera.position.set(0, r * 1.5, r * 2.5); 
          camera.lookAt(0, r * 1.5, 0); 
          
          controls.target.set(0, r * 1.5, 0); 
          controls.minDistance = r * 0.05; 
          controls.maxDistance = r * 4;
          
          controls.update();

          setStatus("Modelo listo ✅");
        });

      } catch {
        setStatus("Error ❌");
      }
    };

    load();
  }, [modelId]);

  // 📱 RESIZE REAL DEL DIV
  useEffect(() => {
    const resize = () => {
      const container = mountRef.current;
      const renderer = rendererRef.current;
      const camera = cameraRef.current;

      if (!container || !renderer || !camera) return;

      const width = container.clientWidth;
      const height = container.clientHeight;

      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        width: "100%",
        height: "100vh", // 🔥 controla altura acá
        position: "relative",
      }}
    >
      <p style={{ position: "absolute", top: 10, left: 10 }}>
        {status}
      </p>
    </div>
  );
}