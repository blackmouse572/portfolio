import type { APIRoute, GetStaticPaths } from "astro";
import { getProjects, type Project } from "../../lib/derive";
import { projectMarkdown } from "../../lib/llms";

// Each case study as plain Markdown at /work/<slug>.md, linked from llms.txt.
export const getStaticPaths = (async () =>
  (await getProjects()).map((project) => ({ params: { slug: project.id }, props: { project } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ project: Project }> = ({ props }) =>
  new Response(projectMarkdown(props.project), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
