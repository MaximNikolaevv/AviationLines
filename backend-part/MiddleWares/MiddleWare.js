import { verifyToken } from "../JWT/JsWebToken.js";

export default function authMiddlewares(req, res, next) {
  const token = req.cookies["auth"];

  if (!token) {
    return next();
  }

  try {
    req.user = verifyToken(token); // Keep the payload so routes know who is logged in.
    next();
  } catch (error) {
    console.log(error.message);
    res.clearCookie("auth"); // Drop a token that can no longer be used.
    next();
  }
}
