import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "my-secret-key";

export function generateToken(user: any) {
  return jwt.sign(
    {
      id: user.id,
      username: user.name,
      realName: user.real_name,
      teamId: user.team_id,
    },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET);
}