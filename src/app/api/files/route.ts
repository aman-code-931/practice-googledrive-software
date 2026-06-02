import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const userId = searchParams.get("userId");
    if (!userId) {
      return NextResponse.json(
        { message: "Missing userId query parameter" },
        { status: 400 }
      );
    }

    const parsedUserId = Number(userId);
    if (Number.isNaN(parsedUserId)) {
      return NextResponse.json(
        { message: "Invalid userId query parameter" },
        { status: 400 }
      );
    }

    const files = await prisma.file.findMany({
      where: {
        user: {
          id: parsedUserId,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(files);

  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { message: "Failed to fetch files" },
      { status: 500 }
    );
  }
}