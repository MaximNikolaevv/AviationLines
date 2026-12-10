import jwt from "jsonwebtoken";
import User from "../models/models.js";

// Read the secret when it is used, so signing and verifying always see the same value.
const getSecret = () => process.env.JWT_SECRET || "superSecret";

export async function createToken(UserData) {
  const user = await User.findOne({ email: UserData.email });

  if (!user) {
    throw new Error("User not found for token generation");
  }

  const payload = {
    _id: user._id,
    email: user.email,
  };

  return jwt.sign(payload, getSecret(), { expiresIn: "2d" });
}

export function verifyToken(token) {
  return jwt.verify(token, getSecret()); // Throws if the token is invalid or expired.
}


