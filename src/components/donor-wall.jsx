import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, ChevronLeft, ChevronRight, Heart, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { formatINR } from "../data/config";
import { SectionIntro } from "./ui";

export default function DonorWall({ preview = false, page = 1, onPageChange }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDonations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const limit = preview ? 4 : 10;
      const response = await fetch(`/api/donations/list?page=${page}&limit=${limit}`);
      if (!response.headers.get("content-type")?.includes("application/json")) {
        throw new Error(
          "The donor list is available on the deployed site or when running with Vercel CLI.",
        );
      }
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not load donations.");
      }
      setData(result);
    } catch (loadError) {
      console.error("Could not load donor wall:", loadError);
      setError(loadError.message || "Could not load the donor list.");
    } finally {
      setLoading(false);
    }
  }, [preview, page]);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  return (
    <section className="mt-10 rounded-4xl border border-[#eadfcf] bg-[#fffaf2] p-6 sm:p-8">
      <SectionIntro
        eyebrow="Verified donations"
        title="Seva shared by our donors"
        copy="This list includes verified payments only. Donor names appear only when they chose to make them public."
      />

      {error ? (
        <div
          role="status"
          className="mt-6 flex flex-col gap-3 rounded-xl border border-[#eadfcf] bg-white p-4 text-sm text-[#705e50] sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-center gap-2">
            <AlertCircle size={17} className="shrink-0 text-[#9b5d25]" />
            Donor updates are temporarily unavailable. Your contribution and privacy remain protected.
          </span>
          <button
            type="button"
            onClick={loadDonations}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d9c7af] px-4 py-2 font-bold text-[#7e300d]"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="mt-6" aria-live="polite" aria-label="Loading verified donations">
          <div className="grid gap-3 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <div key={item} className="h-24 animate-pulse rounded-2xl bg-[#eee1cf]" />
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-16 animate-pulse rounded-xl bg-white" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white p-5">
              <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#806c5c]">
                Verified total
              </div>
              <div className="mt-2 font-serif text-3xl font-semibold text-[#7b2d0a]">
                {formatINR(data.totalAmount)}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-5">
              <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#806c5c]">
                Confirmed donations
              </div>
              <div className="mt-2 font-serif text-3xl font-semibold text-[#7b2d0a]">
                {Number(data.donorCount).toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          <h3 className="mt-7 font-serif text-2xl font-semibold text-[#4b2416]">
            Recent public donors
          </h3>
          {data.donors.length ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {data.donors.map((donor) => (
                <li
                  key={`${donor.name}-${donor.paidAt}-${donor.amount}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#eadfcf] bg-white p-4"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Heart
                      size={16}
                      className="shrink-0 fill-current text-[#9c3b0d]"
                    />
                    <span className="truncate font-semibold text-[#35291f]">
                      {donor.name}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold text-[#7b2d0a]">
                    {formatINR(donor.amount)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 rounded-xl bg-white p-4 text-sm text-[#705e50]">
              No donors have opted in to public recognition yet. Verified
              donations are still included in the totals above.
            </p>
          )}

          {preview ? (
            <Link
              to="/donors"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#d9c7af] bg-white px-5 py-2.5 text-sm font-bold text-[#7e300d] hover:border-[#b9743e]"
            >
              View all donors
              <ChevronRight size={16} />
            </Link>
          ) : (
            <nav
              className="mt-7 flex items-center justify-between gap-4 border-t border-[#eadfcf] pt-5"
              aria-label="Donor list pagination"
            >
              <button
                type="button"
                onClick={() => onPageChange(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-2 rounded-full border border-[#d9c7af] bg-white px-4 py-2 text-sm font-bold text-[#7e300d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>
              <span className="text-sm font-semibold text-[#705e50]">
                Page {page} of {data.totalPages}
              </span>
              <button
                type="button"
                onClick={() => onPageChange(Math.min(data.totalPages, page + 1))}
                disabled={page >= data.totalPages}
                className="inline-flex items-center gap-2 rounded-full border border-[#d9c7af] bg-white px-4 py-2 text-sm font-bold text-[#7e300d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
