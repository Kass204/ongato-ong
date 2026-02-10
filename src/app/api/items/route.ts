import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    const items = await prisma.item.findMany();
    return NextResponse.json(items);
}

export async function POST(request: Request) {
    const json = await request.json();
    const created = await prisma.item.create({
        data: json,
    });
    return NextResponse.json(created, { status: 201 });
}
