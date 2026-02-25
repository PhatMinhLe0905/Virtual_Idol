// src/components/LiveModels/EmotionMapping.ts
import { FaceData } from "./FacialExpression/types";

export type EmotionKey =
  | "neutral"
  | "wave"  
  | "happy"
  | "sad"
  | "angry"
  | "surprised";

export type EmotionItem = {
  animationUrl: string;
  face: FaceData;
};

export const EmotionMapping: Record<EmotionKey, EmotionItem> = {
  neutral: {
    animationUrl: "/models/animations/StandingDO.fbx",
    face: { eye: {}, brow: {}, mouth: {} }
  },

  wave: {
    animationUrl: "/models/animations/WavingDO.fbx",
    face: { eye: {}, brow: {}, mouth: {} }
  },

  // ----------------------
  // 😁 HAPPY — ANIME LEVEL
  // ----------------------
  happy: {
    animationUrl: "/models/animations/StandingDO.fbx",
    face: {
      eye: {
        Fcl_EYE_Joy: 1.0,
        Fcl_EYE_Soft: 0.9,         // mắt cong mạnh — anime highlight
        Fcl_EYE_Close: 0.2         // nhắm nhẹ = cute
      },
      brow: {
        Fcl_BRW_Fun: 1.0,
        Fcl_BRW_Up: 0.7
      },
      mouth: {
        Fcl_MTH_Smile: 1.0,
        Fcl_CHEEK_Happy: 1.0,
        Fcl_MTH_Wide: 0.9,         // miệng mở rộng kiểu anime
        Fcl_MTH_Open: 0.5
      }
    }
  },

  // ----------------------
  // 😭 SAD — ANIME LEVEL
  // ----------------------
  sad: {
    animationUrl: "/models/animations/CryingDO.fbx",
    face: {
      eye: {
        Fcl_EYE_Sad: 1.0,
        Fcl_EYE_Close: 0.4,
        Fcl_EYE_Wide: 0.2          // mắt run rẩy kiểu anime
      },
      brow: {
        Fcl_BRW_Sad: 1.0,
        Fcl_BRW_Down: 0.8
      },
      mouth: {
        Fcl_MTH_Sad: 1.0,
        Fcl_MTH_Open: 0.5,
        Fcl_MTH_Wide: 0.4
      }
    }
  },

  // ----------------------
  // 😡 ANGRY — ANIME LEVEL
  // ----------------------
  angry: {
    animationUrl: "/models/animations/angryw3.fbx",
    face: {
      eye: {
        Fcl_EYE_Angry: 1.0,
        Fcl_EYE_Close: 0.4,         // nheo mắt mạnh
        Fcl_EYE_Wide: 0.3           // mắt rung căng thẳng
      },
      brow: {
        Fcl_BRW_Angry: 1.0,
        Fcl_BRW_Down: 1.0
      },
      mouth: {
        Fcl_MTH_Angry: 0.6,
        Fcl_MTH_Open: 0.8,
        Fcl_MTH_Wide: 0.7
      }
    }
  },

  // ----------------------
  // 😲 SURPRISED — ANIME LEVEL
  // ----------------------
  surprised: {
    animationUrl: "/models/animations/reactingDO.fbx",
    face: {
      eye: {
        Fcl_EYE_Surprised: 1.0,
        Fcl_EYE_Wide: 1.0,         // mở mắt cực đại
        Fcl_EYE_Soft: 0.4
      },
      brow: {
        Fcl_BRW_Up: 1.0,
        Fcl_BRW_Fun: 0.4
      },
      mouth: {
        Fcl_MTH_Open: 1.0,
        Fcl_MTH_Wide: 1.0,         // miệng tròn lớn như anime
        Fcl_CHEEK_Happy: 0.3
      }
    }
  }
};
