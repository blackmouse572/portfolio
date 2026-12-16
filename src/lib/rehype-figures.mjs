// Turns every Markdown image written as ![alt](src "caption") into the design's Figure:
// the image on a nested-card shell, then a mono "Fig. N" and the caption.
// The case study hero is Fig. 1, so body figures count from 2.
// A paragraph that holds only an image is replaced by the figure, so no <p> wraps it.

function isImage(node) {
  return node && node.type === "element" && node.tagName === "img";
}

function el(tagName, className, children = [], extra = {}) {
  return { type: "element", tagName, properties: { className: [className], ...extra }, children };
}

function text(value) {
  return { type: "text", value };
}

export function rehypeFigures() {
  return (tree) => {
    let n = 1;
    const visit = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        let img = null;
        if (isImage(child)) img = child;
        else if (child.type === "element" && child.tagName === "p") {
          const meaningful = child.children.filter((c) => !(c.type === "text" && !c.value.trim()));
          if (meaningful.length === 1 && isImage(meaningful[0])) img = meaningful[0];
        }
        if (!img) {
          visit(child);
          return child;
        }
        n += 1;
        const caption = img.properties.title ? String(img.properties.title) : "";
        delete img.properties.title;
        const src = String(img.properties.src || "");
        let media = img;
        if (/\.(mp4|webm)$/i.test(src)) {
          // A video written as an image: ![alt](/clip.mp4 "caption"). A .jpg with the same name is its poster.
          media = el("video", "fig__img", [], {
            src,
            poster: src.replace(/\.(mp4|webm)$/i, ".jpg"),
            controls: true,
            muted: true,
            playsInline: true,
            preload: "none",
            ariaLabel: img.properties.alt || undefined,
          });
        } else {
          img.properties.className = ["fig__img"];
          img.properties.loading = "lazy";
          img.properties.decoding = "async";
        }
        return el("figure", "fig", [
          el("div", "fig__shell", [el("div", "fig__face", [media])]),
          el("figcaption", "fig__cap", [
            el("span", "fig__num", [text(`Fig. ${n}`)]),
            el("span", "fig__text", [text(caption)]),
          ]),
        ]);
      });
    };
    visit(tree);
  };
}
