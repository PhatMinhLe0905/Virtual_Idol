import * as THREE from "three";
import { useFBX } from "@react-three/drei";
import { useMemo, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";

/**
 * Hook chơi animation Mixamo và apply root motion
 * @param model GLB chứa skeleton
 * @param container Group bọc model để di chuyển trong scene
 */
export function useStandAction(model: THREE.Group | null, container: THREE.Group | null) {
  const fbx = useFBX("/models/animations/Angry.fbx"); // có thể thay đổi animation

  const mixer = useMemo(() => {
    if (!model) return null;
    const skeletonRoot = model.getObjectByName("J_Bip_C_Hips") || model;
    return new THREE.AnimationMixer(skeletonRoot);
  }, [model]);

  const prevHipPos = useRef(new THREE.Vector3());

  useEffect(() => {
    if (!mixer || !fbx?.animations?.length) return;
    const clip = fbx.animations[0];
    if (!clip) return;

    const action = mixer.clipAction(clip);
    action.reset();
    action.setEffectiveWeight(1);
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.play();

    console.log("✅ Animation started:", clip.name);

    return () => {
      action.stop();
      mixer.stopAllAction();
    };
  }, [mixer, fbx?.animations]);

  useFrame((_, delta) => {
    if (!mixer || !model || !container) return;

    mixer.update(delta);

    const hip = model.getObjectByName("J_Bip_C_Hips");
    if (hip) {
      // Lấy delta root motion giữa các frame
      const currentPos = new THREE.Vector3().copy(hip.position);
      const deltaPos = new THREE.Vector3().subVectors(currentPos, prevHipPos.current);

      // Di chuyển container theo delta x/z, giữ y để chân không lơ lửng
      container.position.x += deltaPos.x;
      container.position.z += deltaPos.z;

      // Khóa Hips tại chỗ (y position vẫn giữ để chân đứng đúng)
      hip.position.x = 0;
      hip.position.z = 0;

      prevHipPos.current.copy(currentPos);
    }
  });
}
