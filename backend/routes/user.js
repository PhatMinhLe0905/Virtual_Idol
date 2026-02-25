// routes/user-ai.routes.js
import express from "express";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { getAIInfo, updateAIInfo } from "../controllers/userAIController.js";

const router = express.Router();

router.use(authenticateJWT);
router.get("/model-info", getAIInfo);
router.put("/model-info", updateAIInfo);

export default router;
