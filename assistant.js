/* ReThink Earth — Hybrid Sustainability Assistant
 * - Uses an LLM API (OpenAI or Gemini) ONLY if the user enters credentials locally.
 * - Falls back automatically and transparently to a deterministic, context-aware
 *   rule-based engine that NEVER fabricates environmental statistics.
 */

window.CE_ASSISTANT = (() => {
  function summarizeContext(state) {
    const latest = state.assessments[state.assessments.length - 1] || null;
    const decisions = state.decisions || [];
    const pendingChallenges = (state.challenges || []).filter((c) => !c.done);

    let weakest = null;
    let strongest = null;
    if (latest && latest.scores) {
      const sorted = Object.entries(latest.scores).sort((a, b) => a[1] - b[1]);
      weakest = sorted[0];
      strongest = sorted[sorted.length - 1];
    }

    const motivationCounts = {};
    let pausedOrShifted = 0;
    decisions.forEach((d) => {
      motivationCounts[d.motivation] = (motivationCounts[d.motivation] || 0) + 1;
      if (["paused", "reused", "repaired", "borrowed"].includes(d.outcome)) {
        pausedOrShifted += 1;
      }
    });
    const topMot = Object.entries(motivationCounts).sort((a, b) => b[1] - a[1])[0] || null;

    return { latest, decisions, pendingChallenges, weakest, strongest, topMot, pausedOrShifted };
  }

  function ruleBasedReply(userText, state) {
    const q = String(userText || "").toLowerCase();
    const ctx = summarizeContext(state);
    const domains = window.CE_DATA.DOMAINS;
    const domainById = Object.fromEntries(domains.map((d) => [d.id, d]));

    // 1. User asks about priorities / assessment
    if (/priority|first|assess|score|focus|start|weak/.test(q)) {
      if (!ctx.latest) {
        return (
          "You haven't completed a Lifestyle Assessment yet.\n\n" +
          "Take the 2-minute check across shopping, food, transport, electricity, water, and waste — " +
          "then ask me again and I'll pinpoint your highest-leverage habit shift.\n\n" +
          "In the meantime, pausing non-essential purchases for 48 hours is the simplest low-friction place to start."
        );
      }
      const wDom = domainById[ctx.weakest[0]];
      const sDom = domainById[ctx.strongest[0]];
      return (
        `Based on your latest self-assessment (Overall Habit Index: ${ctx.latest.overall}/100, estimated indicator):\n\n` +
        `• Strongest area: ${sDom.label} (${ctx.strongest[1]}/100) — keep that steady.\n` +
        `• Top opportunity: ${wDom.label} (${ctx.weakest[1]}/100).\n` +
        `• Practical next step: ${wDom.tip}\n\n` +
        `Why start small? Behaviour research shows concrete cue-based habits outperform vague goals. ` +
        `Try checking off one ${wDom.label.toLowerCase()} challenge on your Dashboard this week.`
      );
    }

    // 2. User asks about impulse shopping / flash sales / marketing / desire
    if (/flash|sale|impulse|shopping|urge|buy|discount|ads|fashion|clothes|desire/.test(q)) {
      return (
        "Flash sales manufacture urgency so checkout happens before reflection. Three evidence-grounded habits help interrupt that loop:\n\n" +
        "1. Write an If–Then plan: \"If I see a countdown timer or 'limited-time' deal, then I close the tab and wait 48 hours.\"\n" +
        "2. Run the full-price test: Ask whether you would still plan to buy it next Tuesday with zero discount.\n" +
        "3. Watch for the rebound trap: Skipping a discount purchase only reduces material pressure if the saved money isn't spent on extra flights or another haul.\n\n" +
        "Verified context: Fashion/textiles drive ~2%–8% of global GHG emissions and ~20% of industrial wastewater pollution (UNEP / UN Alliance for Sustainable Fashion, 2023)."
      );
    }

    // 3. User asks about electricity / energy / AC / solar / power
    if (/electric|energy|power|ac\b|cooling|heat|solar|light|bill|appliance/.test(q)) {
      return (
        "Follow the IPCC Avoid–Shift–Improve order for home electricity:\n\n" +
        "1. Avoid unnecessary load first: Use shading curtains, cross-ventilation, ceiling fans, and unplug idle chargers/set-top boxes.\n" +
        "2. Moderate setpoints: Nudging AC up 1–2°C (or heating slightly down) trims runtime with minimal comfort change — and remember the rebound effect (buying a more efficient unit shouldn't mean leaving it on twice as long).\n" +
        "3. Power what remains cleanly: Where available, opt into utility renewable tariffs or evaluate rooftop solar after reducing baseline load.\n\n" +
        "Note: I avoid estimating exact kWh or CO₂ savings without your actual utility meter readings."
      );
    }

    // 4. User asks about food waste / diet / takeout
    if (/food|waste|meal|cook|fridge|takeout|delivery|meat|plant|eat/.test(q)) {
      return (
        "Household food waste is a quiet, high-leverage issue. Verified reference: Globally, households generate ~631M tonnes of food waste per year — about 79 kg per person (UNEP Food Waste Index Report 2024).\n\n" +
        "Three realistic changes:\n" +
        "• Do a 2-minute 'eat-first' shelf check before opening delivery apps.\n" +
        "• Right-size portions when ordering out and skip disposable cutlery/linings.\n" +
        "• Swap a few weekly meals toward plant-forward staples (lentils, beans, seasonal vegetables).\n\n" +
        "None of this requires perfection — simply throwing out less edible food saves both money and upstream farmland/water pressure."
      );
    }

    // 5. User asks about electronics / repair / laptop / phone
    if (/phone|laptop|repair|e-waste|ewaste|gadget|electronic|battery|headphone|reuse/.test(q)) {
      return (
        "Before replacing a device, pause on the embodied manufacturing impact:\n\n" +
        "• Verified reference: Only 22.3% of the 62M tonnes of global e-waste generated in 2022 was formally collected and recycled (UNITAR/ITU Global E-waste Monitor 2024).\n" +
        "• First check: Battery swap, charging port cleaning, cable replacement, or clearing storage often restores daily usability.\n" +
        "• If truly unrepairable: Check certified refurbished units or borrow rarely used tools — and drop the dead device at an authorized e-waste recycler rather than mixed trash."
      );
    }

    // 6. User asks about plastic / packaging / water / waste
    if (/plastic|packag|water|shower|laundry|bottle|trash|recycl/.test(q)) {
      return (
        "Recycling alone cannot fix linear consumption:\n\n" +
        "• Verified reference: Only 9% of global plastic waste is recycled after sorting and reprocessing losses; 22% is mismanaged or leaked (OECD Global Plastics Outlook 2022).\n" +
        "• Plastic & waste: Focus on refusal/reuse first (reusable bottle, cloth bag, repairing working containers instead of throwing them out for 'aesthetic' jars).\n" +
        "• Water: Fix slow drips promptly, shorten showers slightly, and run full laundry/dish loads — avoiding half-loads saves both water and heating electricity."
      );
    }

    // 7. User asks to review their paused decisions / patterns
    if (/review|decision|pattern|pause|log|history|progress|dashboard|challenge/.test(q)) {
      const motLabels = {
        discount: "flash sales / discounts",
        social: "social comparison / trends",
        mood: "stress or boredom browsing",
        practical: "genuine practical needs",
      };
      const topLabel = ctx.topMot ? motLabels[ctx.topMot[0]] || ctx.topMot[0] : "none yet";
      const nextCh = ctx.pendingChallenges[0]
        ? `Your next open weekly challenge is: "${ctx.pendingChallenges[0].title}".`
        : "You've checked off every active weekly challenge — consider adding one custom habit on the Dashboard!";
      return (
        `Here is an honest summary from your local log (no hidden tracking):\n\n` +
        `• Desire pauses logged: ${ctx.decisions.length} (${ctx.pausedOrShifted} shifted away from impulse buying via pause, repair, reuse, or borrowing).\n` +
        `• Most common spark: ${topLabel}.\n` +
        `• Open challenges: ${ctx.pendingChallenges.length} remaining. ${nextCh}\n\n` +
        `Remember: individual reflection builds healthier culture and lowers demand pressure, alongside broader corporate and policy accountability.`
      );
    }

    // 8. Default tailored response (never hallucinates exact metrics)
    const fallbackTip = ctx.weakest
      ? `Your latest assessment points to ${domainById[ctx.weakest[0]].label} (${ctx.weakest[1]}/100, estimated) as a good gentle starting point: ${domainById[ctx.weakest[0]].tip}`
      : "Try taking the 6-domain Lifestyle Assessment so I can tailor guidance to your everyday habits.";

    return (
      `I don't invent exact per-product carbon numbers — real footprints vary widely by factory energy mix and supply chains. Instead, here's a practical lens for "${userText.trim().slice(0, 80)}":\n\n` +
      `1. Question the service: What real need am I trying to meet, and can repair, borrowing, or waiting 48 hours cover it?\n` +
      `2. Systemic check: Look for durable, repairable goods and support policy/community options (public transit, right-to-repair, clean grids).\n` +
      `3. Your active lever: ${fallbackTip}`
    );
  }

  function buildSystemPrompt(state) {
    const ctx = summarizeContext(state);
    const assessLine = ctx.latest
      ? `Latest self-reported assessment: overall ${ctx.latest.overall}/100, scores ${JSON.stringify(ctx.latest.scores)}.`
      : "No lifestyle assessment completed yet.";
    const decisionLine = ctx.decisions.length
      ? `User logged ${ctx.decisions.length} desire pauses (${ctx.pausedOrShifted} paused/reused/repaired/borrowed). Top motivation trigger: ${ctx.topMot ? ctx.topMot[0] : "none"}.`
      : "No desire pauses logged yet.";

    return (
      "You are the ReThink Earth Sustainability Assistant. Help users question unnecessary consumption calmly without guilt-tripping. " +
      "CRITICAL RULES: Never fabricate environmental statistics or exact per-product kg CO2 estimates. Only cite verified facts if known " +
      "(e.g., UNEP GRO 2024: >55% GHG from material extraction; UNEP Food Waste Index 2024: 631M t/yr household, 79 kg/capita; " +
      "UNITAR 2024: 62M t e-waste, 22.3% recycled; OECD 2022: 9% plastic recycled; IPCC AR6 WGIII: 40-70% demand-side mitigation by 2050). " +
      "Acknowledge corporate, industrial, and policy roles alongside individual choices. Keep answers concise and actionable.\n" +
      `${assessLine}\n${decisionLine}`
    );
  }

  async function callOpenAI(userText, state, settings) {
    const model = settings.model || "gpt-4o-mini";
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 380,
        messages: [
          { role: "system", content: buildSystemPrompt(state) },
          { role: "user", content: userText },
        ],
      }),
    });
    if (!resp.ok) throw new Error(`OpenAI HTTP ${resp.status}`);
    const data = await resp.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) throw new Error("Empty OpenAI response");
    return reply.trim();
  }

  async function callGemini(userText, state, settings) {
    const model = settings.model || "gemini-2.0-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(settings.apiKey)}`;
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemPrompt(state) }] },
        contents: [{ role: "user", parts: [{ text: userText }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 380 },
      }),
    });
    if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
    const data = await resp.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) throw new Error("Empty Gemini response");
    return reply.trim();
  }

  async function reply(userText, state) {
    const settings = state.aiSettings || { provider: "rule", apiKey: "", model: "" };
    if (settings.provider !== "rule" && settings.apiKey && settings.apiKey.trim().length > 8) {
      try {
        const text =
          settings.provider === "openai"
            ? await callOpenAI(userText, state, settings)
            : await callGemini(userText, state, settings);
        return { text, mode: settings.provider, fallbackUsed: false };
      } catch (err) {
        return {
          text:
            ruleBasedReply(userText, state) +
            `\n\n[Auto-fallback note: Live ${settings.provider.toUpperCase()} API call failed (${err.message}); answered via offline rule engine.]`,
          mode: "rule",
          fallbackUsed: true,
        };
      }
    }
    return { text: ruleBasedReply(userText, state), mode: "rule", fallbackUsed: false };
  }

  return { reply, summarizeContext };
})();
