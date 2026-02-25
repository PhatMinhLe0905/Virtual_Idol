// src/components/LiveModels/FacialExpression/useMorphController.ts
import { useEffect, useRef, useCallback } from "react";
import * as THREE from "three";
import { FaceData } from "./types";

export const useMorphController = (model: THREE.Group) => {
  const morphMeshes = useRef<THREE.Mesh[]>([]);

  /** Thu thập tất cả mesh có morph target */
  useEffect(() => {
    const meshes: THREE.Mesh[] = [];

    model.traverse(obj => {
      if (
        obj instanceof THREE.Mesh &&
        obj.morphTargetDictionary &&
        obj.morphTargetInfluences
      ) {
        meshes.push(obj);
      }
    });

    morphMeshes.current = meshes;
  }, [model]);

  /** Đặt giá trị morph target */
  const setMorphValue = useCallback((key: string, value: number) => {
    morphMeshes.current.forEach(mesh => {
      const dict = mesh.morphTargetDictionary!;
      const influences = mesh.morphTargetInfluences!;

      if (dict[key] !== undefined) {
        influences[dict[key]] = THREE.MathUtils.clamp(value, 0, 1);
      }
    });
  }, []);

  /** Reset toàn bộ morph về 0 */
  const resetAllMorphs = useCallback(() => {
    morphMeshes.current.forEach(mesh => {
      const influences = mesh.morphTargetInfluences!;
      for (let i = 0; i < influences.length; i++) {
        influences[i] = 0;
      }
    });
  }, []);

  /** Apply biểu cảm */
  const applyExpression = useCallback(
    (face: FaceData, intensity = 1) => {
      if (!face) return;

      const applyGroup = (group?: Record<string, number>) => {
        if (!group) return;
        Object.entries(group).forEach(([key, v]) =>
          setMorphValue(key, v * intensity)
        );
      };

      applyGroup(face.eye);
      applyGroup(face.brow);
      applyGroup(face.mouth);
    },
    [setMorphValue]
  );

  return { setMorphValue, applyExpression, resetAllMorphs };
};
