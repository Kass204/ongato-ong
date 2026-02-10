import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const id = (await params).id;
    const item = await prisma.item.findUnique({
        where: { id },
    });
    if (!item) {
        return new NextResponse("Not Found", { status: 404 });
    }
    return NextResponse.json(item);
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const id = (await params).id;
    const json = await request.json();
    const updated = await prisma.item.update({
        where: { id },
        data: json,
    });
    return NextResponse.json(updated);
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const id = (await params).id;
    await prisma.item.delete({
        where: { id },
    });
    return new NextResponse(null, { status: 204 });
}
