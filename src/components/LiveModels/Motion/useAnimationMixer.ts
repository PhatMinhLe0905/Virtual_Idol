// src/components/LiveModels/Motion/useAnimationMixer.ts
import { useEffect, useRef } from "react";
import { Group, AnimationClip, AnimationMixer, LoopRepeat, LoopOnce } from "three";
import { useFrame } from "@react-three/fiber";

interface UseAnimationMixerProps {
  model: Group;
  clip: AnimationClip | null;
  loop?: boolean;
  hipBoneName?: string;
  onFinished?: () => void;
}

// 🔧 Lọc các track không hợp lệ
function filterInvalidTracks(clip: AnimationClip, model: Group) {
  const validTracks = clip.tracks.filter(track => {
    const nodeName = track.name.split(".")[0];
    return !!model.getObjectByName(nodeName);
  });
  clip.tracks = validTracks;
  return clip;
}

const useAnimationMixer = ({
  model,
  clip,
  loop = true,
  hipBoneName = "J_Bip_C_Hips",
  onFinished,
}: UseAnimationMixerProps) => {
  const mixerRef = useRef<AnimationMixer | null>(null);

  useEffect(() => {
    if (!model || !clip) return;

    const safeClip = filterInvalidTracks(clip.clone(), model);
    const hipBone = model.getObjectByName(hipBoneName) as Group | null;
    const mixer = new AnimationMixer(hipBone || model);
    mixerRef.current = mixer;

    const action = mixer.clipAction(safeClip);
    action.reset();
    action.setEffectiveWeight(1);
    action.setLoop(loop ? LoopRepeat : LoopOnce, loop ? Infinity : 1);
    action.clampWhenFinished = true;
    action.play();

    if (!loop && onFinished) {
      const handleFinish = () => onFinished();
      mixer.addEventListener("finished", handleFinish);
      return () => mixer.removeEventListener("finished", handleFinish);
    }

    return () => {
      action.stop();
      mixer.stopAllAction();
      mixerRef.current = null;
    };
  }, [model, clip, loop, hipBoneName, onFinished]);

  useFrame((_, delta) => mixerRef.current?.update(delta));
};

export default useAnimationMixer;
