import SharedCourseClient from "@/components/SharedCourseClient";

export default function SharedPage({ params }: { params: { token: string } }) {
  return <SharedCourseClient token={params.token} />;
}

