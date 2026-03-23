import CourseClient from "@/components/CourseClient";

export default function CoursePage({ params }: { params: { courseId: string } }) {
  return <CourseClient courseId={params.courseId} />;
}

