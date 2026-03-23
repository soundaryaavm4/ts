import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: { nodeId: string } }) {
  const node = await prisma.node.findUnique({
    where: { id: params.nodeId },
    select: { id: true, type: true, courseId: true, name: true, externalUrl: true },
  });
  if (!node) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (node.type === "link" && node.externalUrl) {
    await prisma.activity.create({ data: { action: "node_opened", courseId: node.courseId, nodeId: node.id, details: `Opened "${node.name}"` } });
    return NextResponse.redirect(node.externalUrl);
  }

  await prisma.activity.create({ data: { action: "node_opened", courseId: node.courseId, nodeId: node.id, details: `Opened "${node.name}"` } });
  return NextResponse.redirect(`/courses/${node.courseId}?node=${node.id}`);
}
