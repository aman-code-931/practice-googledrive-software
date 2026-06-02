import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const body = await req.json();

    const { fileName } = body;

    if (!fileName) {
      return NextResponse.json(
        { message: "Filename required" },
        { status: 400 }
      );
    }

    const updatedFile = await prisma.file.update({
      where: {
        id: Number(id),
      },
      data: {
        fileName,
      },
    });

    return NextResponse.json(updatedFile);

  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { message: "Rename failed" },
      { status: 500 }
    );
  }
}