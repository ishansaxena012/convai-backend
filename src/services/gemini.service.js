import model from "../config/gemini.js";
import ApiError from "../utils/ApiError.js";

export const analyzeTranscript = async (formattedTranscript) => {
    try {
        if (!formattedTranscript || formattedTranscript.trim() === "") {
            throw new ApiError(400, "Transcript is empty. Nothing to analyze.");
        }

        const prompt = `
        As a professional meeting assistant, analyze this transcript. 
        Extract the summary, action items, key decisions, sentiment, and productivity.

        Transcript:
        ${formattedTranscript}
        `;

        // We use generationConfig to enforce JSON mode natively
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
                responseMimeType: "application/json",
            },
        });

        const text = result.response.text();

        try {
            return JSON.parse(text);
        } catch (parseError) {
            console.error("Gemini JSON Parse Error. Raw Output:", text);
            throw new ApiError(500, "AI returned invalid JSON structure", [parseError.message]);
        }

    } catch (error) {
        if (error instanceof ApiError) throw error;
        
        console.error("Gemini API Error:", error.message);
        throw new ApiError(502, "Failed to connect to AI analysis service", [error.message]);
    }
};