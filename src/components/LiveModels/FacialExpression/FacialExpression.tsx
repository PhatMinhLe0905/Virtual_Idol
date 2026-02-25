// src/components/LiveModels/FacialExpression/FacialExpression.tsx
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useMorphController } from "./useMorphController";
import { FaceData } from "./types";

interface FacialExpressionProps {
  model: THREE.Group;
  face: FaceData;
  intensity?: number;
}

const FacialExpression: React.FC<FacialExpressionProps> = ({
  model,
  face,
  intensity = 1
}) => {
  const { applyExpression, resetAllMorphs, setMorphValue } =
    useMorphController(model);

  const blinkIntervalRef = useRef<NodeJS.Timeout | null>(null);

  /** Áp biểu cảm mới */
  useEffect(() => {
    if (!model || !face) return;

    // Reset toàn bộ trước khi apply
    resetAllMorphs();

    // Áp biểu cảm
    applyExpression(face, intensity);
  }, [face, intensity, model, resetAllMorphs, applyExpression]);

  /** Blink tự nhiên */
  useEffect(() => {
    if (!model) return;

    const blink = () => {
      setMorphValue("Fcl_EYE_Close", 1);
      setTimeout(() => setMorphValue("Fcl_EYE_Close", 0), 150);
    };

    blinkIntervalRef.current = setInterval(
      blink,
      2500 + Math.random() * 1500
    );

    return () => {
      if (blinkIntervalRef.current) clearInterval(blinkIntervalRef.current);
    };
  }, [model, setMorphValue]);

  return null;
};

export default FacialExpression;
