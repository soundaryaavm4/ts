import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: { token: string } }) {
  const course = await prisma.course.findUnique({ where: { shareToken: params.token }, select: { id: true } });
  if (!course) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, course_id: course.id });
}

