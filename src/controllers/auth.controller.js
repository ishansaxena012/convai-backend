import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// GOOGLE LOGIN
export const googleLogin = asyncHandler(async (req, res) => {
    const { idToken } = req.body;

    if (!idToken) throw new ApiError(400, "ID token required");

    const ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    if (!payload?.email) throw new ApiError(401, "Invalid Google token");

    const { email, name, picture } = payload; // 'picture' is often available!

    // Atomic "Find or Create" logic
    let user = await User.findOneAndUpdate(
        { email },
        { $setOnInsert: { name, email, avatar: picture } },
        { upsert: true, new: true }
    );

    const token = jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

    return res.status(200).json(new ApiResponse(200, {
        token,
        user: { id: user._id, name: user.name, email: user.email }
    }, "Login successful"));
});

// GET CURRENT USER
export const getCurrentUser = asyncHandler(async (req, res) => {
    // req.user usually comes from a separate auth middleware
    const user = await User.findById(req.user?.id).select("-__v");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, user, "User profile fetched successfully"));
});

// VERIFY TOKEN
export const verifyToken = asyncHandler(async (req, res) => {
    // Since this is just returning what's already in the request from middleware
    return res
        .status(200)
        .json(new ApiResponse(200, { valid: true, user: req.user }, "Token is valid"));
});