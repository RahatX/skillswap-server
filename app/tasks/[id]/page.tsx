import type { Metadata } from "next";
import { TaskDetails } from "@/components/tasks/task-details";

type PageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Task details",
};

export default async function TaskDetailsPage({ params }: PageProps) {
  const { id } = await params;
  return <TaskDetails taskId={id} />;
}
