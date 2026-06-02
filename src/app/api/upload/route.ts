// import { writeFile } from "fs/promises";
// import { NextResponse } from "next/server";
// import path from "path";
// import { prisma } from "@/lib/prisma";
// import { v4 as uuidv4 } from "uuid";

// export async function POST(req: Request) {
//   try {
//     const formData = await req.formData();
//     const userId = formData.get("userId");
//     const folderId = formData.get("folderId");

//     const file = formData.get("file") as File;

//     if (!file) {
//       return NextResponse.json(
//         { message: "No file uploaded" },
//         { status: 400 }
//       );
//     }

//     const bytes = await file.arrayBuffer();
//     const buffer = Buffer.from(bytes);

//     const fileName = `${Date.now()}-${file.name}`;

//     const uploadPath = path.join(
//       process.cwd(),
//       "public/uploads",
//       fileName
//     );

//     await writeFile(uploadPath, buffer);

//     const fileUrl = `/uploads/${fileName}`;

//     const shareId = uuidv4();

//     const savedFile = await prisma.file.create({
//       data: {
//         fileName: file.name,
//         fileUrl,
//         shareId,
//         userId: Number(userId),

//         folderId: folderId
//         ? Number(folderId)
//         : null,
//       },
//     });

//     return NextResponse.json(savedFile);

//   } catch (error) {
//     console.log(error);

//     return NextResponse.json(
//       { message: "Upload failed" },
//       { status: 500 }
//     );
//   }
// }




import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { v4 as uuidv4 } from "uuid";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const userId = formData.get("userId");
    const folderId = formData.get("folderId");

    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { message: "No file uploaded" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const base64File = buffer.toString("base64");

    const result = await cloudinary.uploader.upload(
      `data:${file.type};base64,${base64File}`,
      {
        resource_type: "auto",
        folder: "next-drive-app",
      }
    );

    const shareId = uuidv4();

    const savedFile = await prisma.file.create({
      data: {
        fileName: file.name,
        fileUrl: result.secure_url,
        shareId,
        userId: Number(userId),
        folderId: folderId ? Number(folderId) : null,
      },
    });

    return NextResponse.json(savedFile);

  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { message: "Upload failed" },
      { status: 500 }
    );
  }
}