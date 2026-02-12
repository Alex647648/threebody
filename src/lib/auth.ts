import { cookies } from "next/headers";
import { prisma } from "./prisma";

export async function getSession() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) return null;

  // 检查 token 是否过期
  if (user.tokenExpiresAt < new Date()) {
    return await refreshAccessToken(user.id);
  }

  return user;
}

async function refreshAccessToken(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  try {
    // 兼容标准路径和带 /refresh 路径
    const tokenUrl = process.env.SECONDME_TOKEN_ENDPOINT?.endsWith("/refresh")
      ? process.env.SECONDME_TOKEN_ENDPOINT
      : `${process.env.SECONDME_TOKEN_ENDPOINT}/refresh`;

    const response = await fetch(tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: user.refreshToken,
        client_id: process.env.SECONDME_CLIENT_ID!,
        client_secret: process.env.SECONDME_CLIENT_SECRET!,
      }),
    });

    const tokenData = await response.json();

    // 兼容 Mindverse 包装格式和标准 OAuth2 格式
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

    if (accessToken) {
      return await prisma.user.update({
        where: { id: userId },
        data: {
          accessToken,
          refreshToken: refreshToken || user.refreshToken,
          tokenExpiresAt: expiresIn ? new Date(Date.now() + expiresIn * 1000) : undefined,
        },
      });
    } else {
      console.error("Token refresh failed. Response:", tokenData);
    }
  } catch (error) {
    console.error("Refresh token error:", error);
  }

  return null;
}
