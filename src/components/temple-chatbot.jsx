import React, { useEffect, useRef, useState } from "react";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { Link } from "react-router-dom";

import { CONFIG, formatINR } from "../data/config";
import { useLanguage } from "../context/language-context";

const copy = {
  en: {
    open: "Open temple assistant",
    title: "Temple assistant",
    online: "Answers about darshan, seva & donations",
    placeholder: "Ask a question...",
    send: "Send message",
    close: "Close chat",
    greeting:
      "Namaste! I can help with temple timings, directions, seva, donations, and contact details.",
    unknown:
      "I am still learning. For this specific question, please contact the temple trust directly.",
    quick: ["Darshan timings", "Temple address", "How to donate", "Seva options"],
  },
  hi: {
    open: "मंदिर सहायक खोलें",
    title: "मंदिर सहायक",
    online: "दर्शन, सेवा और दान से जुड़े उत्तर",
    placeholder: "अपना प्रश्न लिखें...",
    send: "संदेश भेजें",
    close: "चैट बंद करें",
    greeting:
      "नमस्ते! मैं मंदिर के समय, दिशा, सेवा, दान और संपर्क जानकारी में मदद कर सकता हूं।",
    unknown:
      "मैं यह प्रश्न ठीक से समझ नहीं पाया। इस विषय के लिए कृपया मंदिर ट्रस्ट से सीधे संपर्क करें।",
    quick: ["दर्शन का समय", "मंदिर का पता", "दान कैसे करें", "सेवा के विकल्प"],
  },
};

function getAnswer(question, language, onDonate) {
  const text = question.trim().toLowerCase();
  const hindi = language === "hi";
  const contains = (...words) => words.some((word) => text.includes(word));

  if (
    /^(hi|hello|hey|namaste|namaskar|good morning|good evening|नमस्ते|नमस्कार)[!.?,\s]*$/u.test(
      text,
    )
  ) {
    return {
      text: hindi
        ? "नमस्ते! मंदिर के समय, सेवा, दान या संपर्क के बारे में कुछ पूछें।"
        : "Namaste! Ask me about temple timings, seva, donations, or contact details.",
    };
  }

  if (
    contains("time", "timing", "hour", "open", "darshan", "aarti",
      "arti", "समय", "दर्शन", "आरती", "खुल")
  ) {
    return {
      text: hindi
        ? "प्रातः दर्शन 6:00 AM–11:00 AM और संध्या दर्शन 4:30 PM–8:30 PM है। Annadanam 12:30 PM–2:00 PM है। विशेष अवसरों पर समय बदल सकता है।"
        : "Morning darshan is 6:00 AM–11:00 AM, evening darshan is 4:30 PM–8:30 PM, and Annadanam is 12:30 PM–2:00 PM. Timings may change on special occasions.",
    };
  }

  if (
    contains("address", "location", "direction", "where", "map", "पता",
      "स्थान", "दिशा", "कहां", "कहाँ")
  ) {
    return {
      text: hindi
        ? `${CONFIG.address}, ${CONFIG.location}।`
        : `${CONFIG.address}, ${CONFIG.location}.`,
      link: { to: "/contact", label: hindi ? "संपर्क पेज देखें" : "View contact page" },
    };
  }

  if (
    contains("donat", "payment", "upi", "qr", "card", "दान", "भुगतान",
      "चंदा", "upi")
  ) {
    return {
      text: hindi
        ? "आप मंदिर निर्माण या अन्य सेवा के लिए दान कर सकते हैं। भुगतान UPI, QR या कार्ड के माध्यम से उपलब्ध है।"
        : "You can donate toward the temple construction campaign by UPI, QR, or card.",
      action: {
        label: hindi ? "अभी दान करें" : "Donate now",
        run: onDonate,
      },
    };
  }

  if (
    contains("campaign", "goal", "raised", "fund", "construction",
      "अभियान", "निर्माण", "कितना", "चंदा")
  ) {
    return {
      text: hindi
        ? `अभियान का लक्ष्य ${formatINR(CONFIG.campaign.goal)} है। अब तक ${formatINR(CONFIG.campaign.raised)} जुटाए जा चुके हैं और अभियान ${CONFIG.campaign.endDate} को समाप्त होगा।`
        : `The campaign goal is ${formatINR(CONFIG.campaign.goal)}. ${formatINR(CONFIG.campaign.raised)} has been raised, and the campaign ends on ${CONFIG.campaign.endDate}.`,
      link: { to: "/seva", label: hindi ? "सेवा विकल्प देखें" : "View seva options" },
    };
  }

  if (
    contains("seva", "annadanam", "annadana", "pathashala", "veda",
      "restoration", "pillar", "material", "सेवा", "अन्नदान", "पाठशाला",
      "सामग्री")
  ) {
    return {
      text: hindi
        ? "सेवा विकल्पों में मंदिर पुनर्निर्माण, Annadanam, वेद पाठशाला, नित्य दीप सेवा और निर्माण सामग्री का प्रायोजन शामिल है।"
        : "Seva options include temple restoration, Annadanam, Veda Pathashala, Nitya Deepa Seva, and construction material sponsorship.",
      link: { to: "/seva", label: hindi ? "सेवा के बारे में जानें" : "Explore seva options" },
    };
  }

  if (
    contains("receipt", "tax", "80g", "80 g", "pan", "रसीद", "कर",
      "टैक्स", "पैन")
  ) {
    return {
      text: hindi
        ? "ट्रस्ट के पास 80G पंजीकरण AALTM3858MF20261 है, जो 21 दिसंबर 2026 से 21 दिसंबर 2029 तक वैध है। पात्र दान के लिए दान पृष्ठ पर रसीद का अनुरोध किया जा सकता है।"
        : "The trust has 80G registration AALTM3858MF20261, valid from 21 December 2026 to 21 December 2029. Eligible donations may request an 80G receipt on the donation page.",
      link: { to: "/contact", label: hindi ? "ट्रस्ट से संपर्क करें" : "Contact the trust" },
    };
  }

  if (
    contains("phone", "mobile", "call", "email", "contact", "फोन",
      "फोन", "मोबाइल", "ईमेल", "संपर्क", "कॉल")
  ) {
    return {
      text: hindi
        ? `फोन: ${CONFIG.phone}। ईमेल: ${CONFIG.contactEmail}`
        : `Phone: ${CONFIG.phone}. Email: ${CONFIG.contactEmail}`,
      link: { to: "/contact", label: hindi ? "संपर्क विवरण देखें" : "View contact details" },
    };
  }

  return null;
}

