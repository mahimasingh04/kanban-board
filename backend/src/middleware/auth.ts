import { clerkMiddleware, requireAuth } from "@clerk/express";
import { Request, Response, NextFunction } from "express";

if (!process.env.VITE_CLERK_PUBLISHABLE_KEY || !process.env.SECRET_KEY) {
  throw new Error("Clerk keys missing in environment variables");
}

export const clerk = clerkMiddleware({
  publishableKey: process.env.VITE_CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.SECRET_KEY,
});

export const protect = requireAuth();

export const attachUser = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.auth?.userId;

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  (req as any).userId = userId;
  next();
};