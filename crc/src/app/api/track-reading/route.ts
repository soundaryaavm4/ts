import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const data = await request.json().catch(() => ({}));
  const courseId = String(data?.course_id ?? "");
  const nodeIdRaw = data?.node_id;
  const nodeId = nodeIdRaw === "" || nodeIdRaw === null || typeof nodeIdRaw === "undefined" ? null : String(nodeIdRaw);
  const seconds = Number(data?.seconds);

  if (!courseId || !Number.isFinite(seconds) || seconds <= 0 || seconds > 60 * 60 * 24) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const course = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true } });
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });

  if (nodeId) {
    const node = await prisma.node.findUnique({ where: { id: nodeId }, select: { id: true, courseId: true } });
    if (!node || node.courseId !== courseId) return NextResponse.json({ error: "Node not found" }, { status: 404 });
  }

  await prisma.readingEvent.create({
    data: { courseId, nodeId, seconds: Math.floor(seconds) },
  });

  return NextResponse.json({ ok: true });
}

