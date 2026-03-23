import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const rows = await prisma.course.findMany({
    select: {
      id: true,
      name: true,
      readingEvents: { select: { seconds: true } },
    },
    orderBy: { name: "asc" },
  });

  const items = rows
    .map((c) => ({
      course_id: c.id,
      label: c.name,
      seconds: c.readingEvents.reduce((sum, e) => sum + e.seconds, 0),
    }))
    .sort((a, b) => b.seconds - a.seconds || a.label.localeCompare(b.label, undefined, { sensitivity: "base" }));

  return NextResponse.json({ items });
}

