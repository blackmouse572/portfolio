// The CV at /cv.pdf, built at build time from the same content as the site: profile, projects,
// experience and the `cv` block in site.json. Edit the content, rebuild, and the PDF follows.
import { join } from "node:path";
import { Document, Font, Image, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import sharp from "sharp";
import { avatarFile } from "./avatar";
import { getSite } from "./content";
import { CURRENT_YEAR, experienceYears, getProjects, projectYears, sortedExperience } from "./derive";
import { SITE_URL, absUrl, githubUrl, projectPath } from "./seo";
import { localePath, ui, type Locale } from "../i18n";

const fontDir = (family: string) => join(process.cwd(), "node_modules", "geist", "dist", "fonts", family);
let fontsReady = false;
function registerFonts() {
  if (fontsReady) return;
  // Full TTFs (not the split web subsets), so Vietnamese diacritics render in one family.
  Font.register({
    family: "Geist",
    fonts: [
      { src: join(fontDir("geist-sans"), "Geist-Regular.ttf"), fontWeight: 400 },
      { src: join(fontDir("geist-sans"), "Geist-Medium.ttf"), fontWeight: 500 },
      { src: join(fontDir("geist-sans"), "Geist-SemiBold.ttf"), fontWeight: 600 },
    ],
  });
  Font.register({ family: "Geist Mono", src: join(fontDir("geist-mono"), "GeistMono-Regular.ttf") });
  Font.registerHyphenationCallback((word) => [word]);
  fontsReady = true;
}

const ink = "#0f0f10";
const muted = "#5c5c63";
const faint = "#8a8a92";
const line = "#e4e4e7";

const s = StyleSheet.create({
  page: { fontFamily: "Geist", fontSize: 9.5, color: ink, lineHeight: 1.45, paddingTop: 44, paddingBottom: 48, paddingHorizontal: 48 },
  photo: { position: "absolute", top: 44, right: 48, width: 64, height: 64, borderRadius: 12 },
  name: { fontSize: 22, fontWeight: 600, letterSpacing: -0.4, lineHeight: 1.15 },
  native: { fontSize: 10, color: muted, marginTop: 2 },
  role: { fontSize: 11, fontWeight: 500, marginTop: 6 },
  contacts: { flexDirection: "row", flexWrap: "wrap", marginTop: 8, columnGap: 12, rowGap: 2 },
  contact: { fontFamily: "Geist Mono", fontSize: 8, color: muted, textDecoration: "none" },
  summary: { marginTop: 12, color: ink, maxWidth: 470 },
  section: { marginTop: 20 },
  label: { fontFamily: "Geist Mono", fontSize: 7.5, color: faint, textTransform: "uppercase", letterSpacing: 0.8, paddingBottom: 5, borderBottomWidth: 0.6, borderBottomColor: line, marginBottom: 8 },
  item: { marginBottom: 10 },
  itemHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  itemTitle: { fontSize: 10.5, fontWeight: 600, flexShrink: 1, paddingRight: 12 },
  itemYears: { fontFamily: "Geist Mono", fontSize: 8, color: muted },
  itemMeta: { color: muted, marginTop: 1 },
  itemBody: { marginTop: 3 },
  stack: { fontFamily: "Geist Mono", fontSize: 7.5, color: muted, marginTop: 3 },
  link: { fontFamily: "Geist Mono", fontSize: 7.5, color: muted, textDecoration: "none" },
  links: { flexDirection: "row", columnGap: 10, marginTop: 2 },
  skillRow: { flexDirection: "row", marginBottom: 3 },
  skillLabel: { width: 78, color: muted },
  skillItems: { flex: 1 },
  footer: { position: "absolute", top: 806, left: 48, right: 48, textAlign: "right", fontFamily: "Geist Mono", fontSize: 7, color: faint },
});

const bare = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

async function CvDocument(locale: Locale) {
  const t = ui[locale].cv;
  const { profile, hero, cv } = getSite(locale);
  const projects = await getProjects(locale);
  const experience = sortedExperience(locale);
  const home = absUrl(localePath(locale, "/"));
  const jobs = experience.filter((e) => e.kind === "job");
  const other = experience.filter((e) => e.kind !== "job");

  const contacts = [
    profile.email && { label: profile.email, href: `mailto:${profile.email}` },
    { label: bare(home), href: home },
    githubUrl && { label: bare(githubUrl), href: githubUrl },
    profile.linkedin && { label: bare(profile.linkedin), href: profile.linkedin },
    profile.location && { label: profile.location },
  ].filter(Boolean) as { label: string; href?: string }[];

  // A small JPEG keeps the PDF light; the source photo is a large PNG.
  const photo = avatarFile
    ? await sharp(avatarFile).resize(256, 256, { fit: "cover" }).flatten({ background: "#ffffff" }).jpeg({ quality: 85 }).toBuffer()
    : undefined;

  return (
    <Document title={`${profile.name} · CV`} author={profile.name} subject={profile.role} language={locale} creator={SITE_URL} producer={SITE_URL}>
      <Page size="A4" style={s.page}>
        {photo && <Image style={s.photo} src={{ data: photo, format: "jpg" }} />}
        <Text style={s.name}>{profile.name}</Text>
        {profile.nativeName && <Text style={s.native}>{profile.nativeName}</Text>}
        <Text style={s.role}>{profile.role}</Text>
        <View style={s.contacts}>
          {contacts.map((c) =>
            c.href ? (
              <Link key={c.label} src={c.href} style={s.contact}>
                {c.label}
              </Link>
            ) : (
              <Text key={c.label} style={s.contact}>
                {c.label}
              </Text>
            ),
          )}
        </View>
        <Text style={s.summary}>{cv.summary || hero.intro}</Text>

        {jobs.length > 0 && (
          <View style={s.section}>
            <Text style={s.label}>{t.experience}</Text>
            {jobs.map((e) => (
              <View key={e.title + e.start} style={s.item} wrap={false}>
                <View style={s.itemHead}>
                  <Text style={s.itemTitle}>{e.title}</Text>
                  <Text style={s.itemYears}>{experienceYears(e).replace(/—$/, `— ${t.now}`)}</Text>
                </View>
                <Text style={s.itemMeta}>
                  {[e.role, e.region, e.teamSize && t.teamOf(e.teamSize)].filter(Boolean).join(" · ")}
                </Text>
                {e.detail && <Text style={s.itemBody}>{e.detail}</Text>}
                {e.stack.length > 0 && <Text style={s.stack}>{e.stack.join(" · ")}</Text>}
              </View>
            ))}
          </View>
        )}

        {projects.length > 0 && (
          <View style={s.section}>
            <Text style={s.label}>{t.selectedWork}</Text>
            {projects.map((p) => {
              const d = p.data;
              const links = [
                { label: t.caseStudy, href: absUrl(projectPath(p, locale)) },
                d.live && { label: bare(d.live), href: d.live },
                d.repo && { label: bare(d.repo), href: d.repo },
              ].filter(Boolean) as { label: string; href: string }[];
              return (
                <View key={p.id} style={s.item} wrap={false}>
                  <View style={s.itemHead}>
                    <Text style={s.itemTitle}>
                      {d.title}
                      {d.role ? <Text style={{ fontWeight: 400, color: muted }}>{` · ${d.role}`}</Text> : null}
                    </Text>
                    <Text style={s.itemYears}>{projectYears(d, locale)}</Text>
                  </View>
                  <Text style={s.itemBody}>{d.summary}</Text>
                  {d.stack.length > 0 && <Text style={s.stack}>{d.stack.join(" · ")}</Text>}
                  <View style={s.links}>
                    {links.map((l) => (
                      <Link key={l.href} src={l.href} style={s.link}>
                        {l.label} ↗
                      </Link>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {cv.skills.length > 0 && (
          <View style={s.section} wrap={false}>
            <Text style={s.label}>{t.skills}</Text>
            {cv.skills
              .filter((g) => g.items.length)
              .map((g) => (
                <View key={g.label} style={s.skillRow}>
                  <Text style={s.skillLabel}>{g.label}</Text>
                  <Text style={s.skillItems}>{g.items.join(", ")}</Text>
                </View>
              ))}
          </View>
        )}

        {cv.education.length > 0 && (
          <View style={s.section} wrap={false}>
            <Text style={s.label}>{t.education}</Text>
            {cv.education.map((e) => (
              <View key={e.school} style={s.itemHead}>
                <Text style={s.itemTitle}>
                  {e.school}
                  {e.degree ? <Text style={{ fontWeight: 400, color: muted }}>{` · ${e.degree}`}</Text> : null}
                </Text>
                <Text style={s.itemYears}>{[e.start, e.end].filter(Boolean).join("–")}</Text>
              </View>
            ))}
          </View>
        )}

        {other.length > 0 && (
          <View style={s.section} wrap={false}>
            <Text style={s.label}>{t.other}</Text>
            {other.map((e) => (
              <View key={e.title + e.start} style={[s.itemHead, { marginBottom: 3 }]}>
                <Text style={{ flexShrink: 1, paddingRight: 12 }}>
                  {e.title}
                  {e.role ? <Text style={{ color: muted }}>{` · ${e.role}`}</Text> : null}
                </Text>
                <Text style={s.itemYears}>{experienceYears(e)}</Text>
              </View>
            ))}
          </View>
        )}

        <Text
          style={s.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            `${profile.name} · ${bare(home)} · ${CURRENT_YEAR}      ${pageNumber} / ${totalPages}`
          }
        />
      </Page>
    </Document>
  );
}

export async function renderCv(locale: Locale = "en"): Promise<Buffer> {
  registerFonts();
  return renderToBuffer(await CvDocument(locale));
}
