import jwt from "jsonwebtoken";

const auth = (req: any, res: any, next: any) => {
  const authorization = req.headers.authorization;
  const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];

  if (!token) {
    res.status(401).json({
      message: "Missing or invalid Authorization header. Expected Bearer <token>",
    });
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    next(new Error("JWT_SECRET is not configured"));
    return;
  }

  try {
    const user = jwt.verify(token, secret);

    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid Token" });
  }
};

export default auth;
