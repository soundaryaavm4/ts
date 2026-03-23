import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(request: Request, { params }: { params: { nodeId: string } }) {
  const node = await prisma.node.findUnique({ where: { id: params.nodeId } });
  if (!node) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = await request.json().catch(() => ({}));
  const updates: { name?: string; pinned?: boolean } = {};
  const detailBits: string[] = [];

  if (Object.prototype.hasOwnProperty.call(data, "name")) {
    const name = String(data?.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
    updates.name = name;
    detailBits.push(`Renamed to "${name}"`);
  }

  if (Object.prototype.hasOwnProperty.call(data, "pinned")) {
    updates.pinned = !!data.pinned;
    detailBits.push(updates.pinned ? "Pinned" : "Unpinned");
  }

  if (!Object.keys(updates).length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });

  const updated = await prisma.node.update({ where: { id: node.id }, data: updates });
  await prisma.activity.create({ data: { action: "node_updated", courseId: node.courseId, nodeId: node.id, details: detailBits.join(", ") } });
  return NextResponse.json({ ok: true, node: { id: updated.id, name: updated.name, pinned: updated.pinned } });
}

export async function DELETE(_request: Request, { params }: { params: { nodeId: string } }) {
  const node = await prisma.node.findUnique({ where: { id: params.nodeId } });
  if (!node) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.node.delete({ where: { id: node.id } });
  await prisma.activity.create({ data: { action: "node_deleted", courseId: node.courseId, details: `Deleted "${node.name}"` } });
  return NextResponse.json({ ok: true });
}

