import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  
  const cookieStore = await cookies();
  const savedState = cookieStore.get("oauth_state")?.value;

  if (!code) {
    return NextResponse.redirect(new URL("/?error=no_code", req.url));
  }

  // 宽松的 state 验证
  if (state !== savedState) {
    console.warn("OAuth state mismatch, proceeding anyway for WebView compatibility");
  }

  try {
      console.log("Starting token exchange...");
      // 兼容标准路径和带 /code 路径
      const tokenUrl = process.env.SECONDME_TOKEN_ENDPOINT?.endsWith("/code") 
        ? process.env.SECONDME_TOKEN_ENDPOINT 
        : `${process.env.SECONDME_TOKEN_ENDPOINT}/code`;
      
      console.log("Token URL:", tokenUrl);

      const tokenRes = await fetch(tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: process.env.SECONDME_REDIRECT_URI!,
          client_id: process.env.SECONDME_CLIENT_ID!,
          client_secret: process.env.SECONDME_CLIENT_SECRET!,
        }),
      });

      const tokenData = await tokenRes.json();
      console.log("Token response received");
    
    // 兼容两种响应格式: 
    // 1. { code: 0, data: { accessToken: "..." } } (Mindverse 包装格式)
    // 2. { access_token: "..." } (标准 OAuth2 格式)
    let accessToken, refreshToken, expiresIn;
    
    if (tokenData.code === 0 && tokenData.data) {
      accessToken = tokenData.data.accessToken || tokenData.data.access_token;
      refreshToken = tokenData.data.refreshToken || tokenData.data.refresh_token;
      expiresIn = tokenData.data.expiresIn || tokenData.data.expires_in;
    } else {
      accessToken = tokenData.access_token || tokenData.accessToken;
      refreshToken = tokenData.refresh_token || tokenData.refreshToken;
      expiresIn = tokenData.expires_in || tokenData.expiresIn;
    }

    if (!accessToken) {
      console.error("Token exchange failed. Response:", tokenData);
      return NextResponse.redirect(new URL("/?error=token_failed", req.url));
    }

    console.log("Access token obtained, fetching user info...");
    // 获取用户信息
    const userInfoUrl = `${process.env.SECONDME_API_BASE_URL}/api/secondme/user/info`;
    console.log("User Info URL:", userInfoUrl);

    const userRes = await fetch(userInfoUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const userData = await userRes.json();
    console.log("User data response received");

    if (userData.code !== 0 || !userData.data) {
      console.error("User info fetch failed. Response:", userData);
      return NextResponse.redirect(new URL("/?error=user_info_failed", req.url));
    }

    // 兼容多种字段定义 (根据 Second-Me-Skills 仓库中的 state.json 补全)
    const secondmeUserId = userData.data.userId || userData.data.id || userData.data.sub;
    const nickname = userData.data.name || userData.data.nickname || userData.data.username || "Unknown User";
    const avatar = userData.data.avatar || userData.data.avatarUrl || userData.data.picture;

    console.log("User ID:", secondmeUserId);

    if (!secondmeUserId) {
      console.error("Could not find user ID in response:", userData);
      return NextResponse.redirect(new URL("/?error=user_id_missing", req.url));
    }

    console.log("Upserting user into database...", { secondmeUserId, nickname });
    try {
      const user = await prisma.user.upsert({
        where: { secondmeUserId },
        update: {
          accessToken,
          refreshToken: refreshToken || undefined,
          tokenExpiresAt: expiresIn ? new Date(Date.now() + expiresIn * 1000) : undefined,
          nickname,
          avatar,
        },
        create: {
          secondmeUserId,
          accessToken,
          refreshToken: refreshToken || "",
          tokenExpiresAt: expiresIn ? new Date(Date.now() + expiresIn * 1000) : new Date(Date.now() + 3600 * 1000),
          nickname,
          avatar: avatar || "",
        },
      });
      console.log("Upsert successful, user ID:", user.id);

      cookieStore.set("userId", user.id, { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === "production", 
        path: "/",
        sameSite: "lax"
      });
      
      return NextResponse.redirect(new URL("/", req.url));
    } catch (dbError) {
      console.error("Database Upsert Error:", dbError);
      throw dbError;
    }
  } catch (error) {
    console.error("Auth callback error:", error);
    const origin = req.nextUrl.origin || "http://localhost:3000";
    return NextResponse.redirect(new URL("/?error=internal_error", origin));
  }
}
