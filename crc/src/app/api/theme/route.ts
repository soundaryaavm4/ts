import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const data = await request.json().catch(() => ({}));
  const theme = String(data?.theme ?? "system");
  if (!["system", "light", "dark"].includes(theme)) {
    return NextResponse.json({ error: "Invalid theme" }, { status: 400 });
  }
  // Theme is stored client-side (localStorage). Endpoint exists for compatibility.
  return NextResponse.json({ ok: true, theme });
}

