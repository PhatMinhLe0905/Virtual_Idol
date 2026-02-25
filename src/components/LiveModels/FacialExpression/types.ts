export type FaceData = {
  eye?: Record<string, number>;
  brow?: Record<string, number>;
  mouth?: Record<string, number>;
};

export type FacialExpressionKey =
  | "neutral"
  | "happy"
  | "sad"
  | "angry"
  | "surprised"
  | "joy"
  | "blink";
