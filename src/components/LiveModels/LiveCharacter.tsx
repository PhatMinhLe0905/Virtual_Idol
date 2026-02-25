import React, { useRef, useState, useEffect, useMemo, useCallback } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import AnimationController from "./Motion/AnimationController";
import FacialExpression from "./FacialExpression/FacialExpression";
import { EmotionMapping, EmotionKey } from "./EmotionMapping";

interface LiveCharacterProps {
  url: string;
  emotion?: EmotionKey;
  onLoaded?: () => void;
  onModelReady?: (model: THREE.Group) => void;
}

const LiveCharacter: React.FC<LiveCharacterProps> = ({
  url,
  emotion,
  onLoaded,
  onModelReady,
}) => {
  const containerRef = useRef<THREE.Group | null>(null);
  const [model, setModel] = useState<THREE.Group | null>(null);

  // emotion nội bộ để chạy animation
  const [currentEmotion, setCurrentEmotion] = useState<EmotionKey>("neutral");

  // Lưu lại emotion trước đó từ parent
  const prevEmotionPropRef = useRef<EmotionKey>("neutral");

  const gltf = useLoader(GLTFLoader, url);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.clear();
    containerRef.current.add(gltf.scene);
    setModel(gltf.scene);
    onModelReady?.(gltf.scene);
    onLoaded?.();

    // Reset khi model đổi
    prevEmotionPropRef.current = "neutral";
    setCurrentEmotion("neutral");
  }, [gltf, onLoaded, onModelReady]);

  // Trigger emotion chỉ khi parent đổi giá trị
  useEffect(() => {
    if (!emotion || emotion === "neutral") {
      prevEmotionPropRef.current = "neutral";
      return;
    }

    // Nếu emotion từ parent không đổi → không trigger lại
    if (emotion === prevEmotionPropRef.current) return;

    // Nếu đang chạy emotion → chờ chạy xong
    if (currentEmotion !== "neutral") return;

    // Lần đầu nhận emotion mới → chạy animation
    prevEmotionPropRef.current = emotion;
    setCurrentEmotion(emotion);
  }, [emotion, currentEmotion]);

  // Khi animation kết thúc → quay về neutral
  const handleEmotionFinished = useCallback(() => {
    setCurrentEmotion("neutral");
  }, []);

  const emotionData = useMemo(() => {
    return EmotionMapping[currentEmotion] || EmotionMapping["neutral"];
  }, [currentEmotion]);

  if (!model) return <group ref={containerRef} />;

  return (
    <>
      <group ref={containerRef} />

      {emotionData.animationUrl && (
        <AnimationController
          model={model}
          animationUrl={emotionData.animationUrl}
          loop={false}
          onFinished={handleEmotionFinished}
        />
      )}

      <FacialExpression model={model} face={emotionData.face} />
    </>
  );
};

export default LiveCharacter;
