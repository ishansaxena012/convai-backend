import ApiError from "../utils/ApiError.js";

const setupSocket = (io) => {
    io.on("connection", (socket) => {
        console.log(`User Connected: ${socket.id}`);

        socket.on("join-room", (roomCode) => {
            try {
                if (!roomCode) {
                    throw new ApiError(400, "Room code is required to join");
                }
                socket.join(roomCode);
                console.log(`User ${socket.id} joined room: ${roomCode}`);
            } catch (error) {
                // Emit a specific error event to the client
                socket.emit("error", {
                    message: error.message || "Failed to join room",
                    success: false
                });
            }
        });

        // WebRTC Signaling
        socket.on("offer", (data) => {
            if (!data.roomCode) return;
            socket.to(data.roomCode).emit("offer", data);
        });

        socket.on("answer", (data) => {
            if (!data.roomCode) return;
            socket.to(data.roomCode).emit("answer", data);
        });

        socket.on("ice-candidate", (data) => {
            if (!data.roomCode) return;
            socket.to(data.roomCode).emit("ice-candidate", data);
        });

        socket.on("disconnect", () => {
            console.log(`User Disconnected: ${socket.id}`);
        });
    });
};

export default setupSocket;