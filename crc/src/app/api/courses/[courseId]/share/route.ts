import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: Request, { params }: { params: { courseId: string } }) {
  const course = await prisma.course.findUnique({ where: { id: params.courseId } });
  if (!course) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const shareToken = course.shareToken ?? crypto.randomUUID().replaceAll("-", "");
  if (!course.shareToken) {
    await prisma.course.update({ where: { id: course.id }, data: { shareToken } });
  }

  const origin = request.headers.get("x-forwarded-host")
    ? `${request.headers.get("x-forwarded-proto") ?? "https"}://${request.headers.get("x-forwarded-host")}`
    : "";

  const shareUrl = origin ? `${origin}/shared/${shareToken}` : `/shared/${shareToken}`;
  return NextResponse.json({ share_url: shareUrl });
}

