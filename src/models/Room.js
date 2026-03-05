import mongoose from "mongoose";

const transcriptLineSchema = new mongoose.Schema({
    timestamp: {
        type: Number,
        required: true
    },
    text: {
        type: String,
        required: true
    }
}, { _id: false });

const userTranscriptSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    transcript: [transcriptLineSchema]
}, { _id: false });

const roomSchema = new mongoose.Schema({
    roomCode: { 
        type: String, 
        unique: true, 
        required: true,
        index: true, // Speeds up Room.findOne({ roomCode })
        trim: true
    },
    hostId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true 
    },

    participants: [
        {
            userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
            name: String,
            email: String,
            hasSubmittedTranscript: { type: Boolean, default: false }
        }
    ],

    status: {
        type: String,
        enum: ["live", "ended", "analyzed"],
        default: "live",
        index: true // Useful for fetching "live" meetings or history
    },

    transcripts: [userTranscriptSchema],

    // Using a more structured object type for AI Analysis
    analysis: {
        summary: [String],
        actionItems: [{
            task: String,
            owner: String
        }],
        decisions: [String],
        sentiment: String,
        productivityScore: Number
    },

    endedAt: Date
}, { 
    timestamps: true // Automatically creates createdAt and updatedAt
});

export default mongoose.model("Room", roomSchema);