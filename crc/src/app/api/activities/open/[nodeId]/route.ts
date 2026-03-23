import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(_request: Request, { params }: { params: { nodeId: string } }) {
  const node = await prisma.node.findUnique({ where: { id: params.nodeId }, select: { id: true, courseId: true, name: true } });
  if (!node) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.activity.create({ data: { action: "node_opened", courseId: node.courseId, nodeId: node.id, details: `Opened "${node.name}"` } });
  return NextResponse.json({ ok: true });
}

