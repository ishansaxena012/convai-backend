import dotenv from "dotenv";

dotenv.config();

console.log("ENV loaded");
console.log("MAIL_USER:", process.env.MAIL_USER);
console.log("GEMINI:", process.env.GEMINI_API_KEY ? "Exists" : "Missing");