export default function TempleChatbot({ onDonate }) {
  const { language } = useLanguage();
  const t = copy[language];
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        id: "greeting",
        role: "assistant",
        text: t.greeting,
      },
    ]);
  }, [language, t.greeting]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const sendQuestion = async (question) => {
    const cleanQuestion = question.trim();
    if (!cleanQuestion || loading) return;

    const answer = getAnswer(cleanQuestion, language, onDonate);
    setMessages((current) => [
      ...current,
      { id: `${Date.now()}-user`, role: "user", text: cleanQuestion },
    ]);
    setInput("");

    if (answer) {
      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          text: answer.text,
          link: answer.link,
          action: answer.action,
        },
      ]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: cleanQuestion,
          language,
        }),
      });
      const result = await response.json();

      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          text:
            response.ok && result.reply
              ? result.reply
              : t.unknown,
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          text: t.unknown,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendQuestion(input);
  };

  return (
    <>
      {open && (
        <section
          className="fixed bottom-[88px] right-4 z-40 flex h-[520px] max-h-[calc(100vh-112px)] w-[calc(100vw-32px)] flex-col overflow-hidden rounded-[1.5rem] border border-[#dfcbb4] bg-[#fffaf2] shadow-[0_20px_70px_rgba(75,36,22,.24)] sm:right-6 sm:w-[380px]"
          role="dialog"
          aria-label={t.title}
        >
          <header className="flex items-center justify-between bg-[#4b1b0d] px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-white/10">
                <Bot size={20} />
              </div>
              <div>
                <div className="text-sm font-bold">{t.title}</div>
                <div className="mt-0.5 max-w-[240px] text-[11px] text-amber-50/70">
                  {t.online}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-2 text-amber-50/80 hover:bg-white/10"
              aria-label={t.close}
            >
              <X size={18} />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "rounded-br-md bg-[#8f2d0c] text-white"
                        : "rounded-bl-md border border-[#eadfcf] bg-white text-[#604b3d]"
                    }`}
                  >
                    <p>{message.text}</p>
                    {message.link && (
                      <Link
                        to={message.link.to}
                        onClick={() => setOpen(false)}
                        className="mt-2 inline-flex font-bold text-[#8f2d0c] underline underline-offset-2"
                      >
                        {message.link.label}
                      </Link>
                    )}
                    {message.action && (
                      <button
                        type="button"
                        onClick={() => {
                          message.action.run();
                          setOpen(false);
                        }}
                        className="mt-2 rounded-full bg-[#9c3b0d] px-4 py-2 text-xs font-bold text-white"
                      >
                        {message.action.label}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div
                    className="rounded-2xl rounded-bl-md border border-[#eadfcf] bg-white px-4 py-3 text-sm text-[#604b3d]"
                    aria-label="Assistant is replying"
                  >
                    <span className="inline-flex gap-1" aria-hidden="true">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#a95722]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#a95722] [animation-delay:120ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#a95722] [animation-delay:240ms]" />
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {messages.length === 1 && (
            <div className="flex gap-2 overflow-x-auto px-4 pb-3">
              {t.quick.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => sendQuestion(question)}
                  className="shrink-0 rounded-full border border-[#dfcbb4] bg-white px-3 py-2 text-xs font-bold text-[#7e300d]"
                >
                  {question}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#eadfcf] bg-white p-3"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={t.placeholder}
              disabled={loading}
              className="min-w-0 flex-1 rounded-full border border-[#dfd0be] bg-[#fffaf2] px-4 py-3 text-sm outline-none focus:border-[#a95722]"
              aria-label={t.placeholder}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#8f2d0c] text-white disabled:opacity-40"
              aria-label={t.send}
            >
              <Send size={18} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="fixed bottom-20 right-3 z-40 grid h-12 w-12 place-items-center rounded-full bg-[#8f2d0c] text-white shadow-[0_14px_35px_rgba(143,45,12,.35)] transition hover:-translate-y-1 sm:bottom-4 sm:right-4 sm:h-14 sm:w-14"
        aria-label={open ? t.close : t.open}
        aria-expanded={open}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
}
