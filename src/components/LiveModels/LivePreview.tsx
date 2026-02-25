import React, { Suspense, useRef, useState, useEffect, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import LiveCharacter from "./LiveCharacter";
import { EmotionKey } from "./EmotionMapping";

interface LivePreviewProps {
  modelUrl?: string;
  emotion?: EmotionKey;
}

const LivePreview: React.FC<LivePreviewProps> = ({ modelUrl, emotion = "neutral" }) => {
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [loadedModel, setLoadedModel] = useState<THREE.Group | null>(null);
  const [activeModelUrl, setActiveModelUrl] = useState(modelUrl || "/models/Female.glb");

  const isRightClick = useRef(false);
  const prevY = useRef<number | null>(null);

  useEffect(() => { if (modelUrl) setActiveModelUrl(modelUrl); }, [modelUrl]);

  const resetView = useCallback(() => {
    if (!cameraRef.current || !controlsRef.current || !loadedModel) return;
    const box = new THREE.Box3().setFromObject(loadedModel);
    const size = new THREE.Vector3().subVectors(box.max, box.min);
    const footY = box.min.y + (2 / 3) * size.y;
    const center = new THREE.Vector3((box.min.x + box.max.x) / 2, footY + size.y / 16, (box.min.z + box.max.z) / 2);
    const fov = cameraRef.current.fov * (Math.PI / 180);
    const maxDim = Math.max(size.x, size.y, size.z);
    const distance = (maxDim / (2 * Math.tan(fov / 2))) * 0.7;

    cameraRef.current.position.set(center.x, center.y + size.y / 5, center.z + distance);
    cameraRef.current.lookAt(center);
    controlsRef.current.target.copy(center);
    controlsRef.current.update();
  }, [loadedModel]);

  useEffect(() => { if (loadedModel) resetView(); }, [loadedModel, resetView]);

  useEffect(() => {
    const handleDown = (e: PointerEvent) => { if (e.button === 2) { isRightClick.current = true; prevY.current = e.clientY; } };
    const handleUp = () => { isRightClick.current = false; prevY.current = null; };
    const handleMove = (e: PointerEvent) => {
      if (!isRightClick.current || !cameraRef.current || !controlsRef.current || prevY.current === null) return;
      const delta = (e.clientY - prevY.current) * 0.01;
      cameraRef.current.position.y += delta;
      controlsRef.current.target.y += delta;
      controlsRef.current.update();
      prevY.current = e.clientY;
    };

    window.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointermove", handleMove);
    return () => {
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointermove", handleMove);
    };
  }, []);

  return (
    <div className="relative w-full h-full select-none">
      <Canvas
        shadows
        camera={{ fov: 35, position: [0, 1.5, 3], near: 0.1, far: 1000 }}
        gl={{ antialias: true, outputColorSpace: THREE.SRGBColorSpace, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5 }}
        onCreated={({ gl, camera }) => { cameraRef.current = camera as THREE.PerspectiveCamera; gl.setClearColor("#ffffff", 1); }}
      >
        <Suspense fallback={null}>
          <Environment files="/hdr/studio_small_09_2k.hdr" background={false} />
          <directionalLight intensity={2} position={[0, 5, 5]} castShadow />
          <ambientLight intensity={0.8} />
          <LiveCharacter
            url={activeModelUrl}
            emotion={emotion}           // chỉ truyền prop trực tiếp, LiveCharacter quản lý nội bộ
            onLoaded={resetView}
            onModelReady={setLoadedModel}
          />
        </Suspense>
        <OrbitControls ref={controlsRef} makeDefault enablePan={false} enableZoom enableDamping dampingFactor={0.15} minPolarAngle={Math.PI / 4} maxPolarAngle={(3 * Math.PI) / 4} />
      </Canvas>
      <button onClick={() => resetView()} className="absolute bottom-2 right-2 px-3 py-1 text-sm bg-white rounded shadow hover:bg-gray-100 text-gray-700 z-10">
        🔄 Reset
      </button>
    </div>
  );
};

export default LivePreview;
