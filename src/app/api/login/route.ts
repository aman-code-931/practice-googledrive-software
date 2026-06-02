import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { email, password } = body;

    // CHECK EMPTY FIELDS
    if (!email || !password) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    // FIND USER
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    // USER NOT FOUND
    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    // CHECK PASSWORD
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    // WRONG PASSWORD
    if (!isPasswordCorrect) {
      return NextResponse.json(
        { message: "Invalid password" },
        { status: 401 }
      );
    }

    // SUCCESS LOGIN
    return NextResponse.json(
  {
    message: "Login successful",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  },
  { status: 200 }
);

  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}