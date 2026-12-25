/* ReThink Earth — Verified Reference Facts, Assessment Schema, Challenges & Seed Data
 *
 * Honesty Policy:
 * - VERIFIED_FACTS cite published reports (UNEP, IPCC, UNITAR/ITU, OECD) directly.
 * - No fabricated per-product kg CO2 numbers are generated anywhere in this app.
 * - Assessment scores (0-100) are labeled as ESTIMATED INDICATORS (self-reported habit index).
 */

window.CE_DATA = {
  VERIFIED_FACTS: [
    {
      id: "unep-gro-2024",
      category: "shopping",
      value: ">55% of global GHG",
      title: "Material extraction & processing",
      text: "Extracting and processing material resources accounts for over 55% of global greenhouse gas emissions (>60% including land-use change) and ~40% of particulate-matter health impacts.",
      source: "UNEP / International Resource Panel · Global Resources Outlook (2024)",
    },
    {
      id: "unep-food-2024",
      category: "food",
      value: "631M tonnes / yr",
      title: "Household food waste",
      text: "Of 1.05 billion tonnes of food wasted globally in 2022 (~19% of available food), households caused 60% — about 79 kg per person annually (>1 billion meals/day).",
      source: "UNEP & WRAP · Food Waste Index Report (2024)",
    },
    {
      id: "unitar-ewaste-2024",
      category: "electronics",
      value: "22.3% recycled",
      title: "Growing global e-waste",
      text: "62 million tonnes of e-waste were generated in 2022; only 22.3% (~13.8M t) was formally collected and recycled. Generation rises ~2.6M tonnes/yr.",
      source: "UNITAR / ITU · Global E-waste Monitor (2024)",
    },
    {
      id: "oecd-plastics-2022",
      category: "waste",
      value: "9% recycled",
      title: "Global plastic recycling reality",
      text: "After sorting and reprocessing losses, only 9% of plastic waste is recycled globally; 19% is incinerated, nearly 50% landfilled, and 22% mismanaged or leaked.",
      source: "OECD · Global Plastics Outlook (2022)",
    },
    {
      id: "unep-fashion-2023",
      category: "shopping",
      value: "2%–8% GHG · ~20% wastewater",
      title: "Textile & apparel footprint",
      text: "Fashion and textiles contribute an estimated 2%–8% (up to 10% in broader estimates) of global GHG emissions and ~20% of global industrial wastewater pollution.",
      source: "UNEP / UN Alliance for Sustainable Fashion (2023)",
    },
    {
      id: "ipcc-ar6-2022",
      category: "electricity",
      value: "40%–70% by 2050",
      title: "Demand-side mitigation potential",
      text: "IPCC AR6 WGIII concludes with high confidence that Avoid–Shift–Improve demand-side changes across buildings, transport, and food can cut global GHG 40%–70% by 2050 vs. baseline.",
      source: "IPCC AR6 WGIII · Chapter 5 (2022)",
    },
  ],

  DOMAINS: [
    {
      id: "shopping",
      label: "Shopping",
      tip: "Pause 48 hours on non-essential purchases and check repair/second-hand first.",
      questions: [
        {
          id: "shop_1",
          text: "How often do you buy non-essential clothes, gadgets, or decor because of sales or browsing?",
          options: [
            { label: "Rarely — I buy mostly planned replacements", score: 100 },
            { label: "Occasionally — a few impulse items a season", score: 65 },
            { label: "Often — monthly sales or scrolling pulls me in", score: 30 },
            { label: "Very frequently — weekly deliveries", score: 10 },
          ],
        },
        {
          id: "shop_2",
          text: "When an item wears out or breaks slightly, what is your first instinct?",
          options: [
            { label: "Repair, mend, or keep using it safely", score: 100 },
            { label: "Check repair cost before replacing", score: 70 },
            { label: "Buy new if a discount looks good", score: 30 },
            { label: "Replace immediately", score: 10 },
          ],
        },
      ],
    },
    {
      id: "food",
      label: "Food",
      tip: "Plan meals around ingredients expiring within 48 hours before ordering out.",
      questions: [
        {
          id: "food_1",
          text: "How much edible food ends up discarded at home each week?",
          options: [
            { label: "Almost none — leftovers get planned in", score: 100 },
            { label: "A small amount of produce or leftovers", score: 68 },
            { label: "Noticeable food tossed weekly", score: 35 },
            { label: "Frequently throw out unopened or spoiled food", score: 10 },
          ],
        },
        {
          id: "food_2",
          text: "How often do your meals emphasize plant-forward whole foods over heavy meat/ultra-processed takeout?",
          options: [
            { label: "Most days of the week", score: 100 },
            { label: "About half of my meals", score: 70 },
            { label: "Occasionally", score: 35 },
            { label: "Rarely", score: 15 },
          ],
        },
      ],
    },
    {
      id: "transport",
      label: "Transport",
      tip: "Batch short errands together and replace solo car hops under 3 km where infrastructure allows.",
      questions: [
        {
          id: "trans_1",
          text: "For everyday local trips (work, study, errands), what do you rely on most?",
          options: [
            { label: "Walking, cycling, or public transit", score: 100 },
            { label: "Mix of transit/carpooling and personal vehicle", score: 70 },
            { label: "Mostly personal motorbike or car", score: 35 },
            { label: "Solo car trips almost everywhere", score: 12 },
          ],
        },
        {
          id: "trans_2",
          text: "How often do you bundle errands or avoid unnecessary short-haul flights?",
          options: [
            { label: "Almost always — plan routes & avoid optional flights", score: 100 },
            { label: "Usually try to bundle trips", score: 68 },
            { label: "Rarely think about trip frequency", score: 30 },
            { label: "Frequently take spontaneous solo trips or flights", score: 10 },
          ],
        },
      ],
    },
    {
      id: "electricity",
      label: "Electricity",
      tip: "Passive shading, fans, and nudging AC setpoints +1–2°C reduce load without discomfort; then pair remaining demand with clean/renewable power where possible.",
      questions: [
        {
          id: "elec_1",
          text: "How mindful are you of cooling, heating, and idle appliance runtime?",
          options: [
            { label: "Use fans/shading/moderate setpoints & switch off idle gear", score: 100 },
            { label: "Switch off lights, moderate AC/heating use", score: 68 },
            { label: "Devices often left on standby or AC kept very low/high", score: 32 },
            { label: "Rarely pay attention to electricity use", score: 10 },
          ],
        },
        {
          id: "elec_2",
          text: "Do you prioritize durable, efficient appliances or clean electricity options when replacing?",
          options: [
            { label: "Yes — right-sized, efficient, or renewable tariff/solar", score: 100 },
            { label: "Somewhat — check efficiency ratings", score: 65 },
            { label: "Mostly pick lowest upfront price", score: 30 },
            { label: "Never considered it", score: 12 },
          ],
        },
      ],
    },
    {
      id: "water",
      label: "Water",
      tip: "Fix small drips quickly and run full laundry/dish loads instead of frequent half-loads.",
      questions: [
        {
          id: "water_1",
          text: "How consistent are your everyday water-saving habits (showers, taps, leaks)?",
          options: [
            { label: "Short showers, taps off while brushing, leaks fixed promptly", score: 100 },
            { label: "Mostly mindful of running taps", score: 68 },
            { label: "Long showers or occasional waste", score: 35 },
            { label: "Rarely think about water use", score: 12 },
          ],
        },
        {
          id: "water_2",
          text: "How do you run laundry or dishwashing?",
          options: [
            { label: "Wait for full loads & air-dry when feasible", score: 100 },
            { label: "Usually full loads", score: 70 },
            { label: "Frequent small washes", score: 35 },
            { label: "Daily partial loads & heavy dryer use", score: 12 },
          ],
        },
      ],
    },
    {
      id: "waste",
      label: "Waste",
      tip: "Reduce first — only 9% of plastic waste is recycled globally (OECD), so avoiding single-use packaging matters most.",
      questions: [
        {
          id: "waste_1",
          text: "How often do you rely on single-use bottles, bags, coffee cups, or takeout packaging?",
          options: [
            { label: "Rarely — carry reusable bottle, bag & containers", score: 100 },
            { label: "Occasionally when caught out", score: 65 },
            { label: "Most days on the go", score: 30 },
            { label: "Almost every meal or errand", score: 10 },
          ],
        },
        {
          id: "waste_2",
          text: "How do you handle organics, electronics, and recyclables?",
          options: [
            { label: "Separate organics/recyclables & use formal e-waste drop-offs", score: 100 },
            { label: "Sort basic recyclables consistently", score: 65 },
            { label: "Mixed bins most of the time", score: 30 },
            { label: "Throw everything into one bin", score: 10 },
          ],
        },
      ],
    },
  ],

  CATEGORY_GUIDANCE: {
    electronics: {
      pressure: "High",
      pressurePct: 84,
      reason: "Rare minerals, semiconductor fabrication, and short replacement cycles drive heavy embodied impact; only 22.3% of e-waste is formally recycled globally.",
      factId: "unitar-ewaste-2024",
      alternatives: [
        "Service battery, port, or storage to keep your current device 12+ months longer",
        "Borrow rarely used hardware from a friend, lab, or library",
        "Choose repairable certified refurbished options if replacement is essential",
      ],
    },
    shopping: {
      pressure: "Moderate–High",
      pressurePct: 72,
      reason: "Dyeing, synthetic feedstocks, and fast-turnaround freight drive significant water pollution (~20% of industrial wastewater) and wasted materials.",
      factId: "unep-fashion-2023",
      alternatives: [
        "Re-wear existing outfits before shopping your closet for a missing piece",
        "Mend small tears/buttons or try a clothing swap",
        "Wait 48 hours; seek durable second-hand garments if still needed",
      ],
    },
    homeware: {
      pressure: "Moderate–High",
      pressurePct: 68,
      reason: "Appliances and homeware combine embodied metals/plastics with multi-year electricity use (for powered items).",
      factId: "unep-gro-2024",
      alternatives: [
        "Check if simple cleaning, fuse/switch repair, or tightening extends life",
        "Use passive comfort options (shade, ventilation, fans) before adding appliances",
        "Avoid throwing away functional plastic sets just to buy 'eco' replacements",
      ],
    },
    food: {
      pressure: "Moderate",
      pressurePct: 58,
      reason: "Land, water, refrigeration, and single-use delivery packaging add up quickly — especially when extra portions spoil unused.",
      factId: "unep-food-2024",
      alternatives: [
        "Cook a quick meal using ingredients expiring in the next 48 hours",
        "Right-size takeout portions and skip disposable cutlery",
        "Favor plant-forward staples a few extra meals each week",
      ],
    },
    beauty: {
      pressure: "Moderate",
      pressurePct: 52,
      reason: "Small multi-material plastic packaging is rarely recycled effectively (only 9% globally — OECD).",
      factId: "oecd-plastics-2022",
      alternatives: [
        "Finish open containers completely before trying a new version",
        "Consolidate to fewer multi-purpose basics with refillable or simple packaging",
        "Wait 48 hours to distinguish marketing curiosity from daily utility",
      ],
    },
  },

  DEFAULT_CHALLENGES: [
    { id: "ch-shop", domain: "shopping", title: "Apply a 48-hour pause before any non-essential purchase", detail: "Separates marketing urgency from lasting usefulness", done: true },
    { id: "ch-food", domain: "food", title: "Cook one 'use-it-up' meal from expiring fridge items", detail: "Targets household food waste directly", done: true },
    { id: "ch-trans", domain: "transport", title: "Replace two short solo trips with walking, cycling, or transit", detail: "Cuts habitual car/bike dependency", done: false },
    { id: "ch-elec", domain: "electricity", title: "Switch off idle chargers & nudge AC +1–2°C (with fan/shade)", detail: "Simple comfort-preserving load reduction", done: false },
    { id: "ch-water", domain: "water", title: "Run laundry only on full loads & shorten showers slightly", detail: "Builds effortless water mindfulness", done: false },
    { id: "ch-waste", domain: "waste", title: "Carry a reusable bottle and cloth bag all week", detail: "Avoids hard-to-recycle single-use plastics", done: false },
  ],

  createSampleState: () => ({
    isSampleData: true,
    assessments: [
      {
        id: "seed-a1",
        date: "2026-12-10T10:30:00Z",
        scores: { shopping: 40, food: 55, transport: 52, electricity: 50, water: 62, waste: 48 },
        overall: 51,
        weakestDomain: "shopping",
      },
      {
        id: "seed-a2",
        date: "2026-12-22T18:15:00Z",
        scores: { shopping: 65, food: 68, transport: 60, electricity: 68, water: 72, waste: 65 },
        overall: 66,
        weakestDomain: "transport",
      },
    ],
    decisions: [
      {
        id: "seed-d1",
        product: "Wireless headphones (flash sale)",
        category: "electronics",
        price: 129,
        necessity: "want",
        alternative: "own_working",
        motivation: "discount",
        repair: "repurpose",
        needIndex: 18,
        outcome: "paused",
        date: "2026-12-23T21:10:00Z",
      },
      {
        id: "seed-d2",
        product: "Fast-fashion winter jacket",
        category: "shopping",
        price: 75,
        necessity: "helpful",
        alternative: "borrow_used",
        motivation: "social",
        repair: "repurpose",
        needIndex: 38,
        outcome: "reused",
        date: "2026-12-21T16:40:00Z",
      },
      {
        id: "seed-d3",
        product: "Replacement desk lamp",
        category: "homeware",
        price: 38,
        necessity: "helpful",
        alternative: "own_working",
        motivation: "practical",
        repair: "easy_repair",
        needIndex: 52,
        outcome: "repaired",
        date: "2026-12-19T11:20:00Z",
      },
      {
        id: "seed-d4",
        product: "Certified laptop power adapter",
        category: "electronics",
        price: 45,
        necessity: "essential",
        alternative: "none",
        motivation: "practical",
        repair: "cannot_repair",
        needIndex: 96,
        outcome: "bought_needed",
        date: "2026-12-16T09:05:00Z",
      },
    ],
    challenges: window.CE_DATA.DEFAULT_CHALLENGES.map((c) => ({ ...c })),
    aiSettings: {
      provider: "rule",
      apiKey: "",
      model: "",
    },
    chat: [
      {
        role: "bot",
        mode: "rule",
        text: "Welcome to ReThink Earth. I can read your latest Lifestyle Assessment and Desire decisions stored in this browser to give practical, honest next steps — without guilt or invented CO₂ numbers.\n\nTry clicking a prompt above or asking what to change first.",
        time: "Just now",
      },
    ],
  }),
};
