import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const cookie = request.headers.get("cookie") || "";
    const match = cookie.match(/admin_session=([^;]+)/);
    if (!match) {
      return NextResponse.json({ authenticated: false });
    }

    const payload = verifyToken(decodeURIComponent(match[1]));
    if (!payload) {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({ authenticated: true, email: payload.email });
  } catch {
    return NextResponse.json({ authenticated: false });
  }
}
