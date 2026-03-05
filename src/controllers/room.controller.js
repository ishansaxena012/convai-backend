import Room from "../models/Room.js";
import { nanoid } from "nanoid";
import { mergeTranscripts, formatTranscriptForLLM } from "../services/transcript.service.js";
import { analyzeTranscript } from "../services/gemini.service.js";
import { sendMeetingEmails } from "../services/email.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

// CREATE ROOM
export const createRoom = asyncHandler(async (req, res) => {
    const roomCode = nanoid(6).toUpperCase();

    const room = await Room.create({
        roomCode,
        hostId: req.user.id,
        participants: [{
            userId: req.user.id,
            name: req.user.name,
            email: req.user.email,
            hasSubmittedTranscript: false
        }]
    });

    return res.status(201).json(new ApiResponse(201, { roomCode: room.roomCode }, "Room created successfully"));
});

// JOIN ROOM
export const joinRoom = asyncHandler(async (req, res) => {
    const { roomCode } = req.body;

    // Use findOneAndUpdate to atomically add the participant
    const room = await Room.findOneAndUpdate(
        { 
            roomCode, 
            status: "live", 
            "participants.userId": { $ne: req.user.id }, // Only if user isn't already there
            "participants.2": { $exists: false } // Enforce max 3 participants limit at DB level
        },
        {
            $push: {
                participants: {
                    userId: req.user.id,
                    name: req.user.name,
                    email: req.user.email,
                    hasSubmittedTranscript: false
                }
            }
        },
        { new: true }
    );

    if (!room) {
        // Double check why it failed to provide a better error
        const existingRoom = await Room.findOne({ roomCode });
        if (!existingRoom) throw new ApiError(404, "Room not found");
        if (existingRoom.status !== "live") throw new ApiError(400, "Meeting already ended");
        if (existingRoom.participants.length >= 3) throw new ApiError(400, "Room is full");
        
        // If it reaches here, the user was already a participant
        return res.status(200).json(new ApiResponse(200, { roomCode }, "Already joined"));
    }

    return res.status(200).json(new ApiResponse(200, { roomCode }, "Joined successfully"));
});

// SUBMIT TRANSCRIPT
export const submitTranscript = asyncHandler(async (req, res) => {
    const { code } = req.params;
    const { transcript } = req.body;

    if (!Array.isArray(transcript)) throw new ApiError(400, "Invalid transcript format");

    // Atomic update: Push transcript and mark as submitted in ONE command
    const room = await Room.findOneAndUpdate(
        {
            roomCode: code,
            status: "live",
            "participants": {
                $elemMatch: { userId: req.user.id, hasSubmittedTranscript: false }
            }
        },
        {
            $push: { transcripts: { userId: req.user.id, transcript } },
            $set: { "participants.$.hasSubmittedTranscript": true }
        },
        { new: true }
    );

    if (!room) {
        throw new ApiError(400, "Transcript already submitted, room ended, or you are not a participant");
    }

    return res.status(200).json(new ApiResponse(200, {}, "Transcript submitted successfully"));
});

// END ROOM (HOST ONLY)
export const endRoom = asyncHandler(async (req, res) => {
    const { code } = req.params;
    
    const room = await Room.findOne({ roomCode: code });
    if (!room) throw new ApiError(404, "Room not found");
    if (room.hostId.toString() !== req.user.id) throw new ApiError(403, "Only the host can end this meeting");
    if (room.status === "analyzed") return res.status(200).json(new ApiResponse(200, room.analysis, "Meeting already analyzed"));

    const allSubmitted = room.participants.every(p => p.hasSubmittedTranscript);
    if (!allSubmitted) throw new ApiError(400, "Wait for all participants to submit transcripts");

    // Update status to prevent duplicate AI calls
    room.status = "ended";
    room.endedAt = new Date();
    await room.save();

    try {
        const merged = mergeTranscripts(room);
        const formatted = formatTranscriptForLLM(merged);
        const analysis = await analyzeTranscript(formatted);

        room.analysis = analysis;
        room.status = "analyzed";
        await room.save();

        await sendMeetingEmails(room);
        return res.status(200).json(new ApiResponse(200, analysis, "Analysis complete"));
    } catch (error) {
        // If AI or Email fails, we don't want the room stuck in "ended" forever
        room.status = "live"; 
        await room.save();
        throw new ApiError(500, "AI Analysis failed. Please try ending the meeting again.");
    }
});

// GET ROOM DETAILS
export const getRoom = asyncHandler(async (req, res) => {
    const { code } = req.params;
    const room = await Room.findOne({ roomCode: code });

    if (!room) {
        throw new ApiError(404, "Room not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, room, "Room details fetched successfully"));
});

// GET USER HISTORY
export const getUserHistory = asyncHandler(async (req, res) => {
    const rooms = await Room.find({
        "participants.userId": req.user.id,
        status: "analyzed"
    })
        .select("roomCode analysis createdAt")
        .sort({ createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponse(200, rooms, "User history fetched successfully"));
});