import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import TempleImage from "../assets/temple/temple.jpeg";
import { CONFIG } from "../data/config";
import { useLanguage } from "../context/language-context";
import { PageShell } from "../components/ui";

export default function Gallery() {
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const [filter, setFilter] = useState("All");
  const [activeIndex, setActiveIndex] = useState(null);
  const [failedImages, setFailedImages] = useState({});

  const categoryLabel = (category) => category[language] || category.en;
  const allCategoryLabel = isHindi ? "सभी" : "All";
  const categories = [
    "All",
    ...new Set(CONFIG.gallery.map((item) => categoryLabel(item.category))),
  ];
  const items = filter === "All"
    ? CONFIG.gallery
    : CONFIG.gallery.filter((item) => categoryLabel(item.category) === filter);

  const closeLightbox = () => setActiveIndex(null);
  const showPrevious = () =>
    setActiveIndex((current) =>
      current === null ? null : (current - 1 + items.length) % items.length,
    );
  const showNext = () =>
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % items.length,
    );

  useEffect(() => {
    if (activeIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex, items.length]);

  const activeItem = activeIndex === null ? null : items[activeIndex];

  return (
    <PageShell
      title={isHindi ? "गैलरी" : "Gallery"}
      subtitle={
        isHindi
          ? "मंदिर, जीर्णोद्धार और सामुदायिक सेवा की तस्वीरों का संग्रह।"
          : "A visual collection of the temple, restoration and community seva."
      }
    >
      <div className="flex flex-wrap items-center gap-2" aria-label={isHindi ? "गैलरी श्रेणी" : "Gallery categories"}>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setFilter(category)}
            aria-pressed={filter === category}
            className={`min-h-11 rounded-full px-4 py-2 text-sm font-bold ${
              filter === category
                ? "bg-[#4b1b0d] text-white"
                : "border border-[#e2d5c4] bg-white text-[#654f40] hover:border-[#b9743e]"
            }`}
          >
            {category === "All" ? allCategoryLabel : category}
          </button>
        ))}
        <span className="ml-auto text-sm text-[#806c5c]" aria-live="polite">
          {items.length} {isHindi ? "तस्वीरें" : "photos"}
        </span>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => {
          const title = item.title[language] || item.title.en;
          const description = item.description[language] || item.description.en;
          const category = categoryLabel(item.category);
          const imageSrc = item.image === "/src/assets/temple/temple.jpeg" ? TempleImage : item.image;
          const failed = failedImages[item.image];

          return (
            <figure
              key={`${item.title.en}-${index}`}
              className="group overflow-hidden rounded-[1.5rem] bg-white shadow-[0_12px_35px_rgba(75,36,22,.08)]"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                className="block w-full overflow-hidden text-left"
                aria-label={`${isHindi ? "तस्वीर देखें" : "View image"}: ${title}`}
              >
                {failed ? (
                  <div className="grid h-80 w-full place-items-center bg-[#f4eadb] text-[#806c5c]">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <ImageOff size={18} />
                      {isHindi ? "तस्वीर उपलब्ध नहीं है" : "Image unavailable"}
                    </div>
                  </div>
                ) : (
                  <img
                    src={imageSrc}
                    alt={title}
                    className="h-80 w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={() =>
                      setFailedImages((current) => ({ ...current, [item.image]: true }))
                    }
                  />
                )}
              </button>
              <figcaption className="p-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#9b5d25]">{category}</div>
                <div className="mt-2 font-serif text-2xl font-semibold">{title}</div>
                <p className="mt-2 text-sm leading-6 text-[#756154]">{description}</p>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {activeItem && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title[language] || activeItem.title.en}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white text-[#4b1b0d]"
            aria-label={isHindi ? "तस्वीर बंद करें" : "Close image"}
            autoFocus
          >
            <X size={22} />
          </button>
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrevious}
                className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-[#4b1b0d] sm:left-6"
                aria-label={isHindi ? "पिछली तस्वीर" : "Previous image"}
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={showNext}
                className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-[#4b1b0d] sm:right-6"
                aria-label={isHindi ? "अगली तस्वीर" : "Next image"}
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
          <div className="max-h-[85vh] max-w-5xl text-center">
            <img
              src={
                activeItem.image === "/src/assets/temple/temple.jpeg"
                  ? TempleImage
                  : activeItem.image
              }
              alt={activeItem.title[language] || activeItem.title.en}
              className="max-h-[70vh] max-w-full rounded-2xl object-contain"
            />
            <div className="mx-auto mt-4 max-w-2xl text-white">
              <div className="font-serif text-xl font-semibold">
                {activeItem.title[language] || activeItem.title.en}
              </div>
              <p className="mt-1 text-sm leading-6 text-white/70">
                {activeItem.description[language] || activeItem.description.en}
              </p>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
