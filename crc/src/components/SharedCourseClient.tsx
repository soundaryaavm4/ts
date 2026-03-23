"use client";

import CourseClient from "@/components/CourseClient";
import { useEffect, useState } from "react";

export default function SharedCourseClient({ token }: { token: string }) {
  const [courseId, setCourseId] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/shared/${token}`)
      .then((r) => r.json())
      .then((data) => setCourseId(data.course_id ?? null))
      .catch(() => {});
  }, [token]);

  if (!courseId) return <div className="muted">Loading…</div>;
  return <CourseClient courseId={courseId} />;
}

