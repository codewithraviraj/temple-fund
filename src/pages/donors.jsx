import React from "react";
import { useSearchParams } from "react-router-dom";
import DonorWall from "../components/donor-wall";
import { useLanguage } from "../context/language-context";

export default function Donors() {
  const { language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPage = Number.parseInt(searchParams.get("page") || "1", 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const changePage = (nextPage) => {
    setSearchParams(nextPage <= 1 ? {} : { page: String(nextPage) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mb-8 max-w-3xl">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9b5d25]">
          {language === "hi" ? "सत्यापित दान" : "Verified Donations"}
        </div>
        <h1 className="mt-3 font-serif text-5xl font-semibold text-[#4b2416]">
          {language === "hi" ? "हमारे दाता" : "Our Donors"}
        </h1>
        <p className="mt-4 text-lg leading-8 text-[#746255]">
          {language === "hi"
            ? "दान केवल सत्यापित भुगतान ही शामिल किए जाते हैं। नाम और विवरण केवल दाता की सहमति से सार्वजनिक किए जाते हैं।"
            : "Only verified payments appear here. Names and details are public only when the donor explicitly opts in."}
        </p>
      </div>
      <DonorWall page={page} onPageChange={changePage} />
    </main>
  );
}
