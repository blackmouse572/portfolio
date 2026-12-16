import { config, collection, singleton, fields } from "@keystatic/core";

// Content editing for the portfolio. Run `npm run dev` and open http://127.0.0.1:4321/keystatic.
// Years, counts and stats on the site are derived from these fields in src/lib/derive.ts,
// so there is nothing to keep in sync by hand.

const imageHint = "A path under /images/… (put the file in public/images) or a full https URL.";

const year = (label: string, description?: string) =>
  fields.integer({ label, description, validation: { min: 2000, max: 2100 } });

const projectFields = {
  title: fields.slug({ name: { label: "Title" } }),
  order: fields.integer({
    label: "Order",
    description: "Lower comes first. The featured project always leads.",
    defaultValue: 10,
  }),
  featured: fields.checkbox({ label: "Featured", description: "Shown as the large card at the top of Works." }),
  summary: fields.text({
    label: "Summary",
    multiline: true,
    description: "One paragraph, under 340 characters. Shown on the card and under the case study title.",
    validation: { length: { min: 1, max: 360 } },
  }),
  tags: fields.array(fields.text({ label: "Tag" }), {
    label: "Tags",
    description: "Up to 4. Shown in the mono font, so avoid Vietnamese tone marks here.",
    itemLabel: (p) => p.value,
    validation: { length: { max: 4 } },
  }),
  start: year("Start year"),
  end: year("End year", "Leave empty if it is ongoing or a single year."),
  ongoing: fields.checkbox({ label: "Ongoing", description: "Shows the years as “2025 — now”." }),
  role: fields.text({ label: "Role", multiline: true }),
  client: fields.text({ label: "Client", description: "Leave empty for your own products." }),
  stack: fields.array(fields.text({ label: "Technology" }), { label: "Stack", itemLabel: (p) => p.value }),
  repo: fields.url({ label: "Repository URL" }),
  live: fields.url({ label: "Live URL" }),
  contributors: fields.integer({ label: "Contributors", description: "Used for the featured project’s stat on the landing page." }),
  outcomes: fields.array(
    fields.object({
      value: fields.text({ label: "Value", description: "e.g. 9.8% → 6.4%" }),
      label: fields.text({ label: "Label", description: "e.g. fresh waste" }),
      kind: fields.select({
        label: "Kind",
        options: [
          { label: "Real result", value: "real" },
          { label: "Target", value: "target" },
          { label: "Modelled", value: "modelled" },
        ],
        defaultValue: "real",
      }),
    }),
    { label: "Results", itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value} (${p.fields.kind.value})` },
  ),
  outcomesNote: fields.text({ label: "Results note", description: "e.g. how a modelled pilot was set up." }),
  cover: fields.object(
    {
      pattern: fields.select({
        label: "Background",
        options: [
          { label: "Mesh", value: "mesh" },
          { label: "Dither", value: "dither" },
          { label: "ASCII", value: "ascii" },
          { label: "Grid", value: "grid" },
        ],
        defaultValue: "mesh",
      }),
      layout: fields.select({
        label: "Layout",
        options: [
          { label: "Screen", value: "screen" },
          { label: "Screen + phone", value: "screen-phone" },
          { label: "Screen + stats", value: "screen-stats" },
          { label: "Agent chat scene", value: "agent-chat" },
        ],
        defaultValue: "screen",
      }),
      windowTitle: fields.text({ label: "Window title", description: "Mono font: avoid tone marks like ễ, ấ, ạ." }),
      windowMeta: fields.text({ label: "Window meta" }),
      screen: fields.text({ label: "Desktop screenshot", description: `16:10, at least 1600×1000. ${imageHint}` }),
      screenAlt: fields.text({ label: "Desktop screenshot alt text" }),
      focus: fields.select({
        label: "Crop focus",
        options: [
          { label: "Left", value: "left" },
          { label: "Center", value: "center" },
          { label: "Right", value: "right" },
        ],
        defaultValue: "center",
      }),
      zoom: fields.select({
        label: "Crop zoom",
        options: [
          { label: "100%", value: "100" },
          { label: "120%", value: "120" },
          { label: "130%", value: "130" },
        ],
        defaultValue: "100",
      }),
      phone: fields.text({ label: "Phone screenshot", description: `Portrait, 390 wide. ${imageHint}` }),
      phoneAlt: fields.text({ label: "Phone screenshot alt text" }),
      phoneSide: fields.select({
        label: "Phone side",
        options: [
          { label: "Left", value: "left" },
          { label: "Right", value: "right" },
        ],
        defaultValue: "left",
      }),
      chat: fields.object(
        {
          channel: fields.text({ label: "Channel line" }),
          badge: fields.text({ label: "Badge" }),
          customer: fields.text({ label: "Customer message" }),
          reply: fields.text({ label: "Agent reply", multiline: true }),
          footLeft: fields.text({ label: "Footer left" }),
          footRight: fields.text({ label: "Footer right" }),
          toolCalls: fields.array(
            fields.object({
              icon: fields.select({
                label: "Icon",
                options: [
                  { label: "Cube", value: "cube" },
                  { label: "Cart", value: "cart" },
                  { label: "Box", value: "box" },
                  { label: "Person", value: "person" },
                  { label: "Check", value: "check" },
                ],
                defaultValue: "check",
              }),
              text: fields.text({ label: "Call" }),
              meta: fields.text({ label: "Meta" }),
              state: fields.select({
                label: "State",
                options: [
                  { label: "Done", value: "done" },
                  { label: "Active", value: "active" },
                  { label: "Queued", value: "queued" },
                ],
                defaultValue: "done",
              }),
            }),
            { label: "Tool calls", itemLabel: (p) => p.fields.text.value },
          ),
        },
        { label: "Agent chat scene (only for that layout)" },
      ),
    },
    { label: "Cover" },
  ),
  body: fields.markdoc({
    label: "Case study",
    extension: "md",
    description: "Each ## heading becomes an entry in “On this page”. Add screenshots as ![alt](src \"caption\").",
    options: {
      image: { directory: "public/images/projects", publicPath: "/images/projects/" },
    },
  }),
};

const experienceFields = {
  entries: fields.array(
    fields.object({
      title: fields.text({ label: "Title", description: "e.g. US visa application platform" }),
      kind: fields.select({
        label: "Kind",
        options: [
          { label: "Job", value: "job" },
          { label: "Award", value: "award" },
          { label: "Community", value: "community" },
        ],
        defaultValue: "job",
      }),
      role: fields.text({ label: "Your role", description: "e.g. Developer" }),
      region: fields.text({ label: "Region", description: "e.g. US, Japan, Worldwide" }),
      start: fields.text({ label: "Start (YYYY-MM)", validation: { length: { min: 4 } } }),
      end: fields.text({ label: "End (YYYY-MM)", description: "Leave empty if you still work there." }),
      stack: fields.array(fields.text({ label: "Technology" }), { label: "Stack", itemLabel: (p) => p.value }),
      detail: fields.text({ label: "Detail", description: "Shown instead of the stack, e.g. Hackathon or Core team." }),
      teamSize: fields.integer({ label: "Team size" }),
      url: fields.url({ label: "Link" }),
    }),
    { label: "Entries", itemLabel: (p) => `${p.fields.start.value} · ${p.fields.title.value}` },
  ),
};

const siteFields = {
  profile: fields.object(
    {
      name: fields.text({ label: "Name" }),
      nativeName: fields.text({ label: "Native name" }),
      initials: fields.text({ label: "Monogram initials", description: "Shown when there is no photo." }),
      avatar: fields.image({
        label: "Photo",
        description: "A square head-and-shoulders photo, at least 512 px. Replaces the monogram in the nav, cards, booking card and CV. The English value is used on both languages.",
        directory: "src/assets/profile",
        publicPath: "/src/assets/profile/",
      }),
      role: fields.text({ label: "Role" }),
      location: fields.text({ label: "Location" }),
      timezone: fields.text({ label: "Time zone (IANA)", defaultValue: "Asia/Ho_Chi_Minh" }),
      github: fields.text({ label: "GitHub username" }),
      email: fields.text({ label: "Email", description: "Empty hides the Copy email button." }),
      linkedin: fields.url({ label: "LinkedIn URL" }),
      cv: fields.text({
        label: "CV file (override)",
        description: "Leave empty to use the CV generated at build time from this content (/cv.pdf). Set a path like /files/cv.pdf in public/ to use your own file instead.",
      }),
      calLink: fields.text({
        label: "Cal.com event link",
        description: "Your Cal.com event, e.g. jaden/intro (or the full https://cal.com/jaden/intro). Picking a slot opens this event's booking pop-up. Empty falls back to an email draft.",
      }),
      available: fields.checkbox({ label: "Open to projects", defaultValue: true }),
      availableLabel: fields.text({ label: "Availability label", defaultValue: "Open to projects" }),
      workModes: fields.text({ label: "Work modes", defaultValue: "Remote · on site" }),
    },
    { label: "Profile" },
  ),
  seo: fields.object(
    {
      url: fields.url({
        label: "Site URL",
        description: "The production domain, e.g. https://example.com. Used for canonical links, the sitemap, social cards and structured data.",
        validation: { isRequired: true },
      }),
      title: fields.text({ label: "Home page title", description: "Shown in Google and browser tabs. Keep it under about 60 characters." }),
      description: fields.text({
        label: "Home page description",
        multiline: true,
        description: "Shown under the title in search results and link previews. About 150 to 160 characters.",
      }),
      keywords: fields.array(fields.text({ label: "Keyword" }), {
        label: "Keywords",
        description: "Search terms in English and Vietnamese. Used in meta tags, structured data and llms.txt.",
        itemLabel: (p) => p.value,
      }),
    },
    { label: "Search and AI" },
  ),
  hero: fields.object(
    {
      badge: fields.text({ label: "Badge" }),
      headline: fields.text({ label: "Headline" }),
      headlineMuted: fields.text({ label: "Headline, second line" }),
      intro: fields.text({ label: "Intro", multiline: true }),
      nowText: fields.text({ label: "Now", multiline: true }),
      nowDate: fields.date({ label: "Now updated" }),
      llmProviders: fields.array(fields.text({ label: "Provider" }), {
        label: "LLM providers integrated",
        itemLabel: (p) => p.value,
      }),
    },
    { label: "Landing" },
  ),
  services: fields.object(
    {
      title: fields.text({ label: "Title" }),
      description: fields.text({ label: "Description", multiline: true }),
      items: fields.array(
        fields.object({
          name: fields.text({ label: "Service", description: "e.g. AI agents and chatbots" }),
          problem: fields.text({
            label: "Problem it solves",
            multiline: true,
            description: "One sentence in the client’s words. Shown first, above the description.",
          }),
          body: fields.text({ label: "What you do", multiline: true }),
          includes: fields.array(fields.text({ label: "Item" }), {
            label: "What you get",
            description: "Two or three short items.",
            itemLabel: (p) => p.value,
            validation: { length: { max: 4 } },
          }),
          icon: fields.select({
            label: "Icon",
            description: "The English value is used on both languages.",
            options: [
              { label: "Robot", value: "face-robot" },
              { label: "Gear", value: "gear-play" },
              { label: "Code", value: "code" },
              { label: "Brush", value: "brush" },
              { label: "Chat", value: "comments" },
              { label: "Nodes", value: "nodes-right" },
              { label: "Globe", value: "globe" },
            ],
            defaultValue: "code",
          }),
          pattern: fields.select({
            label: "Background",
            description: "The English value is used on both languages.",
            options: [
              { label: "Mesh", value: "mesh" },
              { label: "Dither", value: "dither" },
              { label: "ASCII", value: "ascii" },
              { label: "Grid", value: "grid" },
            ],
            defaultValue: "mesh",
          }),
          projects: fields.array(fields.relationship({ label: "Project", collection: "projects" }), {
            label: "Proof: projects",
            description: "Case studies that show this service. The English list is used on both languages.",
            itemLabel: (p) => p.value ?? "",
            validation: { length: { max: 3 } },
          }),
        }),
        { label: "Services", itemLabel: (p) => p.fields.name.value },
      ),
    },
    { label: "Services" },
  ),
  process: fields.object(
    {
      title: fields.text({ label: "Title" }),
      description: fields.text({ label: "Description", multiline: true }),
      steps: fields.array(
        fields.object({
          title: fields.text({ label: "Title" }),
          when: fields.text({ label: "When" }),
          body: fields.text({ label: "Body", multiline: true }),
          output: fields.text({ label: "What you get" }),
        }),
        { label: "Steps (4)", itemLabel: (p) => p.fields.title.value, validation: { length: { min: 4, max: 4 } } },
      ),
      waysEyebrow: fields.text({ label: "Ways to work eyebrow" }),
      waysTitle: fields.text({ label: "Ways to work title" }),
      waysBody: fields.text({ label: "Ways to work body" }),
      included: fields.array(fields.text({ label: "Item" }), { label: "Included", itemLabel: (p) => p.value }),
    },
    { label: "How it works" },
  ),
  works: fields.object(
    {
      title: fields.text({ label: "Title" }),
      description: fields.text({ label: "Description", multiline: true }),
    },
    { label: "Works" },
  ),
  booking: fields.object(
    {
      title: fields.text({ label: "Title" }),
      description: fields.text({ label: "Description", multiline: true }),
      callTitle: fields.text({ label: "Call title" }),
      callBody: fields.text({ label: "Call description", multiline: true }),
      meeting: fields.text({ label: "Meeting tool", defaultValue: "Google Meet" }),
      durations: fields.array(fields.integer({ label: "Minutes" }), { label: "Durations", itemLabel: (p) => `${p.value} min` }),
      defaultDuration: fields.integer({ label: "Default duration", defaultValue: 30 }),
      times: fields.array(fields.text({ label: "Time (HH:MM)" }), { label: "Time slots", itemLabel: (p) => p.value }),
      workdays: fields.multiselect({
        label: "Bookable days",
        options: [
          { label: "Mon", value: "1" },
          { label: "Tue", value: "2" },
          { label: "Wed", value: "3" },
          { label: "Thu", value: "4" },
          { label: "Fri", value: "5" },
          { label: "Sat", value: "6" },
          { label: "Sun", value: "0" },
        ],
        defaultValue: ["1", "2", "3", "4", "5"],
      }),
      closingTitle: fields.text({ label: "Closing title" }),
      closingMuted: fields.text({ label: "Closing title, second line" }),
    },
    { label: "Start a project" },
  ),
  caseStudy: fields.object(
    {
      ctaTitle: fields.text({ label: "Closing card title" }),
      ctaBody: fields.text({ label: "Closing card body", multiline: true }),
    },
    { label: "Case study page" },
  ),
  cv: fields.object(
    {
      summary: fields.text({
        label: "CV summary",
        multiline: true,
        description: "The paragraph under your name on the PDF CV. Empty uses the hero intro.",
      }),
      skills: fields.array(
        fields.object({
          label: fields.text({ label: "Group", description: "e.g. Back end" }),
          items: fields.array(fields.text({ label: "Skill" }), { label: "Skills", itemLabel: (p) => p.value }),
        }),
        { label: "Skill groups", itemLabel: (p) => p.fields.label.value },
      ),
      education: fields.array(
        fields.object({
          school: fields.text({ label: "School" }),
          degree: fields.text({ label: "Degree or course" }),
          start: fields.text({ label: "Start (YYYY)" }),
          end: fields.text({ label: "End (YYYY)" }),
        }),
        { label: "Education", itemLabel: (p) => p.fields.school.value },
      ),
    },
    { label: "CV (PDF)", description: "The CV at /cv.pdf is generated from your profile, projects and experience, plus these fields." },
  ),
};

export default config({
  storage: { kind: "local" },
  ui: {
    brand: { name: "Jaden Nguyen · Portfolio" },
    navigation: {
      Work: ["projects"],
      Profile: ["experience", "site"],
      "Tiếng Việt": ["projectsVi", "experienceVi", "siteVi"],
    },
  },
  collections: {
    projects: collection({
      label: "Projects",
      slugField: "title",
      path: "src/content/projects/*",
      format: { data: "yaml", contentField: "body" },
      entryLayout: "content",
      columns: ["title", "order"],
      schema: projectFields,
    }),
    projectsVi: collection({
      label: "Dự án (tiếng Việt)",
      slugField: "title",
      path: "src/content/vi/projects/*",
      format: { data: "yaml", contentField: "body" },
      entryLayout: "content",
      columns: ["title"],
      schema: projectFields,
    }),
  },
  singletons: {
    experience: singleton({
      label: "Experience",
      path: "src/content/experience",
      format: "json",
      schema: experienceFields,
    }),
    site: singleton({
      label: "Site text",
      path: "src/content/site",
      format: "json",
      schema: siteFields,
    }),
    // The Vietnamese copies translate text only. Links, booking slots, years, stack, order and
    // images always come from the English entries (src/lib/content.ts and derive.ts), so leave
    // those as they are here. A Vietnamese project must keep the same file name as its English one.
    experienceVi: singleton({
      label: "Kinh nghiệm (tiếng Việt)",
      path: "src/content/vi/experience",
      format: "json",
      schema: experienceFields,
    }),
    siteVi: singleton({
      label: "Nội dung trang (tiếng Việt)",
      path: "src/content/vi/site",
      format: "json",
      schema: siteFields,
    }),
  },
});
