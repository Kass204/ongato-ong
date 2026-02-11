import { SessionOptions } from "iron-session";

export interface SessionData {
    user?: {
        id: string;
        name: string;
        isAdmin: boolean;
    };
}

export const sessionOptions: SessionOptions = {
    password: process.env.SECRET_COOKIE_PASSWORD || "complex_password_at_least_32_characters_long",
    cookieName: "ongato_session",
    cookieOptions: {
        secure: process.env.NODE_ENV === "production",
    },
};
