import type { APIRoute, GetStaticPaths } from "astro";
import { getProjects, projectYears } from "../../lib/derive";
import { homeCard, projectCard } from "../../lib/og";

// /og/home.png and /og/work/<slug>.png, built from the content at build time.
export const getStaticPaths = (async () => {
  const projects = await getProjects();
  return [
    { params: { slug: "home" }, props: { project: undefined } },
    ...projects.map((project) => ({ params: { slug: `work/${project.id}` }, props: { project } })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const project = props.project as Awaited<ReturnType<typeof getProjects>>[number] | undefined;
  const png = project
    ? await projectCard({ ...project.data, years: projectYears(project.data) })
    : await homeCard();
  return new Response(png, { headers: { "Content-Type": "image/png" } });
};
