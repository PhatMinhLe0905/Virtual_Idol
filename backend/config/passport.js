import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as FacebookStrategy } from "passport-facebook";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

/* ================= GOOGLE ================= */
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) return done(null, false);

        const avatar =
          profile.photos?.[0]?.value?.replace("http://", "https://") ||
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`;

        let user = await User.findOne({ email, provider: "google" });

        if (!user) {
          user = await User.create({
            name: profile.displayName,
            email,
            avatar,
            provider: "google",
            providerId: profile.id,
            role: "user",
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

/* ================= FACEBOOK ================= */
passport.use(
  new FacebookStrategy(
    {
      clientID: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
      callbackURL: process.env.FACEBOOK_CALLBACK_URL,
      profileFields: ["id", "displayName", "emails", "photos"],
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email =
          profile.emails?.[0]?.value || `${profile.id}@facebook.com`;

        const avatar = `https://graph.facebook.com/${profile.id}/picture?type=large`;

        let user = await User.findOne({ email, provider: "facebook" });

        if (!user) {
          user = await User.create({
            name: profile.displayName,
            email,
            avatar,
            provider: "facebook",
            providerId: profile.id,
            role: "user",
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

export default passport;
