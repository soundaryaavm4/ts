import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { put } from "@vercel/blob";

export async function POST(request: Request, { params }: { params: { courseId: string } }) {
  const form = await request.formData();
  const type = String(form.get("type") ?? "");
  const name = String(form.get("name") ?? "").trim();
  const parentIdRaw = form.get("parent_id");
  const parentId = parentIdRaw ? String(parentIdRaw) : null;

  if (!["folder", "file", "link"].includes(type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const course = await prisma.course.findUnique({ where: { id: params.courseId }, select: { id: true } });
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });

  if (parentId) {
    const parent = await prisma.node.findUnique({ where: { id: parentId }, select: { id: true, courseId: true, type: true } });
    if (!parent || parent.courseId !== course.id || parent.type !== "folder") {
      return NextResponse.json({ error: "Invalid parent" }, { status: 400 });
    }
  }

  if (type === "folder") {
    const node = await prisma.node.create({ data: { courseId: course.id, parentId, type, name } });
    await prisma.activity.create({ data: { action: "node_created", courseId: course.id, nodeId: node.id, details: `Created folder "${name}"` } });
    return NextResponse.json({ ok: true, node_id: node.id });
  }

  if (type === "link") {
    const externalUrl = String(form.get("external_url") ?? "").trim();
    if (!externalUrl) return NextResponse.json({ error: "URL is required" }, { status: 400 });
    const node = await prisma.node.create({ data: { courseId: course.id, parentId, type, name, externalUrl } });
    await prisma.activity.create({ data: { action: "node_created", courseId: course.id, nodeId: node.id, details: `Created link "${name}"` } });
    return NextResponse.json({ ok: true, node_id: node.id });
  }

  // file
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "File is required" }, { status: 400 });

  const safeName = file.name.replace(/[^\w.\-()+ ]/g, "_");
  const blob = await put(`uploads/${crypto.randomUUID()}-${safeName}`, file, { access: "public" });
  const mimeType = file.type || null;

  const node = await prisma.node.create({
    data: {
      courseId: course.id,
      parentId,
      type,
      name,
      fileUrl: blob.url,
      fileOriginalName: file.name,
      mimeType,
    },
  });
  await prisma.activity.create({ data: { action: "node_created", courseId: course.id, nodeId: node.id, details: `Uploaded "${name}"` } });
  return NextResponse.json({ ok: true, node_id: node.id });
}

