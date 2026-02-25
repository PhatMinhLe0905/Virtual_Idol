import * as THREE from "three";

export type AnimationClipMap = Record<string, THREE.AnimationClip>;

export type EmotionAnimationMap = Record<
  string, // emotion key
  {
    animationUrl: string;
    loop?: boolean;
  }
>;
