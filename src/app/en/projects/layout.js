export const metadata = {
  title: "Projects — Zolla",
  description:
    "Zolla's best projects: web apps, creative UI/UX design, mobile prototypes, and research. Explore the work of a young Indonesian developer.",
  keywords: "Zolla, Projects, Developer Portfolio, Frontend Developer Indonesia, React, Tailwind, UI UX Design, Web App, Creative Portfolio",
  authors: [{ name: "Zolla Perdana Putra Harahap" }],
  alternates: { canonical: "/en/projects", languages: { id: "/projects", en: "/en/projects" } },
};

export default function ProjectsLayoutEn({ children }) {
  return <section>{children}</section>;
}
