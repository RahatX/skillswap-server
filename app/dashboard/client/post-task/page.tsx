import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { TaskForm } from "@/components/tasks/task-form";

export default function PostTaskPage() {
  return (
    <>
      <DashboardHeader
        eyebrow="Create a brief"
        title="Post a focused task."
        text="Good proposals start with useful context, a fair budget, and a real deadline."
      />
      <div className="card form-card">
        <TaskForm />
      </div>
    </>
  );
}
