import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ code: 401, message: "Unauthorized / 未授权" }, { status: 401 });
  }

  const { prompt, actionControl } = await req.json();

  if (!process.env.SECONDME_API_BASE_URL) {
    return NextResponse.json({ code: 500, message: "SecondMe API Base URL missing" }, { status: 500 });
  }

  try {
    const response = await fetch(`${process.env.SECONDME_API_BASE_URL}/api/secondme/act`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${user.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt,
        actionControl,
        stream: false
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json({ 
        code: response.status, 
        message: errorData.message || "SecondMe API Error" 
      }, { status: response.status });
    }

    const data = await response.json();
    // SecondMe Act API returns the structured data directly in its response
    return NextResponse.json(data);
  } catch (error) {
    console.error("SecondMe Act API Error:", error);
    return NextResponse.json({ code: 500, message: "Internal Server Error" }, { status: 500 });
  }
}
