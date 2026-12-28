import React from "react";
import { Heart, Landmark, Mail, MapPin, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { CONFIG } from "../data/config";
import { DonateButton, PageShell, SectionIntro } from "../components/ui";
import { useLanguage } from "../context/language-context";
import templeImage from "../assets/temple/temple.jpeg";

export default function About({ onDonate }) {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  const copy = isHindi
    ? {
        title: "हमारा मंदिर",
        subtitle: "प्रार्थना, सीखने, सामुदायिक सेवा और विरासत का जीवंत स्थान।",
        eyebrow: "सांस्कृतिक विरासत",
        heritageTitle: "पूजा के लिए पवित्र स्थान। समुदाय से निरंतर सेवा।",
        heritageCopy:
          "मंदिर जीर्णोद्धार, नित्य पूजा-अर्चना, अन्नदान और जनकल्याण को सहयोग देने वाले सार्वजनिक चैरिटेबल ट्रस्ट से जुड़ा यह स्थल श्रद्धा और सेवा की निरंतर परंपरा का प्रतीक है।",
        stewardship: "मंदिर संरक्षण",
        stewardshipCopy: "मंदिर की पवित्र संरचना और पूजा स्थान की देखभाल।",
        care: "सामुदायिक सेवा",
        careCopy: "अन्नदान और सार्वजनिक भलाई के कार्यक्रमों का समर्थन।",
        continuity: "परंपरा की निरंतरता",
        continuityCopy: "दैनिक पूजा और शिक्षण परंपरा को बनाए रखने में सहयोग।",
        trustTitle: "ट्रस्ट विवरण",
        visitTitle: "मंदिर आने से पहले",
        visitCopy: "दर्शन या विशेष पूजा के समय की पुष्टि करने के लिए संपर्क पृष्ठ देखें।",
        address: "पता",
        email: "ईमेल",
        ctaEyebrow: "मंदिर सेवा",
        ctaTitle: "मंदिर और समुदाय की सेवा में सहयोग करें",
        ctaCopy: "जीर्णोद्धार, अन्नदान और पवित्र स्थानों के संरक्षण में हिस्सा लें।",
        visitLink: "दर्शन और संपर्क",
        sevaLink: "सेवा के विकल्प देखें",
      }
    : {
        title: "Our Temple",
        subtitle: "A living place of prayer, learning, community and heritage — carried forward through everyday acts of seva.",
        eyebrow: "A living tradition",
        heritageTitle: "Built for worship. Sustained by community.",
        heritageCopy:
          "This temple and its public charitable trust support Mandir Jirnoddhar, daily worship, community Annadaan and public welfare through shared acts of care.",
        stewardship: "Heritage stewardship",
        stewardshipCopy: "Preserve the sacred structure and ritual spaces with care.",
        care: "Community care",
        careCopy: "Support Annadaan and community welfare activities.",
        continuity: "Tradition & continuity",
        continuityCopy: "Help sustain daily worship and traditional learning.",
        trustTitle: "Trust at a glance",
        visitTitle: "Before you visit",
        visitCopy: "Please check the contact page for the latest darshan and visitor information.",
        address: "Address",
        email: "Email",
        ctaEyebrow: "Temple seva",
        ctaTitle: "Support the temple and community",
        ctaCopy: "Take part in restoration, Annadaan and the care of sacred spaces.",
        visitLink: "Visit & contact",
        sevaLink: "Explore seva priorities",
      };

  return (
    <PageShell
      title={copy.title}
      subtitle={copy.subtitle}
    >
      <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-start">
        <div className="overflow-hidden rounded-[2rem] bg-[#3f1b10] shadow-[0_18px_50px_rgba(68,32,22,.12)]">
          <img
            src={templeImage}
            alt={isHindi ? "मंदिर का दृश्य" : "Temple view"}
            className="h-[300px] w-full object-cover sm:h-[420px] lg:h-[520px]"
          />
        </div>
        <div>
          <SectionIntro
            eyebrow={copy.eyebrow}
            title={copy.heritageTitle}
            copy={copy.heritageCopy}
          />
          <div className="mt-8 grid gap-4">
            <div className="rounded-2xl border border-[#eadfcf] bg-white p-5">
              <div className="flex items-center gap-3">
                <Landmark className="text-[#9b5d25]" />
                <div className="font-semibold">{copy.stewardship}</div>
              </div>
              <p className="mt-2 text-sm leading-7 text-[#756154]">{copy.stewardshipCopy}</p>
            </div>
            <div className="rounded-2xl border border-[#eadfcf] bg-white p-5">
              <div className="flex items-center gap-3">
                <Heart className="text-[#9b5d25]" />
                <div className="font-semibold">{copy.care}</div>
              </div>
              <p className="mt-2 text-sm leading-7 text-[#756154]">{copy.careCopy}</p>
            </div>
            <div className="rounded-2xl border border-[#eadfcf] bg-white p-5">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-[#9b5d25]" />
                <div className="font-semibold">{copy.continuity}</div>
              </div>
              <p className="mt-2 text-sm leading-7 text-[#756154]">{copy.continuityCopy}</p>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-14 grid gap-5 lg:grid-cols-[1fr_.8fr]">
        <div className="rounded-[2rem] border border-[#eadfcf] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3 font-serif text-2xl font-semibold text-[#4b2416]">
            <ShieldCheck className="text-[#9b5d25]" />
            {copy.trustTitle}
          </div>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-bold text-[#806c5c]">{isHindi ? "ट्रस्ट पंजीकरण" : "Trust registration"}</dt>
              <dd className="mt-1 text-[#705e50]">117/4/5/2026</dd>
            </div>
            <div>
              <dt className="font-bold text-[#806c5c]">PAN</dt>
              <dd className="mt-1 text-[#705e50]">{CONFIG.eightyG.pan}</dd>
            </div>
            <div>
              <dt className="font-bold text-[#806c5c]">{isHindi ? "12A पंजीकरण" : "12A registration"}</dt>
              <dd className="mt-1 text-[#705e50]">AALTM3858ME20261</dd>
            </div>
            <div>
              <dt className="font-bold text-[#806c5c]">{isHindi ? "80G अनुमोदन" : "80G approval"}</dt>
              <dd className="mt-1 text-[#705e50]">{CONFIG.eightyG.registrationNumber}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[2rem] bg-[#4b1b0d] p-6 text-white sm:p-8">
          <div className="font-serif text-2xl font-semibold">{copy.visitTitle}</div>
          <p className="mt-3 text-sm leading-7 text-amber-50/75">{copy.visitCopy}</p>
          <div className="mt-5 space-y-4 text-sm">
            <div className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-amber-200" />
              <div>
                <div className="font-bold">{copy.address}</div>
                <div className="mt-1 text-amber-50/70">{CONFIG.address}</div>
              </div>
            </div>
            <div className="flex gap-3">
              <Mail size={18} className="mt-0.5 shrink-0 text-amber-200" />
              <div>
                <div className="font-bold">{copy.email}</div>
                <a className="mt-1 block break-all text-amber-50/70 underline-offset-4 hover:underline" href={`mailto:${CONFIG.contactEmail}`}>
                  {CONFIG.contactEmail}
                </a>
              </div>
            </div>
          </div>
          <Link to="/contact" className="mt-6 inline-flex rounded-full border border-white/25 px-5 py-3 text-sm font-bold hover:bg-white/10">
            {copy.visitLink}
          </Link>
        </div>
      </section>

      <section className="mt-14 grid gap-6 rounded-[2rem] border border-[#eadfcf] bg-[#fffaf2] p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#9b5d25]">{copy.ctaEyebrow}</div>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#4b2416]">{copy.ctaTitle}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#705e50]">{copy.ctaCopy}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <DonateButton onClick={onDonate} full />
          <Link to="/seva" className="inline-flex items-center justify-center rounded-full border border-[#d9c7af] px-5 py-3 text-sm font-bold text-[#7e300d]">
            {copy.sevaLink}
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
