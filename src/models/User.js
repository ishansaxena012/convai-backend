import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true, // Ensures "User@Example.com" is saved as "user@example.com"
            trim: true,
            index: true, // Fast lookups for login
        },
    },
    {
      timestamps: true,
    }
);

// Optional: Add a hook or method if you plan on adding passwords later
// userSchema.pre("save", async function (next) { ... })

export default mongoose.model("User", userSchema);