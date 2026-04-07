import "dotenv/config";
import express from "express";
import cors from "cors";
import userRoutes from "./routes/user";
import { clerk } from "./middleware/auth";

const app = express();

app.use(cors({
  origin:  'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  exposedHeaders: ['set-cookie']
}));


app.use(express.json());


app.use(clerk);

app.use("/api/user", userRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});     