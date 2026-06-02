import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { name, userId } = body;

    if (!name) {
      return NextResponse.json(
        { message: "Folder name required" },
        { status: 400 }
      );
    }

    const folder = await prisma.folder.create({
      data: {
        name,
        userId,
      },
    });

    return NextResponse.json(folder);

  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { message: "Folder creation failed" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const userId = searchParams.get("userId");

    const folders = await prisma.folder.findMany({
      where: {
        userId: Number(userId),
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(folders);

  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { message: "Failed to fetch folders" },
      { status: 500 }
    );
  }
}