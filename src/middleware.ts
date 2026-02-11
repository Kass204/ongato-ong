import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";

export async function middleware(request: NextRequest) {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

    const { pathname } = request.nextUrl;

    if (pathname.startsWith("/api/animals")) {
        const method = request.method;

        if (method === "GET" && pathname === "/api/animals") {
            return NextResponse.next();
        }

        if (!session.user?.isAdmin) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
    }

    if (pathname.startsWith("/admin")) {
        if (!session.user?.isAdmin) {
            return NextResponse.redirect(new URL("/", request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/api/animals/:path*", "/admin/:path*"],
};
