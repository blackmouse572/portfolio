// Mounts the Agentation feedback toolbar (https://www.agentation.com) in its own React root.
// Only loaded when __AGENTATION__ is true: `astro dev` and Cloudflare preview builds.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Agentation } from "agentation";

const host = document.createElement("div");
host.id = "agentation-root";
document.body.appendChild(host);
createRoot(host).render(createElement(Agentation));
