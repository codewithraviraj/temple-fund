import React, { useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  Landmark,
  QrCode,
  ShieldCheck,
  Sparkles,
  Utensils,
} from "lucide-react";
import { Link } from "react-router-dom";
import { CONFIG, formatINR } from "../data/config";
import DonorWall from "../components/donor-wall";
import {
  CampaignCallout,
  ExploreLink,
  ImpactDefaults,
  SectionIntro,
  TestimonialStrip,
  TrustPill,
  DonateButton,
} from "../components/ui";

import TempleImage from "../assets/temple/temple.jpeg";
import { useLanguage } from "../context/language-context";

export default function Home({ onDonate }) {
  const { language } = useLanguage();
  const [copiedField, setCopiedField] = useState("");
  const isHindi = language === "hi";

  const copyDetail = async (field, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(""), 1800);
    } catch {
      setCopiedField("");
    }
  };

  const CopyButton = ({ field, value, label }) => (
    <button
      type="button"
      onClick={() => copyDetail(field, value)}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#d9c7af] bg-white px-2.5 py-1.5 text-xs font-bold text-[#7e300d] transition hover:border-[#b9743e]"
      aria-label={`${label}: ${value}`}
    >
      {copiedField === field ? <Check size={13} /> : <Copy size={13} />}
      {copiedField === field
        ? (isHindi ? "कॉपी हो गया" : "Copied")
        : (isHindi ? "कॉपी" : "Copy")}
    </button>
  );

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(199,127,47,.16),transparent_34%),radial-gradient(circle_at_10%_30%,rgba(143,45,12,.1),transparent_35%)]" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-18 pt-14 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:pb-24 lg:pt-22">
          <div className="relative z-10 flex flex-col justify-center">
            <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-[#e6cfae] bg-[#fff9ef] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#8c5a26]">
              <Sparkles size={14} />
              {isHindi ? "मंदिर सेवा 2026" : "Mandir Seva 2026"}
            </div>
            <h1 className="font-serif text-4xl font-semibold leading-[1.08] text-[#442016] sm:text-6xl lg:text-7xl">
              {isHindi
                ? "मंदिर जीर्णोद्धार। सेवा का संकल्प।"
                : "Restore the Sanctum. Serve with Seva."}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#705f51] sm:text-lg">
              {isHindi
                ? "मंदिर जीर्णोद्धार, नित्य पूजा-अर्चना और अन्नदान को अपना सहयोग दें।"
                : "Support temple renovation, daily worship, community Annadaan and public welfare."}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <DonateButton onClick={onDonate} />
              <Link
                to="/seva"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#dccbb8] bg-white px-6 py-3 text-sm font-bold text-[#53392b] hover:border-[#b48c65]"
              >
                {isHindi ? "आपकी सेवा कहाँ लगती है" : "See where your seva goes"}
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-4 text-sm text-[#6b594b]">
              <TrustPill
                icon={<ShieldCheck size={16} />}
                text={isHindi ? "पंजीकृत 12A / 80G ट्रस्ट" : "Registered 12A / 80G Trust"}
              />
              <TrustPill icon={<Landmark size={16} />} text={isHindi ? "मंदिर जीर्णोद्धार" : "Temple renovation"} />
              <TrustPill icon={<QrCode size={16} />} text={isHindi ? "UPI एवं कार्ड दान" : "UPI & card giving"} />
            </div>
            <div className="mt-6 max-w-2xl rounded-2xl border border-[#eadcca] bg-white/80 p-4 backdrop-blur">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9b5d25]">
                    {isHindi ? "अभियान प्रगति" : "Campaign progress"}
                  </div>
                  <div className="mt-1 font-serif text-2xl font-semibold text-[#4b2416]">
                    {formatINR(CONFIG.campaign.raised)}
                  </div>
                </div>
                <div className="text-right text-xs leading-5 text-[#756154]">
                  {isHindi ? "लक्ष्य" : "Goal"} <strong className="text-[#4b2416]">{formatINR(CONFIG.campaign.goal)}</strong>
                  <div>{CONFIG.campaign.donors.toLocaleString("en-IN")} {isHindi ? "अभियान दाता" : "campaign donors"}</div>
                </div>
              </div>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-[#eadcca]"
                role="progressbar"
                aria-label={isHindi ? "अभियान प्रगति" : "Campaign progress"}
                aria-valuemin={0}
                aria-valuemax={CONFIG.campaign.goal}
                aria-valuenow={CONFIG.campaign.raised}
              >
                <div
                  className="h-full rounded-full bg-[#9c3b0d]"
                  style={{ width: `${Math.min(100, (CONFIG.campaign.raised / CONFIG.campaign.goal) * 100)}%` }}
                />
              </div>
            </div>
          </div>
          <div className="relative min-h-[520px] overflow-hidden rounded-[2rem] bg-[#3f1b10] shadow-[0_25px_80px_rgba(68,32,22,.22)]">
            <img
              src={TempleImage}
              alt="Temple"
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#26110c] via-[#3f1b10]/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-amber-100/70">
                {isHindi ? "हमारी सेवा" : "Our Seva"}
              </div>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-white">
                {isHindi
                  ? "मंदिर, अन्नदान और जनकल्याण"
                  : "Temple, Annadaan & Community Welfare"}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-amber-50/75">
                {isHindi
                  ? "हर सहयोग को पूजा, सेवा और मंदिर संरक्षण के लिए लगाया जाता है।"
                  : "Every contribution supports worship, practical service and temple preservation."}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-18 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-[#e7d5bc] bg-white shadow-[0_18px_60px_rgba(75,36,22,.08)]">
          <div className="grid lg:grid-cols-[1.25fr_.75fr]">
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#fff1da] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#9b5d25]">
                <ShieldCheck size={15} />
                {isHindi ? "पंजीकृत चैरिटेबल ट्रस्ट" : "Registered Charitable Trust"}
              </div>
              <h2 className="mt-5 font-serif text-3xl font-semibold leading-tight text-[#442016] sm:text-4xl">
                {isHindi
                  ? "🙏 जय माँ काली! जय श्री बालाजी बाबोसा! 🙏"
                  : "🙏 Support Mandir Jirnoddhar, Anna Daan & Public Welfare 🙏"}
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#705e50] sm:text-base">
                {isHindi
                  ? "श्री श्री 108 सार्वजनिक माँ काली बालाजी बाबोसा मंदिर (विवेकानंद नगर, धरमगंज, किशनगंज) एवं MAA KALI BALAJEE BABOSA MANDIR PUBLIC CHARITABLE TRUST के माध्यम से मंदिर जीर्णोद्धार, नित्य पूजा-अर्चना, भंडारा (अन्नदान) और जनकल्याण के पुण्य कार्य निरंतर जारी हैं।"
                  : "MAA KALI BALAJEE BABOSA MANDIR PUBLIC CHARITABLE TRUST (Vivekanand Nagar, Dharamganj, Kishanganj, Bihar) supports Mandir Jirnoddhar, daily worship, community Bhandara (Anna Daan), and public charitable welfare activities."}
              </p>
              <p className="mt-4 text-sm leading-7 text-[#705e50] sm:text-base">
                {isHindi
                  ? "ट्रस्ट को आयकर विभाग द्वारा धारा 332 (पूर्व 12A) एवं धारा 354 (पूर्व 80G) के अंतर्गत पंजीकरण प्राप्त है। पात्र दान पर लागू नियमों के अनुसार कर लाभ उपलब्ध हो सकता है।"
                  : "The Trust is registered with the Income Tax Department under Section 332 (erstwhile 12A) and approved under Section 354 (erstwhile 80G). Eligible donations may qualify for tax benefits as applicable."}
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#ede1cf] bg-[#fffaf2] p-4">
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9b5d25]">
                    {isHindi ? "आधिकारिक विवरण" : "Official Details"}
                  </div>
                  <dl className="mt-3 space-y-2 text-sm text-[#5f4e41]">
                    <div><dt className="font-semibold">{isHindi ? "पंजीकरण संख्या" : "Registration No."}</dt><dd>117/4/5/2026</dd></div>
                    <div><dt className="font-semibold">PAN</dt><dd>AALTM3858M</dd></div>
                    <div><dt className="font-semibold">Reg. URN (u/s 332)</dt><dd>AALTM3858ME20261</dd></div>
                    <div><dt className="font-semibold">80G Approval URN (u/s 354)</dt><dd>AALTM3858MF20261</dd></div>
                    <div><dt className="font-semibold">{isHindi ? "80G वैधता" : "80G validity"}</dt><dd>21/12/2026 - 21/12/2029</dd></div>
                  </dl>
                </div>
                <div className="rounded-2xl border border-[#ede1cf] bg-[#fffaf2] p-4">
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9b5d25]">
                    {isHindi ? "सीधे बैंक खाते में सहयोग" : "Direct Bank Transfer"}
                  </div>
                  <div className="mt-3 space-y-3 text-sm text-[#5f4e41]">
                    <div>
                      <div className="font-semibold">{isHindi ? "बैंक एवं शाखा" : "Bank & branch"}</div>
                      <div>State Bank of India, Caltex Chowk, Kishanganj</div>
                    </div>
                    <div>
                      <div className="font-semibold">{isHindi ? "खाता नाम" : "Account Name"}</div>
                      <div className="leading-6">MAA KALI BALAJEE BABOSA MANDIR PUBLIC CHARITABLE TRUST</div>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div><div className="font-semibold">{isHindi ? "खाता संख्या" : "Account No."}</div><div>45588684009</div></div>
                      <CopyButton field="account" value="45588684009" label={isHindi ? "खाता संख्या" : "Account number"} />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div><div className="font-semibold">IFSC</div><div>SBIN0014659</div></div>
                      <CopyButton field="ifsc" value="SBIN0014659" label="IFSC" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between border-t border-[#e7d5bc] bg-[#4b1b0d] p-6 text-white sm:p-8 lg:border-l lg:border-t-0">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200/75">
                  {isHindi ? "ऑनलाइन दान एवं रसीद" : "Donate Online & 80G Receipt"}
                </div>
                <h3 className="mt-3 font-serif text-3xl font-semibold">
                  {isHindi ? "अपनी श्रद्धा से सहयोग करें" : "Make a Seva Contribution"}
                </h3>
                <p className="mt-4 text-sm leading-7 text-amber-50/80">
                  {isHindi
                    ? "ऑनलाइन या UPI से सहयोग करने के बाद कृपया पूरा नाम, पता, PAN/आधार नंबर और भुगतान स्क्रीनशॉट दें। आयकर नियमों के अनुसार बिना नाम और पते के दान स्वीकार नहीं किया जाता।"
                    : "After donating online or by UPI, provide your full name, address, PAN/Aadhaar, and payment screenshot. Anonymous donations without donor details are not accepted under Income Tax guidelines."}
                </p>
              </div>
              <div className="mt-8 space-y-3">
                <DonateButton onClick={onDonate} full />
                <Link
                  to="/donate"
                  className="inline-flex w-full items-center justify-center rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white hover:bg-white/10"
                >
                  {isHindi ? "दान विकल्प देखें" : "View Donation Options"}
                </Link>
              </div>
            </div>
          </div>
          <div className="border-t border-[#ede1cf] bg-[#fffaf2] px-6 py-4 text-xs leading-6 text-[#786557] sm:px-8">
            {isHindi
              ? "निवेदक: श्री श्री 108 सार्वजनिक माँ काली बालाजी बाबोसा मंदिर, विवेकानंद नगर, वार्ड नं.-11, धरमगंज, जिला-किशनगंज (बिहार)"
              : "Requested by: Sri Sri 108 Sarwajanik Maa Kali Balajee Babosa Mandir, Vivekanand Nagar, Ward No. 11, Dharamganj, Kishanganj, Bihar"}
          </div>
        </div>
      </section>
      <section className="border-y border-[#ecdfce] bg-[#fffaf2]">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-8 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="flex items-start gap-3 rounded-2xl border border-[#eadfcf] bg-white p-5">
            <Landmark className="mt-0.5 shrink-0 text-[#9b5d25]" size={20} />
            <div>
              <div className="font-serif text-xl font-semibold text-[#4b2416]">{isHindi ? "मंदिर जीर्णोद्धार" : "Temple Restoration"}</div>
              <p className="mt-1 text-sm leading-6 text-[#756154]">{isHindi ? "सांस्कृतिक और पवित्र धरोहर का संरक्षण।" : "Preserving a sacred heritage for future generations."}</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-[#eadfcf] bg-white p-5">
            <Utensils className="mt-0.5 shrink-0 text-[#9b5d25]" size={20} />
            <div>
              <div className="font-serif text-xl font-semibold text-[#4b2416]">{isHindi ? "अन्नदान" : "Anna Daan"}</div>
              <p className="mt-1 text-sm leading-6 text-[#756154]">{isHindi ? "समुदाय को भोजन और दान की निरंतर सेवा।" : "Supporting regular community food seva."}</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-[#eadfcf] bg-white p-5">
            <ShieldCheck className="mt-0.5 shrink-0 text-[#9b5d25]" size={20} />
            <div>
              <div className="font-serif text-xl font-semibold text-[#4b2416]">{isHindi ? "सुव्यवस्थित दान" : "Transparent Giving"}</div>
              <p className="mt-1 text-sm leading-6 text-[#756154]">{isHindi ? "ऑनलाइन दान और पात्र रसीद प्रक्रिया।" : "Online giving with an eligible 80G receipt process."}</p>
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DonorWall preview />
      </div>
      <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
        <SectionIntro
          eyebrow="What your seva sustains"
          title="A contribution should become something you can see."
          copy="Every campaign rupee is framed around a practical temple need: preserve the heritage, feed the community, or keep learning alive."
        />
        <div className="mt-10">
          <ImpactDefaults />
        </div>
        <div className="mt-8">
          <ExploreLink to="/seva">Explore all seva priorities</ExploreLink>
        </div>
      </section>
      <TestimonialStrip />
      <CampaignCallout onDonate={onDonate} />
    </main>
  );
}
