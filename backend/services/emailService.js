const nodemailer = require("nodemailer");

function getFrontendUrl() {
    const raw = process.env.FRONTEND_URL || "http://localhost:3000";
    return raw.split(",")[0].trim().replace(/\/+$/, "");
}

function createGmailTransporter() {
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    if (!user || !pass) {
        const err = new Error("SMTP_USER or SMTP_PASS is not configured.");
        err.code = "SMTP_NOT_CONFIGURED";
        throw err;
    }

    return nodemailer.createTransport({
        service: "gmail",
        auth: { user, pass }
    });
}

async function sendPasswordResetEmail({ to, username, token }) {
    const transporter = createGmailTransporter();
    const resetUrl = `${getFrontendUrl()}/reset-password?token=${encodeURIComponent(token)}`;
    const fromUser = process.env.SMTP_USER;

    await transporter.sendMail({
        from: `"CodeArena" <${fromUser}>`,
        to,
        subject: "Reset your CodeArena password",
        text: `Hi ${username || "there"},\n\nWe received a request to reset your CodeArena password.\n\nOpen this link to choose a new password (valid for 15 minutes):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #1f2937;">
                <h2 style="color: #7c3aed;">CodeArena Password Reset</h2>
                <p>Hi ${username || "there"},</p>
                <p>We received a request to reset your CodeArena password. Click the button below to set a new password. This link expires in <strong>15 minutes</strong> and can only be used once.</p>
                <p style="margin: 20px 0;">
                    <a href="${resetUrl}" style="background-color: #ff8b35; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold;">Reset Password</a>
                </p>
                <p style="font-size: 12px; color: #6b7280;">If the button does not work, copy and paste this link:<br/>${resetUrl}</p>
                <p style="font-size: 12px; color: #6b7280;">If you did not request a password reset, you can safely ignore this email.</p>
            </div>
        `
    });
}

module.exports = { sendPasswordResetEmail };
