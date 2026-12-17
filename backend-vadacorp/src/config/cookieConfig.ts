import { CookieOptions } from 'express';

export const cookieConfig: CookieOptions = {
    httpOnly: true,
    secure: true, // Always true for HTTPS (required for sameSite: "none")
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", // "none" for cross-domain in production
    maxAge: 24 * 60 * 60 * 1000, // 1 day in milliseconds
    signed: true // Signed cookie for better security
};
