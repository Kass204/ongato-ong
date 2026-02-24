import { prisma } from "@/lib/prisma";
import { getIronSession } from "iron-session";
import { sessionOptions, SessionData } from "@/lib/session";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { uploadAnimalImage } from "@/lib/supabase";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get("cursor");
    const limit = Math.min(Number(searchParams.get("limit") || 10), 50);

    const where: any = {};

    try {
        const animals = await prisma.animal.findMany({
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            skip: cursor ? 1 : 0,
            where,
            orderBy: {
                id: "desc",
            },
        });

        let nextCursor: string | undefined = undefined;
        if (animals.length > limit) {
            const nextItem = animals.pop();
            nextCursor = nextItem?.id;
        }

        return NextResponse.json({
            animals,
            nextCursor,
        });
    } catch (error) {
        console.error("GET /animals error:", error);
        return NextResponse.json(
            { error: "Failed to fetch animals" },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    if (!session.user?.isAdmin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const formData = await request.formData();

        const name = formData.get("name") as string;
        const age = formData.get("age");
        const gender = formData.get("gender") as string;
        const size = formData.get("size") as string;
        const type = formData.get("type") as string;
        const imageFile = formData.get("image") as File;

        if (!imageFile) {
            return NextResponse.json({ error: "Image is required" }, { status: 400 });
        }

        const imageUrl = await uploadAnimalImage(imageFile);

        const animal = await prisma.animal.create({
            data: {
                name,
                age: Number(age),
                gender,
                size,
                type,
                imageUrl,
            },
        });

        return NextResponse.json(animal, { status: 201 });
    } catch (error) {
        console.error("POST /animals error:", error);
        return NextResponse.json(
            { error: "Failed to create animal" },
            { status: 500 }
        );
    }
}
