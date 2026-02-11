import { prisma } from "@/lib/prisma";
import { getIronSession } from "iron-session";
import { sessionOptions, SessionData } from "@/lib/session";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, password } = body;

        if (!name || !password) {
            return NextResponse.json(
                { error: "Name and password are required" },
                { status: 400 }
            );
        }

        const user = await prisma.login.findFirst({
            where: { name },
        });

        if (!user || user.password !== password) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
        session.user = {
            id: user.id,
            name: user.name,
            isAdmin: true, // Assuming all logins are admins for now as there's only one Login table
        };
        await session.save();

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
