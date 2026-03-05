import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";

const authMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            // Using your custom ApiError class
            throw new ApiError(401, "Authentication required: No token provided");
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Check if decoded payload is valid
        if (!decoded) {
            throw new ApiError(401, "Invalid access token");
        }

        req.user = decoded;
        next();
    } catch (error) {
        // We pass the error to the next(error) so the global error handler 
        // catches it and sends the structured response.
        next(new ApiError(401, error?.message || "Invalid access token"));
    }
};

export default authMiddleware;