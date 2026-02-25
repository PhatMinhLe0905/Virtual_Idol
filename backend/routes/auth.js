import express from "express";
import passport from "passport";
import {
  registerUser,
  loginUser,
  socialLoginSuccess,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

const router = express.Router();

// Local auth
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Google OAuth
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: "http://localhost:5173/login",
    session: false,
  }),
  socialLoginSuccess
);

// Facebook OAuth
router.get(
  "/facebook",
  passport.authenticate("facebook", { scope: ["email"] })
);

router.get(
  "/facebook/callback",
  passport.authenticate("facebook", {
    failureRedirect: "http://localhost:5173/login",
    session: false,
  }),
  socialLoginSuccess
);

export default router;
