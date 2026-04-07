import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { clerkClient } from "@clerk/express";
const prisma = new PrismaClient();



export const createUser = async (req: Request, res: Response) => {
  try {
    console.log("AUTH:", req.auth); 
    const userId = req.auth?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // ✅ Get user from Clerk
    const clerkUser = await clerkClient.users.getUser(userId);

    const email = clerkUser.emailAddresses[0]?.emailAddress;
    const name = `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`;
    const imageUrl = clerkUser.imageUrl;

   
    const existingUser = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (existingUser) {
      return res.status(200).json({
        success: true,
        message: "User already exists",
      });
    }

    if (!email) {
  return res.status(400).json({ message: "Email not found" });
}
    const user = await prisma.user.create({
      data: {
        clerkId: userId,
        email ,
        name,
       
      },
    });

    res.status(200).json({
      success: true,
      message: "User created",
      user,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating user" });
  }
};