/* ==========================================================================
   PORTFOLIO DATA: the one file to edit for content.
   Everything here comes from the previous portfolio. Images are NOT bundled:
   drop them into /public (see README.md) using the same paths used below.
   ========================================================================== */

export const profile = {
  name: "Kush Pandit",
  logo: "Kush",
  role: "Full Stack Developer",
  location: "Gandhidham, Gujarat", // profile.portrait
  email: "kushpandit68775@gmail.com",
  resumeUrl: "/developer-kush-resume.pdf",
  resumeFileName: "Kush-Pandit-Resume.pdf",
  /* picture that falls onto the About "desk" (shown in black and white) */
  portrait: "/profilepic.png",
  /* small picture inside the hero headline pill (shown in black and white) */
  heroPill: "/heroback.jpg",
};

/* id picks the icon (see components/icons.jsx): github, linkedin, instagram, x, codepen, coffee */
export const socials = [
  { id: "github", label: "GitHub", href: "https://github.com/Kushdeveloper68" },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/kushdeveloper",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/kushdev.js",
  },
  { id: "x", label: "X", href: "https://x.com/kushdeveloper68" },
];

/* Navbar links. Ids match the section ids in App.jsx. */
export const navLinks = [
  { href: "#work", label: "Work" },
  { href: "#skills", label: "Skills" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

/* ---------- Projects ----------
   The collage shows 6 cards. `featured: true` ones are used, in this order.
   img = card photo (put the file in /public/projectImage). Link = live || repo. */
export const projects = [
  {
    title: "Virtual Science Lab",
    year: "2026",
    img: "/projectImage/sciencelab.webp",
    live: "https://kushdeveloper68.github.io/sciencelab/",
    repo: "https://github.com/Kushdeveloper68/sciencelab",
    featured: true,
  },
  {
    title: "EventCure",
    year: "2026",
    img: "/projectImage/eventcure.png",
    live: "https://eventcure.in/",
    repo: "https://github.com/Kushdeveloper68/event-hospitality-platform",
    featured: true,
  },
  {
    title: "Toolify",
    year: "2026",
    img: "/projectImage/toolify.webp",
    live: "https://kushdeveloper68.github.io/toolify/",
    repo: "https://github.com/Kushdeveloper68/toolify",
    featured: true,
  },
  {
    title: "DMLoop",
    year: "2026",
    img: "/projectImage/DMloop.png",
    repo: "https://github.com/Kushdeveloper68/commently",
    featured: true,
  },
  {
    title: "StyleForge",
    year: "2025",
    img: "/projectImage/styleforge.png",
    repo: "https://github.com/Kushdeveloper68/StyleForge",
    featured: true,
  },
  {
    title: "This portfolio",
    year: "2026",
    img: "/projectImage/portfolio.png",
    repo: "https://github.com/Kushdeveloper68/My-portfolio",
    featured: true,
  },
  /* not in the collage (it only has 6 slots); flip `featured` to swap one in */
  {
    title: "Social Media Web App",
    year: "2024",
    img: "/projectImage/landing-desktopSocialmeida.webp",
    repo: "https://github.com/Kushdeveloper68/CodeAlpha_Social-media",
    featured: false,
  },
  {
    title: "E-Commerce Platform",
    year: "2024",
    img: "/projectImage/e-commerce2.webp",
    repo: "https://github.com/Kushdeveloper68/CodeAlpha_Simplee-commerceStore",
    featured: false,
  },
];

/* ---------- Skills ----------
   items: [skillicons.dev id, label]. A missing icon falls back to the label's first two letters. */
export const skillGroups = [
  {
    name: "Frontend",
    em: "interfaces",
    d: "Fast, accessible interfaces with a strong eye for motion and detail.",
    items: [
      ["react", "React"],
      ["js", "JavaScript"],
      ["ts", "TypeScript"],
      ["nextjs", "Next.js"],
      ["html", "HTML5"],
      ["css", "CSS3"],
      ["tailwind", "Tailwind CSS"],
      ["vite", "Vite"],
      ["threejs", "Three.js"],
      ["redux", "Redux"],
      ["codepen", "CodePen"],
    ],
  },
  {
    name: "Backend & Data",
    em: "systems",
    d: "APIs, auth and databases that stay simple to reason about as they grow.",
    items: [
      ["nodejs", "Node.js"],
      ["express", "Express.js"],
      ["mongodb", "MongoDB"],
      ["mysql", "MySQL"],
      ["postgres", "PostgreSQL"],
      ["firebase", "Firebase"],
      ["py", "Python"],
      ["c", "C"],
      ["graphql", "GraphQL"],
    ],
  },
  {
    name: "Tools & Workflow",
    em: "delivery",
    d: "Version control, testing and design tools so shipping is never the scary part.",
    items: [
      ["git", "Git"],
      ["github", "GitHub"],
      ["vscode", "VS Code"],
      ["postman", "Postman"],
      ["figma", "Figma"],
      ["kali", "Kali Linux"],
      ["bash", "Bash"],
      ["npm", "npm"],
      ["powershell", "PowerShell"],
    ],
  },
  {
    name: "DevOps & Cloud",
    em: "infrastructure",
    d: "Deploy, operate and scale applications across modern infrastructure and cloud platforms.",
    items: [
      ["docker", "Docker"],
      ["kubernetes", "Kubernetes"],
      ["linux", "Linux"],
      ["nginx", "Nginx"],
      ["gcp", "Google Cloud"],
      ["vercel", "Vercel"],
    ],
  },
];

/* ---------- Services ----------
   Exactly five: the scroll timeline in the Services section is built for five.
   w = big word, s = small italic line, desc may contain <b>..</b>. */
export const services = [
  {
    w: "Frontend",
    s: "development",
    desc: "Pixel-perfect, responsive UIs built with <b>React, Tailwind CSS</b>, and modern animation libraries. Fast, accessible, and visually stunning.",
  },
  {
    w: "Backend",
    s: "development",
    desc: "Scalable <b>REST APIs, authentication flows</b>, database design, and server-side logic using Node.js, Express, and MongoDB.",
  },
  {
    w: "UI/UX",
    s: "design",
    desc: "Clean, modern interface design with <b>Figma</b>. From wireframes to high-fidelity prototypes with a focus on user experience.",
  },
  {
    w: "API",
    s: "integration",
    desc: "Seamless <b>third-party API integrations</b> — payment gateways, social auth, maps, cloud storage, and more.",
  },
  {
    w: "Full Stack",
    s: "web apps",
    desc: "End-to-end <b>MERN stack applications</b> — from database schema to polished UI — designed and deployed for real users.",
  },
];

/* ---------- Journey ----------
   Five chapters (from Experience). lines = the heading poured out of ink, f = 'serif' | 'sans',
   t = the caption, imgs = photos that grow out of the cursor (swap for your own: '/journey/laptop.jpg').
   Empty / failing images fall back to grainy placeholders. */
const U = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=75`;
export const chapters = [
  {
    lines: ["hello,", "world"],
    f: "serif",
    t: "Sep 2023. HTML, CSS and JavaScript: first layouts, first small projects, a strong frontend foundation.",
    imgs: [
      U("1498050108023-c5249f4df085"),
      U("1516321318423-f06f85e504b3"),
      U("1484417894907-623942c8ee29"),
      U("1488590088325-68d22e88e0e0"),
    ],
  },
  {
    lines: ["full", "stack"],
    f: "sans",
    t: "2024 – 2025. Into the backend: REST APIs, auth, database design and full apps with Node.js and MongoDB.",
    imgs: [
      U("1461749280684-dccba630e2f6"),
      U("1555066931-4365d14bab8c"),
      U("1515879218367-8466d910aaa4"),
      U("1504639725590-34d0984388bd"),
    ],
  },
  {
    lines: ["MERN", "intern"],
    f: "serif",
    t: "Nov 2025. MERN Stack Intern at CodeAlpha & Codec Technologies, shipping real e-commerce and social apps.",
    imgs: [
      U("1517694712202-14dd9538aa97"),
      U("1526379095098-d400fd0bf935"),
      U("1455390582262-044cdead277a"),
      U("1516321318423-f06f85e504b3"),
    ],
  },
  {
    lines: ["still", "studying"],
    f: "sans",
    t: "2025 – now. Diploma in Computer Engineering at Government Polytechnic Bhuj, while still shipping projects.",
    imgs: [
      U("1504639725590-34d0984388bd"),
      U("1515879218367-8466d910aaa4"),
      U("1461749280684-dccba630e2f6"),
      U("1455390582262-044cdead277a"),
    ],
  },
  {
    lines: ["still", "building"],
    f: "serif",
    t: "Now. Freelance and independent full stack work: scalable backends, clean UI, real problems solved.",
    imgs: [
      U("1555066931-4365d14bab8c"),
      U("1488590088325-68d22e88e0e0"),
      U("1484417894907-623942c8ee29"),
      U("1517694712202-14dd9538aa97"),
    ],
  },
];

/* year the journey starts (drives the Rewind interlude between Projects and Journey) */
export const journeyStartYear = 2023;

/* ---------- Contact ---------- */
export const contact = {
  /* same Formspree form the old portfolio used */
  formspreeUrl: "https://formspree.io/f/meoprnge",
  /* the rolling word in "I'd like ___" */
  needs: [
    "a website",
    "a web app",
    "a UI/UX design",
    "an API integration",
    "just a chat",
  ],
  /* the reply that replaces "Dear Kush," after sending: [word, 1 = serif italic in the accent colour] */
  reply: [
    ["Kush", 1],
    ["will", 0],
    ["reply", 0],
    ["to", 0],
    ["you", 0],
    ["soon.", 1],
  ],
  /* words that follow the cursor over the free areas */
  trailWords: [
    "creative",
    "extraordinary",
    "excellent",
    "developer",
    "software",
    "design",
    "motion",
    "interface",
    "craft",
    "code",
    "pixels",
    "ideas",
    "build",
    "ship",
    "full-stack",
    "react",
    "node",
    "systems",
    "detail",
    "clean",
    "minimal",
    "smooth",
    "bold",
    "curious",
    "thoughtful",
    "scalable",
    "elegant",
    "responsive",
    "performance",
    "experience",
    "product",
    "solutions",
    "innovation",
    "passion",
    "quality",
    "logic",
  ],
  /* how long the two ink drops take to fill the screen (ms). Bigger = slower */
  inkMs: 6000,
};
