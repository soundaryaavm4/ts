import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const courses = await prisma.course.findMany({
    orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }, { name: "asc" }],
    include: { _count: { select: { nodes: true } } },
  });
  return NextResponse.json({
    courses: courses.map((c) => ({
      id: c.id,
      name: c.name,
      pinned: c.pinned,
      item_count: c._count.nodes,
    })),
  });
}

export async function POST(request: Request) {
  const data = await request.json().catch(() => ({}));
  const name = String(data?.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Course name is required" }, { status: 400 });

  const course = await prisma.course.create({ data: { name } });
  await prisma.activity.create({
    data: { action: "course_created", courseId: course.id, details: `Created course "${name}"` },
  });

  return NextResponse.json({ ok: true, course_id: course.id, redirect: `/courses/${course.id}` });
}

