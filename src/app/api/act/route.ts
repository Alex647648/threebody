import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ code: 401, message: "Unauthorized / 未授权" }, { status: 401 });
  }

  const { prompt, actionControl } = await req.json();
  const apiKey = process.env.MINIMAX_API_KEY;
  const groupId = process.env.MINIMAX_GROUP_ID;

  if (!apiKey) {
    return NextResponse.json({ code: 500, message: "Minimax API Key missing / 缺失 API Key" }, { status: 500 });
  }

  try {
    const url = groupId 
      ? `https://api.minimax.chat/v1/text/chatcompletion_v2?GroupId=${groupId}`
      : "https://api.minimax.chat/v1/text/chatcompletion_v2";

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "abab6.5s-chat",
        messages: [
          { 
            role: "system", 
            content: "You are a Trisolaran AI. Respond only in valid JSON format as requested. Do not include markdown code blocks. / 你是三体 AI。仅按要求以有效的 JSON 格式回答。不要包含 Markdown 代码块。" 
          },
          { 
            role: "user", 
            content: `${prompt}\n\nRequired JSON Structure:\n${JSON.stringify(actionControl, null, 2)}` 
          }
        ],
        // Note: Avoiding response_format: { type: "json_object" } due to potential compatibility issues with some models/keys
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json({ 
        code: response.status, 
        message: errorData.base_resp?.status_msg || "Minimax API Error" 
      }, { status: response.status });
    }

    const data = await response.json();
    let content = data.choices[0].message.content;
    
    // Clean potential markdown formatting
    content = content.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();

    return new NextResponse(content, {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Act API Error:", error);
    return NextResponse.json({ code: 500, message: "Internal Server Error / 服务器内部错误" }, { status: 500 });
  }
}
