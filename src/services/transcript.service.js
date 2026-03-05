import ApiError from "../utils/ApiError.js";

/**
 * Merges multiple participant transcripts into a single chronological timeline.
 */
export const mergeTranscripts = (room) => {
    if (!room?.transcripts || !Array.isArray(room.transcripts)) {
        throw new ApiError(400, "No transcripts found to merge.");
    }

    // Create a lookup map for names to avoid searching the array in every loop
    const nameMap = {};
    room.participants.forEach(p => {
        nameMap[p.userId.toString()] = p.name;
    });

    let merged = [];

    room.transcripts.forEach(userData => {
        const speakerId = userData.userId.toString();
        const speakerName = nameMap[speakerId] || "Unknown Participant";

        userData.transcript.forEach(line => {
            merged.push({
                speaker: speakerName, // Use name for better AI context
                timestamp: line.timestamp || 0,
                text: line.text || ""
            });
        });
    });

    return merged.sort((a, b) => a.timestamp - b.timestamp);
};

/**
 * Converts the merged transcript array into a string format optimized for LLM prompting.
 */
export const formatTranscriptForLLM = (mergedTranscript) => {
    if (!Array.isArray(mergedTranscript)) {
        throw new ApiError(500, "Formatting failed: Merged transcript is not an array.");
    }

    return mergedTranscript
        .map(line => 
            `[${line.timestamp}] User(${line.speaker}): ${line.text}`
        )
        .join("\n");
};