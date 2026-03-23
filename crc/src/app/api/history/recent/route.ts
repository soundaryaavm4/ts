import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const rows = await prisma.activity.findMany({
    where: { action: "node_opened" },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      course: { select: { id: true, name: true } },
      node: { select: { id: true, name: true, type: true } },
    },
  });

  const items = rows
    .filter((r) => r.course && r.node)
    .map((r) => ({
      created_at: r.createdAt.toISOString(),
      course_id: r.course!.id,
      course_name: r.course!.name,
      node_id: r.node!.id,
      node_name: r.node!.name ?? "Item",
      node_type: r.node!.type ?? "item",
      href: `/courses/${r.course!.id}?node=${r.node!.id}`,
    }));

  return NextResponse.json({ items });
}

