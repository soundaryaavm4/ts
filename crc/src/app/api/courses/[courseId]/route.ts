import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(request: Request, { params }: { params: { courseId: string } }) {
  const course = await prisma.course.findUnique({ where: { id: params.courseId } });
  if (!course) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = await request.json().catch(() => ({}));
  const updates: { name?: string; pinned?: boolean } = {};
  const detailBits: string[] = [];

  if (Object.prototype.hasOwnProperty.call(data, "name")) {
    const name = String(data?.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Course name cannot be empty" }, { status: 400 });
    updates.name = name;
    detailBits.push(`Renamed to "${name}"`);
  }
  if (Object.prototype.hasOwnProperty.call(data, "pinned")) {
    updates.pinned = !!data.pinned;
    detailBits.push(updates.pinned ? "Pinned" : "Unpinned");
  }

  if (!Object.keys(updates).length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });

  const updated = await prisma.course.update({ where: { id: course.id }, data: updates });
  await prisma.activity.create({ data: { action: "course_updated", courseId: course.id, details: detailBits.join(", ") } });
  return NextResponse.json({ ok: true, course: { id: updated.id, name: updated.name, pinned: updated.pinned } });
}

export async function DELETE(_request: Request, { params }: { params: { courseId: string } }) {
  const course = await prisma.course.findUnique({ where: { id: params.courseId } });
  if (!course) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.course.delete({ where: { id: course.id } });
  await prisma.activity.create({ data: { action: "course_deleted", details: `Deleted course "${course.name}"` } });
  return NextResponse.json({ ok: true, redirect: "/" });
}

