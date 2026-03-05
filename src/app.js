import express from "express";
import cors from "cors";
import helmet from "helmet"; 
import authRoutes from "./routes/auth.routes.js";
import roomRoutes from "./routes/room.routes.js";
import errorHandler from "./middlewares/error.middleware.js"; 

const app = express();

app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN || "*", 
    credentials: true
}));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

app.use("/api/v1/auth", authRoutes); 
app.use("/api/v1/rooms", roomRoutes);

app.use(errorHandler); 

export default app;