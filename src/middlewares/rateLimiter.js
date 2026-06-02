import rateLimit from "express-rate-limit";

const createLimiter = (max, message) =>
    rateLimit({
        windowMs: 10 * 60 * 1000,
        max,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
            success: false,
            message,
        },
    });

export const loginLimiter = createLimiter(
    10,
    "Too many login attempts. Try again later."
);

export const signupLimiter = createLimiter(
    10,
    "Too many signup attempts. Try again later."
);

export const otpLimiter = createLimiter(
    5,
    "Too many OTP attempts. Try again later."
);
