import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ code: 401, message: "Unauthorized" }, { status: 401 });
  }

  const { messages } = await req.json();

  try {
    const res = await fetch(`${process.env.SECONDME_API_BASE_URL}/api/secondme/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.accessToken}`,
      },
      body: JSON.stringify({ messages, stream: true }),
    });

    return new NextResponse(res.body, {
      headers: { "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    return NextResponse.json({ code: 500, message: "Chat API Error" }, { status: 500 });
  }
}
