import { prisma } from "@/lib/prisma";
import { getIronSession } from "iron-session";
import { sessionOptions, SessionData } from "@/lib/session";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// Helper to check admin session
async function ensureAdmin() {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    if (!session.user?.isAdmin) {
        return false;
    }
    return true;
}

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!(await ensureAdmin())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const id = (await params).id;
    try {
        const animal = await prisma.animal.findUnique({
            where: { id },
        });

        if (!animal) {
            return NextResponse.json({ error: "Animal not found" }, { status: 404 });
        }

        return NextResponse.json(animal);
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch animal" },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!(await ensureAdmin())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const id = (await params).id;
    try {
        const body = await request.json();
        const updated = await prisma.animal.update({
            where: { id },
            data: {
                ...body,
                age: body.age ? Number(body.age) : undefined
            },
        });

        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to update animal" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!(await ensureAdmin())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const id = (await params).id;
    try {
        await prisma.animal.delete({
            where: { id },
        });
        return new NextResponse(null, { status: 204 });
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to delete animal" },
            { status: 500 }
        );
    }
}
