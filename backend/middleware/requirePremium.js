// middlewares/requirePremium.js
export const requirePremium = (req, res, next) => {
  if (req.user.role === "premium" || req.user.role === "admin") {
    return next();
  }

  return res.status(403).json({
    message: "Chỉ tài khoản Premium mới được sử dụng chức năng này",
  });
};