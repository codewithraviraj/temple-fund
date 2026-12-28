import React, { Suspense, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import "./styles.css";

import SiteHeader from "./components/site-header";
import SiteFooter from "./components/site-footer";
import DonationModal from "./components/donation-modal";
import TempleChatbot from "./components/temple-chatbot";

import { LanguageProvider } from "./context/language-context";

const Home = React.lazy(() => import("./pages/home"));
const About = React.lazy(() => import("./pages/about"));
const Seva = React.lazy(() => import("./pages/seva"));
const Gallery = React.lazy(() => import("./pages/gallery"));
const Stories = React.lazy(() => import("./pages/stories"));
const Donate = React.lazy(() => import("./pages/donate"));
const Contact = React.lazy(() => import("./pages/contact"));
const Donors = React.lazy(() => import("./pages/donors"));
const Admin = React.lazy(() => import("./pages/admin"));

function App() {
  const location = useLocation();
  const [donationOpen, setDonationOpen] =
    useState(false);
  const isAdminPage = location.pathname.startsWith("/admin");

  const onDonate = () => {
    setDonationOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#fbf7ef] pb-20 text-[#2b2119] sm:pb-0">
      {!isAdminPage && <SiteHeader onDonate={onDonate} />}

      <Suspense
        fallback={
          <div
            className="grid min-h-[55vh] place-items-center"
            role="status"
            aria-busy="true"
            aria-label="Loading page"
          >
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-[#eadfcf] border-t-[#8f2d0c]" />
          </div>
        }
      >
        <Routes>
          <Route
            path="/"
            element={<Home onDonate={onDonate} />}
          />

          <Route
            path="/about"
            element={<About onDonate={onDonate} />}
          />

          <Route
            path="/seva"
            element={<Seva onDonate={onDonate} />}
          />

          <Route
            path="/gallery"
            element={<Gallery />}
          />

          <Route
            path="/stories"
            element={<Stories onDonate={onDonate} />}
          />

          <Route
            path="/donate"
            element={<Donate />}
          />

          <Route
            path="/contact"
            element={<Contact />}
          />
          <Route
            path="/donors"
            element={<Donors />}
          />
          <Route path="/admin/*" element={<Admin />} />

          <Route
            path="*"
            element={<Home onDonate={onDonate} />}
          />
        </Routes>
      </Suspense>

      {!isAdminPage && <SiteFooter onDonate={onDonate} />}

      {!isAdminPage && donationOpen && (
        <DonationModal
          onClose={() =>
            setDonationOpen(false)
          }
        />
      )}

      {!isAdminPage && !donationOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#e5d4bf] bg-[#fffaf2]/95 p-3 backdrop-blur sm:hidden">
          <button
            type="button"
            onClick={onDonate}
            className="w-full rounded-full bg-[#9c3b0d] px-5 py-3 text-sm font-bold text-white shadow-lg"
          >
            Donate with Shraddha
          </button>
        </div>
      )}

      {!isAdminPage && <TempleChatbot onDonate={onDonate} />}
    </div>
  );
}

createRoot(
  document.getElementById("root")
).render(
  <BrowserRouter>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </BrowserRouter>
);