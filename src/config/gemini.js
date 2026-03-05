import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",

    generationConfig: {
        responseMimeType: "application/json",
    },
});
console.log(process.env.GEMINI_API_KEY , "Gemini API Key loaded successfully");
export default model;