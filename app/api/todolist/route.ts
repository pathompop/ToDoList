import { NextRequest, NextResponse } from "next/server";
import { addTodo, todos } from "./store";

export async function GET() {
  return NextResponse.json(todos);
}

export async function POST(request: NextRequest) {
  const { text } = await request.json();

  if (!text) {
    return NextResponse.json({ error: "Text is required" }, { status: 400 });
  }

  const newTodo = addTodo(text);
  return NextResponse.json(newTodo, { status: 201 });
}
