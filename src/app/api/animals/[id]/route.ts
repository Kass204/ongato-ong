import { prisma } from "@/lib/prisma";
import { getIronSession } from "iron-session";
import { sessionOptions, SessionData } from "@/lib/session";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { uploadAnimalImage, deleteAnimalImage } from "@/lib/supabase";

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

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!(await ensureAdmin())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const id = (await params).id;
    try {
        const formData = await request.formData();

        // Extract fields
        const name = formData.get("name") as string | null;
        const age = formData.get("age");
        const gender = formData.get("gender") as string | null;
        const size = formData.get("size") as string | null;
        const type = formData.get("type") as string | null;
        const imageFile = formData.get("image") as File | null;

        const updateData: any = {};
        if (name) updateData.name = name;
        if (age) updateData.age = Number(age);
        if (gender) updateData.gender = gender;
        if (size) updateData.size = size;
        if (type) updateData.type = type;

        if (imageFile) {
            // Find existing animal to get old image URL
            const existingAnimal = await prisma.animal.findUnique({
                where: { id },
                select: { imageUrl: true },
            });

            if (existingAnimal?.imageUrl) {
                await deleteAnimalImage(existingAnimal.imageUrl);
            }

            const newImageUrl = await uploadAnimalImage(imageFile);
            updateData.imageUrl = newImageUrl;
        }

        const updated = await prisma.animal.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json(updated);
    } catch (error) {
        console.error("PATCH /animals/[id] error:", error);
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
