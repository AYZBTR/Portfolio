import { Request, Response, NextFunction } from "express";
import { clerkClient } from "@clerk/clerk-sdk-node";

export default async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Missing token" });
    }

    // Verify the token with Clerk
    const decoded = await clerkClient.verifyToken(token);

    if (!decoded || !decoded.sub) {
      return res.status(401).json({ message: "Invalid token" });
    }

    // Get user details from Clerk
    const user = await clerkClient.users.getUser(decoded.sub);
    const userEmail = user.emailAddresses[0]?.emailAddress;
    const adminEmail = process.env.ADMIN_EMAIL;

    // Never reveal which email is the admin, to the client or in logs.
    if (!adminEmail || userEmail !== adminEmail) {
      console.warn("Admin access denied for user", decoded.sub);
      return res.status(403).json({ message: "Forbidden" });
    }

    // Attach user to request
    (req as any).user = user;
    (req as any).auth = decoded;

    next();
  } catch (error: any) {
    console.error("Auth middleware error:", error?.message);
    return res.status(401).json({ message: "Authentication failed" });
  }
}
