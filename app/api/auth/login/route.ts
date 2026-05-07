import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { loginSchema } from "@/lib/validators/auth";

// Temporary test account used for quick manual login during development.
// Remove this in production or guard it behind a strict dev-only flag.
const TEST_USER = {
  id: 0,
  name: "john",
  email: "john001@gmail.com",
  password: "123456789",
};

export async function POST(request: Request) {
  try {
    // 1) Parse request body and validate shape with Zod.
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { email, password } = parsed.data;

    // 2) Fast path for development test account.
    if (email === TEST_USER.email && password === TEST_USER.password) {
      return NextResponse.json(
        {
          message: "Login success",
          user: {
            id: TEST_USER.id,
            name: TEST_USER.name,
            email: TEST_USER.email,
          },
        },
        { status: 200 },
      );
    }

    // 3) Real auth path: find user by email.
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        username: true,
        email: true,
        passwordHash: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // 4) Compare plain password with stored hash.
    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // 5) Return safe user data (never return password hash).
    return NextResponse.json(
      {
        message: "Login success",
        user: {
          id: user.id,
          name: user.username,
          email: user.email,
        },
      },
      { status: 200 },
    );
  } catch {
    // 6) Fallback for unexpected runtime errors.
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
