import express from "express";
import { createUser } from "../controllers/userController";
import { attachUser, protect } from "../middleware/auth";

const router = express.Router();

// Protected route
router.post("/create", protect, createUser);

export default router;