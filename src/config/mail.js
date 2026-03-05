import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    }
});

// Verify connection configuration
// This doesn't use ApiError because it's a startup check, not a request-level error.
transporter.verify((error, success) => {
    if (error) {
        console.error("❌ Mail Server Error:", error.message);
    } else {
        console.log("✅ Mail Server is ready to take our messages");
    }
});

export default transporter;