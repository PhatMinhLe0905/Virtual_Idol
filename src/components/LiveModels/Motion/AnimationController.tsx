import React, { useMemo } from "react";
import useLoadFBXAnimation from "./loadAnimations";
import useAnimationMixer from "./useAnimationMixer";
import { Group, AnimationClip } from "three";

interface Props {
  model: Group;
  animationUrl: string;
  loop?: boolean;
  hipBoneName?: string;
  onFinished?: () => void;
}

function filterInvalidTracks(clip: AnimationClip, model: Group) {
  const validTracks = clip.tracks.filter(track => {
    const nodeName = track.name.split(".")[0];
    return !!model.getObjectByName(nodeName);
  });
  clip.tracks = validTracks;
  return clip;
}

const AnimationController: React.FC<Props> = ({
  model,
  animationUrl,
  loop = true,
  hipBoneName,
  onFinished
}) => {
  const clip = useLoadFBXAnimation(animationUrl);

  const safeClip = useMemo(() => {
    if (!clip || !model) return null;
    return filterInvalidTracks(clip.clone(), model);
  }, [clip, model]);

  useAnimationMixer({
    model,
    clip: safeClip ?? undefined,
    loop,
    hipBoneName,
    onFinished,
  });

  return null;
};

export default AnimationController;
