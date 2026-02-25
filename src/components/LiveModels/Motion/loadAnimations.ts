// src/components/LiveModels/Motion/loadAnimation.ts
import { useFBX } from "@react-three/drei";
import * as THREE from "three";

const useLoadFBXAnimation = (url: string) => {
  const fbx = useFBX(url);

  // Clone để tránh mutate animation gốc (Three.js shared ref)
  const clip = fbx?.animations?.[0]?.clone() || null;

  return clip as THREE.AnimationClip | null;
};

export default useLoadFBXAnimation;
