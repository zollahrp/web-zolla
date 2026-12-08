import ProjectDetail from "@/components/projects/ProjectDetail";
import { projectMetadata } from "@/lib/projectMeta";

export async function generateMetadata({ params }) {
  const { id } = await params;
  return projectMetadata(id, "en");
}

export default async function Page({ params }) {
  const { id } = await params;
  return <ProjectDetail id={id} />;
}
