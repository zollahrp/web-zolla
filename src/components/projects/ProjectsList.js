"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { useRouter } from "next/navigation";
import { useLocale, useT, localHref, pick, translateDate, translateCategory } from "@/lib/i18n";
import {
  FaReact,
  FaFigma,
  FaHtml5,
  FaCss3Alt,
  FaJsSquare,
  FaNode,
} from "react-icons/fa";
import { SiNextdotjs, SiTailwindcss } from "react-icons/si";

const iconMap = {
  react: <FaReact className="text-[#61DBFB]" size={20} />,
  figma: <FaFigma className="text-[#A259FF]" size={20} />,
  html: <FaHtml5 className="text-[#e34c26]" size={20} />,
  css: <FaCss3Alt className="text-[#264de4]" size={20} />,
  js: <FaJsSquare className="text-[#f7df1e]" size={20} />,
  next: <SiNextdotjs className="text-black" size={20} />,
  node: <FaNode className="text-[#3C873A]" size={20} />,
  tailwind: <SiTailwindcss className="text-[#38B2AC]" size={20} />,
};

const getIcon = (tech) =>
  iconMap[tech.toLowerCase()] || (
    <span className="text-sm bg-white/70 px-2 rounded-full">
      {tech.toUpperCase()}
    </span>
  );

const categories = ["Semua", "Website", "Mobile App", "UI/UX", "Tulisan"];

export default function ProjectsList({ selectedCategory, searchQuery }) {
  // const [selected, setSelected] = useState("Semua");
  const [projects, setProjects] = useState([]);
  const router = useRouter();
  const locale = useLocale();
  const t = useT();

  useEffect(() => {
    const fetchProjects = async () => {
      const res = await fetch("/api/portfolio");
      const data = await res.json();

      const parseDate = (dateString) => {
        const monthMap = {
          Januari: 0,
          Februari: 1,
          Maret: 2,
          April: 3,
          Mei: 4,
          Juni: 5,
          Juli: 6,
          Agustus: 7,
          September: 8,
          Oktober: 9,
          November: 10,
          Desember: 11,
        };

        if (!dateString) return new Date(0);

        const parts = dateString.includes("–")
          ? dateString.split("–")
          : dateString.includes("-")
            ? dateString.split("-")
            : [dateString, dateString];

        const startPart = parts[0].trim();
        const [monthStr, yearStr] = startPart.split(" ");
        const month = monthMap[monthStr];
        const year = parseInt(yearStr);

        if (isNaN(month) || isNaN(year)) return new Date(0);
        return new Date(year, month);
      };

      const sorted = data
        .filter((item) => item.date)
        .sort((a, b) => parseDate(b.date) - parseDate(a.date));

      setProjects(sorted);
    };

    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((project) => {
    const matchCategory =
      selectedCategory === "Semua" ||
      (Array.isArray(project.category)
        ? project.category.includes(selectedCategory)
        : project.category === selectedCategory);

    const keyword = (searchQuery || "").toLowerCase();

    const matchSearch =
      project.title?.toLowerCase().includes(keyword) ||
      project.desc?.toLowerCase().includes(keyword) ||
      project.title_en?.toLowerCase().includes(keyword) ||
      project.desc_en?.toLowerCase().includes(keyword) ||
      project.tech?.join(" ").toLowerCase().includes(keyword) ||
      project.category?.join(" ").toLowerCase().includes(keyword);

    return matchCategory && matchSearch;
  });

  const getIcon = (tech) =>
    iconMap[tech.toLowerCase()] || (
      <span className="text-sm bg-white/70 px-2 rounded-full">
        {tech.toUpperCase()}
      </span>
    );

  return (
    <section className="max-w-screen-md mx-auto px-6 flex flex-col gap-16 pt-0">
      {/* Filter
      <div className="flex flex-wrap justify-center gap-3">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelected(cat)}
            className={`px-4 py-2 rounded-full text-sm transition font-medium ${
              selected === cat
                ? "bg-[#FD853A] text-white"
                : "bg-gray-200 text-black hover:bg-[#FD853A]/80 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div> */}

      {/* List of Projects */}
      {filteredProjects.map((project, idx) => (
        <div
          key={project.id}
          className="flex flex-col gap-4 text-center cursor-pointer"
          onClick={() => {
            if (project.link) {
              window.open(project.link, "_blank");
            } else {
              router.push(localHref(`/projects/${project.id}`, locale));
            }
          }}
        >
          {/* Gambar (Slider) */}
          <div className="relative w-full aspect-[16/9] overflow-hidden rounded-2xl">
            <Swiper
              modules={[Pagination]}
              spaceBetween={10}
              slidesPerView={1}
              pagination={{
                clickable: true,
                el: `.swiper-pagination-${idx}`,
              }}
              className="w-full h-full"
            >
              {(project.image || []).map((img, i) => (
                <SwiperSlide key={i}>
                  <div className="relative w-full aspect-[16/9]">
                    <Image
                      src={img}
                      alt={pick(project, "title", locale)}
                      fill
                      className="object-cover"
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Icon Teknologi dalam Gambar */}
            <div className="absolute bottom-4 left-4 flex gap-2 z-10">
              {project.tech?.map((tag, i) => (
                <div
                  key={i}
                  className="bg-white/70 backdrop-blur-sm p-2 rounded-full"
                >
                  {getIcon(tag)}
                </div>
              ))}
            </div>
          </div>

          {/* Pagination Dot */}
          <div
            className={`swiper-pagination-${idx} !relative !mt-3 flex justify-center`}
          />

          {Array.isArray(project.category) && project.category.length > 0 && (
            <div className="flex flex-col items-center gap-1">
              <div className="flex flex-wrap justify-center gap-2">
                {project.category.map((cat, i) => (
                  <span
                    key={i}
                    className="bg-[#FD853A] text-white font-semibold text-sm px-3 py-1 rounded-full"
                  >
                    {translateCategory(cat, locale)}
                  </span>
                ))}
              </div>
              {/* Tanggal di bawah tag */}
              <span className="text-sm text-gray-500">{translateDate(project.date, locale)}</span>
            </div>
          )}

          {/* Judul + Icon */}
          <div className="flex justify-center items-center gap-2 mt-1">
            <h3 className="text-xl font-bold text-[#263650]">
              {pick(project, "title", locale)}
            </h3>
            <div className="bg-[#FD853A] p-2 rounded-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="white"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.25 4.75L20.25 11.75L13.25 18.75M4 11.75H20.25"
                />
              </svg>
            </div>
          </div>

          {/* Deskripsi */}
          <p className="text-sm text-gray-600 max-w-lg mx-auto">
            {pick(project, "desc", locale)}
          </p>

          <hr className="border-gray-300 mt-4" />
        </div>
      ))}

      {projects.length > 0 && filteredProjects.length === 0 && (
        <p className="text-center text-gray-500">
          {t({ id: "Tidak ada proyek yang cocok.", en: "No matching projects." })}
        </p>
      )}
    </section>
  );
}
