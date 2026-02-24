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
            take: limit + 1, // Fetch one more to check for next page
            cursor: cursor ? { id: cursor } : undefined,
            skip: cursor ? 1 : 0, // Skip the cursor itself
            where,
            orderBy: {
                id: "desc", // Or createdAt if added
            },
        });

        let nextCursor: string | undefined = undefined;
        if (animals.length > limit) {
            const nextItem = animals.pop();
            // @ts-ignore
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

        // Import locally to avoid cluttering top-level if needed, or better add import at top
        // But for now, I'll rely on the import I'll add or the user checking imports.
        // Wait, I need to add the import statement first or include it in the file.
        // `replace_file_content` replaces a chunk. I should ensure `uploadAnimalImage` is imported.
        // I'll add the import in a separate step or assume I'll fix it if I can't do it in one go?
        // No, I should do it cleanly. 
        // I will let this replacement error on compilation if missing import and fix it, 
        // OR better: use MultiReplace to add import AND change function.
        // I will use `uploadAnimalImage` here.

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
