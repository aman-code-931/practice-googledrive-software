import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const file = await prisma.file.findUnique({
      where: {
        id: Number(id),
      },
    });

    if (!file) {
      return NextResponse.json(
        { message: "File not found" },
        { status: 404 }
      );
    }

    const filePath = path.join(
      process.cwd(),
      "public",
      file.fileUrl
    );

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await prisma.file.delete({
      where: {
        id: Number(id),
      },
    });

    return NextResponse.json({
      message: "File deleted successfully",
    });

  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { message: "Delete failed" },
      { status: 500 }
    );
  }
}