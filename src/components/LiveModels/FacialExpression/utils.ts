import { FaceData } from "./types";

export const resetFace = (face: FaceData) => {
  Object.keys(face.eye || {}).forEach(key => face.eye![key] = 0);
  Object.keys(face.brow || {}).forEach(key => face.brow![key] = 0);
  Object.keys(face.mouth || {}).forEach(key => face.mouth![key] = 0);
};
