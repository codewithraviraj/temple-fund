export const CONFIG = {
  templeName: "Sri Sri 108 Sarwjanik Maa Kali Balajee Babosa Mandir",
  //shortName: "Ananta Seva",
  location: "Kishanganj, Bihar",
  address: "Ward No 11, Dharamganj, Kishanganj, Pin-855108, Bihar",
  phone: "+91 90000 12345",
  contactEmail: "maakalibalajeebabosatrust.official@gmail.com",

  upiId: "SBIBHIM.INSTANT58562309759192792@sbipay",

  accountName: "Sri Sri 108 Sarwjanik Maa Kali Balajee Babosa Mandir Trust",

  eightyG: {
    enabled: true,
    minimumDonation: 2000,
    registrationNumber: "AALTM3858MF20261",
    pan: "AALTM3858M",
    validFrom: "2026-12-21",
    validUntil: "2029-12-21",
    receiptPrefix: "ON/MKBBMPCT/2026-27/",
  },

  campaign: {
    title: "Restore the sanctum. Preserve a living tradition.",
    summary:
      "Help us repair the ancient roof, renew the prayer hall, and keep daily annadanam and Vedic learning accessible to every devotee.",
    goal: 1200000,
    // Static campaign display values until live verified reporting is enabled.
    raised: 836450,
    donors: 1248,
    endDate: "31 December 2026",
  },

  suggestedAmounts: [501, 1001, 2501, 5001, 11001],

  // ------------------------------------------
  // TEMPLE CONSTRUCTION MATERIALS
  // ------------------------------------------

  constructionMaterials: [
    {
      id: "pillar",

      name: {
        en: "Temple Pillar",
        hi: "मंदिर का स्तंभ",
      },

      description: {
        en: "Sponsor a pillar for the temple structure.",
        hi: "मंदिर के निर्माण के लिए एक स्तंभ का सहयोग करें।",
      },

      unit: {
        en: "pillar",
        hi: "स्तंभ",
      },

      price: 30000,
      image: "/images/materials/pillar.svg",
    },

    {
      id: "gumbad",

      name: {
        en: "Temple Gumbad (Dome)",
        hi: "मंदिर का गुंबद",
      },

      description: {
        en: "Sponsor the temple dome.",
        hi: "मंदिर के गुंबद का सहयोग करें।",
      },

      unit: {
        en: "gumbad",
        hi: "गुंबद",
      },

      price: 50000,
      image: "/images/materials/gumbad.svg",
    },

    {
      id: "brick",

      name: {
        en: "Bricks",
        hi: "ईंट",
      },

      description: {
        en: "Sponsor bricks for temple walls and construction.",
        hi: "मंदिर की दीवारों और निर्माण कार्य के लिए ईंटों का सहयोग करें।",
      },

      unit: {
        en: "brick",
        hi: "ईंट",
      },

      price: 8,
      image: "/images/materials/bricks.jpg",
    },

    {
      id: "cement",

      name: {
        en: "Cement",
        hi: "सीमेंट",
      },

      description: {
        en: "Sponsor cement bags for construction work.",
        hi: "मंदिर निर्माण के लिए सीमेंट की बोरियों का सहयोग करें।",
      },

      unit: {
        en: "bag",
        hi: "बैग",
      },

      price: 500,
      image: "/images/materials/cement.jpg",
    },

    {
      id: "sand",

      name: {
        en: "Sand",
        hi: "बालू",
      },

      description: {
        en: "Sponsor construction sand required for masonry.",
        hi: "निर्माण कार्य के लिए आवश्यक बालू का सहयोग करें।",
      },

      unit: {
        en: "unit",
        hi: "यूनिट",
      },

      price: 1500,
      image: "/images/materials/sand.jpg",
    },

    {
      id: "iron",

      name: {
        en: "Iron / Steel",
        hi: "लोहा / स्टील",
      },

      description: {
        en: "Sponsor iron and steel required for structural work.",
        hi: "मंदिर के ढांचे के लिए आवश्यक लोहे और स्टील का सहयोग करें।",
      },

      unit: {
        en: "unit",
        hi: "यूनिट",
      },

      price: 6500,
      image: "/images/materials/iron.jpg",
    },

    {
      id: "stone",

      name: {
        en: "Temple Stone",
        hi: "मंदिर का पत्थर",
      },

      description: {
        en: "Sponsor stone for temple structure and finishing.",
        hi: "मंदिर के निर्माण और सजावट के लिए पत्थर का सहयोग करें।",
      },

      unit: {
        en: "unit",
        hi: "यूनिट",
      },

      price: 2000,
      image: "/images/materials/stone.jpg",
    },

    {
      id: "tiles",

      name: {
        en: "Floor Tiles",
        hi: "फर्श की टाइलें",
      },

      description: {
        en: "Sponsor flooring for temple halls and pathways.",
        hi: "मंदिर के हॉल और रास्तों के फर्श के लिए टाइलों का सहयोग करें।",
      },

      unit: {
        en: "sq. ft.",
        hi: "वर्ग फुट",
      },

      price: 45,
      image: "/images/materials/tiles.jpg",
    },

    {
      id: "paint",

      name: {
        en: "Paint",
        hi: "पेंट",
      },

      description: {
        en: "Sponsor paint for temple walls and renovation.",
        hi: "मंदिर की दीवारों और नवीनीकरण के लिए पेंट का सहयोग करें।",
      },

      unit: {
        en: "bucket",
        hi: "बाल्टी",
      },

      price: 2500,
      image: "/images/materials/paint.jpg",
    },
  ],

  gallery: [
    {
      title: { en: "Temple view", hi: "मंदिर का दृश्य" },
      category: { en: "Temple", hi: "मंदिर" },
      description: {
        en: "A view of the temple supported by this community seva campaign.",
        hi: "इस सामुदायिक सेवा अभियान से समर्थित मंदिर का दृश्य।",
      },
      image: "/src/assets/temple/temple.jpeg",
    },
    {
      title: { en: "Temple pillars", hi: "मंदिर के स्तंभ" },
      category: { en: "Renovation", hi: "जीर्णोद्धार" },
      description: {
        en: "Pillar seva supports temple structure and renovation work.",
        hi: "स्तंभ सेवा मंदिर के ढांचे और जीर्णोद्धार कार्य का समर्थन करती है।",
      },
      image: "/images/materials/pillar.svg",
    },
    {
      title: { en: "Temple dome", hi: "मंदिर का गुंबद" },
      category: { en: "Renovation", hi: "जीर्णोद्धार" },
      description: {
        en: "Dome sponsorship supports the temple restoration campaign.",
        hi: "गुंबद सेवा मंदिर जीर्णोद्धार अभियान का समर्थन करती है।",
      },
      image: "/images/materials/gumbad.svg",
    },
    {
      title: { en: "Construction materials", hi: "निर्माण सामग्री" },
      category: { en: "Renovation", hi: "जीर्णोद्धार" },
      description: {
        en: "Bricks, cement, sand, stone and other materials support construction seva.",
        hi: "ईंट, सीमेंट, बालू, पत्थर और अन्य सामग्री निर्माण सेवा का समर्थन करती है।",
      },
      image: "/images/materials/bricks.jpg",
    },
    {
      title: { en: "Flooring seva", hi: "फर्श सेवा" },
      category: { en: "Renovation", hi: "जीर्णोद्धार" },
      description: {
        en: "Tiles and finishing materials support temple halls and pathways.",
        hi: "टाइलें और सजावट सामग्री मंदिर के हॉल और मार्ग का समर्थन करती हैं।",
      },
      image: "/images/materials/tiles.jpg",
    },
  ],

  testimonials: [
    {
      name: "Ankush",
      city: "Kishanganj, Bihar",
      quote:
        "The donation process felt simple and respectful. I could choose UPI, scan, and complete my seva in a minute.",
    },
    {
      name: "Soni Devi",
      city: "Kishanganj, Bihar",
      quote:
        "I loved seeing exactly where the campaign is headed. The updates made the contribution feel tangible.",
    },
    {
      name: "Aman Kumar",
      city: "Kishanganj, Bihar",
      quote:
        "A beautiful experience that feels like a temple, not a generic checkout page.",
    },
  ],
};

export const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
