// Ikon untuk pil Skills — dipakai di halaman depan & dashboard (/zaga/skills).
// Kolom `icon` di tabel `skills` diisi salah satu kunci di ICONS.
// Kalau kuncinya tidak ada di sini, dianggap "slug" dari simpleicons.org (mis. "docker", "mongodb").
import { FaJava } from "react-icons/fa";
import {
  SiHtml5,
  SiCss3,
  SiJavascript,
  SiPhp,
  SiReact,
  SiNextdotjs,
  SiUnity,
  SiLaravel,
  SiTailwindcss,
  SiFigma,
  SiCanva,
  SiAdobeaftereffects,
  SiAdobepremierepro,
  SiAdobephotoshop,
  SiPython,
  SiFlutter,
  SiTensorflow,
  SiPytorch,
  SiOpencv,
} from "react-icons/si";
import { TbReportSearch, TbBulb, TbPresentation, TbLayoutBoard, TbStar } from "react-icons/tb";
import { MdOutlineMenuBook } from "react-icons/md";

export const ICONS = {
  html: SiHtml5,
  css: SiCss3,
  javascript: SiJavascript,
  php: SiPhp,
  java: FaJava,
  python: SiPython,
  react: SiReact,
  nextjs: SiNextdotjs,
  laravel: SiLaravel,
  flutter: SiFlutter,
  tailwind: SiTailwindcss,
  figma: SiFigma,
  canva: SiCanva,
  aftereffects: SiAdobeaftereffects,
  premiere: SiAdobepremierepro,
  photoshop: SiAdobephotoshop,
  unity: SiUnity,
  tensorflow: SiTensorflow,
  pytorch: SiPytorch,
  opencv: SiOpencv,
  research: TbReportSearch,
  idea: TbBulb,
  book: MdOutlineMenuBook,
  board: TbLayoutBoard,
  presentation: TbPresentation,
  star: TbStar,
};

/** Ikon skill: dari daftar ICONS, atau ikon simpleicons.org yang diwarnai lewat CSS mask. */
export function SkillIcon({ icon, size = 17, className = "", style }) {
  const key = (icon || "").trim().toLowerCase();
  const Icon = ICONS[key];
  if (Icon) return <Icon size={size} className={className} style={style} />;
  if (!key) return <TbStar size={size} className={className} style={style} />;
  const url = `url(https://cdn.simpleicons.org/${encodeURIComponent(key)})`;
  return (
    <span
      aria-hidden
      className={`inline-block bg-current ${className}`}
      style={{
        width: size,
        height: size,
        WebkitMask: `${url} center / contain no-repeat`,
        mask: `${url} center / contain no-repeat`,
        ...style,
      }}
    />
  );
}

// Isi bawaan — dipakai kalau tabel `skills` belum ada / masih kosong.
// row_index: baris ke-berapa (1–3), color: warna asli ikon saat di-hover.
export const DEFAULT_SKILLS = [
  ["HTML", "html", "#E34F26", 1],
  ["CSS", "css", "#1572B6", 1],
  ["JavaScript", "javascript", "#F7DF1E", 1],
  ["PHP", "php", "#777BB4", 1],
  ["Java", "java", "#F89820", 1],
  ["Python", "python", "#FFD43B", 1],
  ["React JS", "react", "#61DAFB", 1],
  ["Next JS", "nextjs", "#FFFFFF", 1],
  ["Laravel", "laravel", "#FF2D20", 1],
  ["Flutter", "flutter", "#54C5F8", 1],
  ["Tailwind", "tailwind", "#38BDF8", 2],
  ["Figma", "figma", "#F24E1E", 2],
  ["Canva", "canva", "#00C4CC", 2],
  ["After Effects", "aftereffects", "#9999FF", 2],
  ["Premiere Pro", "premiere", "#9999FF", 2],
  ["Photoshop", "photoshop", "#31A8FF", 2],
  ["Unity", "unity", "#FFFFFF", 2],
  ["TensorFlow", "tensorflow", "#FF6F00", 2],
  ["PyTorch", "pytorch", "#EE4C2C", 2],
  ["OpenCV", "opencv", "#5C3EE8", 2],
  ["Research", "research", "#FBBF24", 3],
  ["Critical Thinking", "idea", "#FACC15", 3],
  ["Scientific Writing", "book", "#A5B4FC", 3],
  ["Business Model Canvas", "board", "#34D399", 3],
  ["Pitching", "presentation", "#F472B6", 3],
].map(([name, icon, color, row_index], i) => ({ name, icon, color, row_index, sort: i + 1 }));

/** Kelompokkan skill per baris (1–3), urut berdasarkan `sort`. */
export function groupSkills(list) {
  const rows = [[], [], []];
  [...list]
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .forEach((s) => {
      const r = Math.min(3, Math.max(1, Number(s.row_index) || 1)) - 1;
      rows[r].push(s);
    });
  return rows.filter((r) => r.length);
}
