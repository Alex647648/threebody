import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const state = Math.random().toString(36).substring(7);
  const cookieStore = await cookies();
  cookieStore.set("oauth_state", state, { 
    httpOnly: true, 
    secure: process.env.NODE_ENV === "production",
    path: "/",
    sameSite: "lax"
  });

  const params = new URLSearchParams({
    client_id: process.env.SECONDME_CLIENT_ID!,
    redirect_uri: process.env.SECONDME_REDIRECT_URI!,
    response_type: "code",
    scope: "user.info user.info.shades chat",
    state: state,
  });

  return NextResponse.redirect(`${process.env.SECONDME_OAUTH_URL}?${params.toString()}`);
}
