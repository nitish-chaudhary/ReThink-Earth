/* ReThink Earth — Main Application State, SVG Charts, Persistence & Interactions */
(() => {
  const STORAGE_KEY = "rethink_earth_mvp_v1";
  const DATA = window.CE_DATA;

  let state = loadState();
  let assessIdx = 0;
  let assessDraft = {};
  let pendingReflection = null;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function esc(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 2900);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.assessments) && Array.isArray(parsed.decisions)) {
          return parsed;
        }
      }
    } catch (_) {
      // ignore corrupted storage
    }
    const sample = DATA.createSampleState();
    saveStateObj(sample);
    return sample;
  }

  function saveStateObj(obj) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function persist() {
    saveStateObj(state);
    refreshChrome();
  }

  function seedDefaultDraft() {
    const latest = state.assessments[state.assessments.length - 1];
    assessDraft = {};
    DATA.DOMAINS.forEach((d) => {
      const target = latest?.scores?.[d.id] ?? 65;
      d.questions.forEach((q) => {
        // Pre-select closest option so radar feels alive & editable immediately
        let best = q.options[1];
        let minDiff = Infinity;
        q.options.forEach((o) => {
          const diff = Math.abs(o.score - target);
          if (diff < minDiff) {
            minDiff = diff;
            best = o;
          }
        });
        assessDraft[q.id] = best.score;
      });
    });
  }

  function navigate(tab) {
    $$(".nav-link").forEach((b) => b.classList.toggle("active", b.dataset.nav === tab));
    $$(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${tab}`));
    $("#navLinks").classList.remove("open");
    $("#mobileMenuBtn").setAttribute("aria-expanded", "false");

    if (tab === "home") renderHome();
    if (tab === "assessment") renderAssessment();
    if (tab === "assistant") renderAssistant();
    if (tab === "dashboard") renderDashboard();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function refreshChrome() {
    const latest = state.assessments[state.assessments.length - 1] || null;
    const doneCh = state.challenges.filter((c) => c.done).length;
    $("#navDecisionCount").textContent = state.decisions.length;
    $("#heroDecisionsCount").textContent = state.decisions.length;
    $("#heroScoreVal").textContent = latest ? `${latest.overall}/100` : "—";
    $("#heroChallengesVal").textContent = `${doneCh}/${state.challenges.length}`;

    const modeBadge = $("#assistantModeBadge");
    if (state.aiSettings?.provider !== "rule" && state.aiSettings?.apiKey) {
      modeBadge.textContent = `LIVE LLM · ${state.aiSettings.provider.toUpperCase()}`;
      modeBadge.className = "badge badge-est";
    } else {
      modeBadge.textContent = "RULE-BASED ENGINE";
      modeBadge.className = "badge badge-fact";
    }
  }

  /* ---------------- Home ---------------- */
  function renderHome() {
    refreshChrome();
    const strip = $("#homeFactsStrip");
    const chosen = [DATA.VERIFIED_FACTS[1], DATA.VERIFIED_FACTS[2], DATA.VERIFIED_FACTS[3]];
    strip.innerHTML = chosen
      .map(
        (f) => `
      <article class="fact-tile">
        <span class="badge badge-fact">VERIFIED REFERENCE</span>
        <div class="ft-val">${esc(f.value)}</div>
        <p>${esc(f.text)}</p>
        <small>${esc(f.source)}</small>
      </article>`
      )
      .join("");
  }

  /* ---------------- SVG Radar Chart ---------------- */
  function buildRadarSvg(scores, size = 290) {
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.34;
    const domains = DATA.DOMAINS;
    const n = domains.length;

    const pt = (idx, pct) => {
      const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
      const r = (Math.max(0, Math.min(100, pct)) / 100) * radius;
      return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
    };

    const parts = [];
    // Rings
    [25, 50, 75, 100].forEach((lvl) => {
      const pts = domains.map((_, i) => pt(i, lvl).map((x) => x.toFixed(1)).join(",")).join(" ");
      parts.push(`<polygon points="${pts}" fill="${lvl === 100 ? "#f7f5ef" : "none"}" stroke="#d2cab9" stroke-width="1" />`);
    });
    // Axes + labels
    domains.forEach((d, i) => {
      const [ax, ay] = pt(i, 100);
      const [lx, ly] = pt(i, 126);
      const score = scores[d.id] ?? 0;
      parts.push(`<line x1="${cx}" y1="${cy}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="#d2cab9" stroke-width="1" />`);
      parts.push(
        `<text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" font-weight="600" fill="#1b4332">${esc(d.label)}</text>` +
          `<text x="${lx.toFixed(1)}" y="${(ly + 11).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#52635b">${Math.round(score)}</text>`
      );
    });
    // Value polygon
    const valPts = domains.map((d, i) => pt(i, scores[d.id] ?? 0).map((x) => x.toFixed(1)).join(",")).join(" ");
    parts.push(`<polygon points="${valPts}" fill="rgba(45,106,79,0.28)" stroke="#1b4332" stroke-width="2.2" />`);
    domains.forEach((d, i) => {
      const [vx, vy] = pt(i, scores[d.id] ?? 0);
      parts.push(`<circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="4" fill="#1b4332" stroke="#fff" stroke-width="1.5" />`);
    });

    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="6-domain lifestyle radar chart">${parts.join("")}</svg>`;
  }

  /* ---------------- Assessment ---------------- */
  function computeDraftScores() {
    const scores = {};
    let sum = 0;
    let weakest = DATA.DOMAINS[0].id;
    let lowest = Infinity;

    DATA.DOMAINS.forEach((d) => {
      const vals = d.questions.map((q) => Number(assessDraft[q.id] ?? 50));
      const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      scores[d.id] = avg;
      sum += avg;
      if (avg < lowest) {
        lowest = avg;
        weakest = d.id;
      }
    });
    return {
      scores,
      overall: Math.round(sum / DATA.DOMAINS.length),
      weakestDomain: weakest,
    };
  }

  function renderAssessment() {
    const dom = DATA.DOMAINS[assessIdx];
    $("#assessDomainTitle").textContent = dom.label;
    $("#assessProgressText").textContent = `Step ${assessIdx + 1} of ${DATA.DOMAINS.length}`;
    $("#assessProgressBar").style.width = `${((assessIdx + 1) / DATA.DOMAINS.length) * 100}%`;

    $("#domainTabs").innerHTML = DATA.DOMAINS.map(
      (d, idx) =>
        `<button type="button" class="d-tab ${idx === assessIdx ? "active" : idx < assessIdx ? "done" : ""}" data-dom-idx="${idx}">${esc(d.label)}</button>`
    ).join("");

    $$("[data-dom-idx]").forEach((btn) =>
      btn.addEventListener("click", () => {
        assessIdx = Number(btn.dataset.domIdx);
        renderAssessment();
      })
    );

    $("#assessmentQuestions").innerHTML = dom.questions
      .map(
        (q) => `
      <div class="q-block">
        <p class="q-title">${esc(q.text)}</p>
        <div class="radio-grid">
          ${q.options
            .map(
              (o) => `
            <label class="radio-card">
              <input type="radio" name="${esc(q.id)}" value="${o.score}" ${Number(assessDraft[q.id]) === o.score ? "checked" : ""} />
              <span>${esc(o.label)}</span>
            </label>`
            )
            .join("")}
        </div>
      </div>`
      )
      .join("");

    $$("#assessmentQuestions input[type='radio']").forEach((inp) =>
      inp.addEventListener("change", (e) => {
        assessDraft[e.target.name] = Number(e.target.value);
        renderAssessmentPreview();
      })
    );

    $("#assessPrevBtn").disabled = assessIdx === 0;
    $("#assessNextBtn").textContent =
      assessIdx === DATA.DOMAINS.length - 1 ? "Save Assessment to Dashboard ✓" : "Next Domain →";

    renderAssessmentPreview();
  }

  function renderAssessmentPreview() {
    const calc = computeDraftScores();
    const wDom = DATA.DOMAINS.find((d) => d.id === calc.weakestDomain);
    $("#assessRadarPreview").innerHTML = buildRadarSvg(calc.scores, 286);
    $("#assessSummaryResult").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <strong>Estimated Habit Index</strong>
        <span class="mono-pill">${calc.overall} / 100</span>
      </div>
      <p class="tiny-note" style="margin:0">
        Highest-leverage domain right now: <strong>${esc(wDom.label)} (${calc.scores[wDom.id]}/100)</strong>.<br/>
        Suggested focus: ${esc(wDom.tip)}
      </p>
    `;
  }

  function saveAssessment() {
    const calc = computeDraftScores();
    state.isSampleData = false;
    state.assessments.push({
      id: `a-${Date.now()}`,
      date: new Date().toISOString(),
      scores: calc.scores,
      overall: calc.overall,
      weakestDomain: calc.weakestDomain,
    });
    persist();
    toast(`Assessment saved (${calc.overall}/100 estimated index).`);
    navigate("dashboard");
  }

  /* ---------------- Question Your Desire ---------------- */
  function evaluateDesireForm(fd) {
    const product = String(fd.product || "").trim() || "Planned purchase";
    const category = fd.category || "shopping";
    const price = Number(fd.price || 0);
    const guide = DATA.CATEGORY_GUIDANCE[category] || DATA.CATEGORY_GUIDANCE.shopping;
    const fact = DATA.VERIFIED_FACTS.find((f) => f.id === guide.factId) || DATA.VERIFIED_FACTS[0];

    // Transparent Need Index (0 = triggered want, 100 = core need)
    let need = 0;
    if (fd.necessity === "essential") need += 40;
    else if (fd.necessity === "helpful") need += 18;
    else need += 4;

    if (fd.alternative === "none") need += 25;
    else if (fd.alternative === "borrow_used") need += 10;
    else need += 2;

    if (fd.motivation === "practical") need += 20;
    else if (fd.motivation === "social") need += 5;
    else need += 3;

    if (fd.repair === "cannot_repair") need += 15;
    else if (fd.repair === "repurpose") need += 5;
    else need += 2;

    const triggerPhrases = {
      discount: "I see a limited-time discount or sale banner",
      social: "I feel pulled to buy after seeing a post or peer upgrade",
      mood: "I am bored, tired, or stressed while browsing",
      practical: "I think I need to replace something urgently",
    };

    let verdictClass = "pause";
    let badge = "CONSIDER A 48-HOUR PAUSE";
    let headline = "This leans more toward a triggered want than an urgent need.";
    let plan = `If ${triggerPhrases[fd.motivation].toLowerCase()}, then I will close the tab for 48 hours and test one alternative before buying.`;

    if (need >= 75) {
      verdictClass = "essential";
      badge = "LOOKS LIKE A CORE NEED";
      headline = "This appears genuinely useful — focus on durability, repairability, and right-sizing.";
      plan = "Before checking out, I will compare repairability, warranty length, and certified used/durable options.";
    } else if (need >= 45) {
      verdictClass = "mixed";
      badge = "MIXED SIGNAL · PAUSE & CHECK";
      headline = "There is some utility here, but alternatives or a repair may cover it.";
      plan = `If ${triggerPhrases[fd.motivation].toLowerCase()}, then I will check my existing option or a repair quote before spending${price > 0 ? ` $${price}` : ""}.`;
    }

    return {
      product,
      category,
      price,
      necessity: fd.necessity,
      alternative: fd.alternative,
      motivation: fd.motivation,
      repair: fd.repair,
      needIndex: need,
      verdictClass,
      badge,
      headline,
      plan,
      guide,
      fact,
    };
  }

  function renderDesireOutcome(r) {
    pendingReflection = r;
    $("#desirePlaceholder").classList.add("hidden");
    const box = $("#desireOutput");
    box.classList.remove("hidden");
    const barColor = r.guide.pressurePct >= 75 ? "#9e4738" : r.guide.pressurePct >= 60 ? "#b07d4f" : "#2d6a4f";

    box.innerHTML = `
      <div class="signal-box ${r.verdictClass}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
          <span class="badge ${r.verdictClass === "essential" ? "badge-fact" : "badge-est"}">${esc(r.badge)}</span>
          <span class="mono-note">Need Index: ${r.needIndex}/100 (est.)</span>
        </div>
        <h3 style="margin:4px 0">${esc(r.headline)}</h3>
        <p class="tiny-note" style="margin:0">${esc(r.product)}${r.price > 0 ? ` · ~$${r.price}` : ""}</p>
      </div>

      <div style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;font-size:0.84rem">
          <strong>Relative Environmental Pressure</strong>
          <span class="mono-note">${esc(r.guide.pressure)} (qualitative)</span>
        </div>
        <div class="pressure-meter">
          <div class="pressure-fill" style="width:${r.guide.pressurePct}%;background:${barColor}"></div>
        </div>
        <p class="tiny-note">${esc(r.guide.reason)} <span class="badge badge-est">NO FAKE CO₂ NUMBER</span></p>
      </div>

      <div class="info-box sage">
        <strong>Your If–Then Pause Plan</strong>
        <p style="margin:4px 0 0">&ldquo;${esc(r.plan)}&rdquo;</p>
      </div>

      <div class="info-box">
        <strong>Practical Alternatives</strong>
        <ul class="clean-list" style="margin-top:5px;font-size:0.82rem">
          ${r.guide.alternatives.map((a) => `<li>${esc(a)}</li>`).join("")}
        </ul>
      </div>

      <div class="info-box earth">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px">
          <span class="badge badge-fact">VERIFIED REFERENCE</span>
          <strong style="font-family:var(--font-mono);font-size:0.78rem">${esc(r.fact.value)}</strong>
        </div>
        <p style="margin:0;font-size:0.8rem">${esc(r.fact.text)}<br/><small style="color:#6d4c32">${esc(r.fact.source)}</small></p>
      </div>

      <div class="divider"></div>
      <h4 style="margin-bottom:2px">Log Your Decision to Dashboard</h4>
      <p class="tiny-note" style="margin-top:0">Honest choices — never penalized for buying what you truly need.</p>
      <div class="decision-btn-grid">
        <button type="button" class="btn btn-primary btn-sm" data-log-outcome="paused">Pause 48h / Skip</button>
        <button type="button" class="btn btn-secondary btn-sm" data-log-outcome="repaired">Repair Existing Item</button>
        <button type="button" class="btn btn-ghost btn-sm" data-log-outcome="reused">Reuse / Borrow / Used</button>
        <button type="button" class="btn btn-ghost btn-sm" data-log-outcome="bought_needed">Buy — Genuinely Needed</button>
      </div>
    `;

    $$("[data-log-outcome]").forEach((btn) =>
      btn.addEventListener("click", () => {
        if (!pendingReflection) return;
        state.isSampleData = false;
        state.decisions.unshift({
          id: `d-${Date.now()}`,
          product: pendingReflection.product,
          category: pendingReflection.category,
          price: pendingReflection.price,
          necessity: pendingReflection.necessity,
          alternative: pendingReflection.alternative,
          motivation: pendingReflection.motivation,
          repair: pendingReflection.repair,
          needIndex: pendingReflection.needIndex,
          outcome: btn.dataset.logOutcome,
          date: new Date().toISOString(),
        });
        persist();
        toast(`Decision logged: "${btn.textContent}"`);
      })
    );
  }

  /* ---------------- Assistant ---------------- */
  function renderAssistant() {
    refreshChrome();
    const ctx = window.CE_ASSISTANT.summarizeContext(state);
    const wDom = ctx.weakest ? DATA.DOMAINS.find((d) => d.id === ctx.weakest[0]) : null;
    $("#assistantContextCard").innerHTML = `
      <div class="ctx-row"><span>Latest assessment</span><strong>${ctx.latest ? `${ctx.latest.overall}/100 (est.)` : "None yet"}</strong></div>
      <div class="ctx-row"><span>Top opportunity</span><strong>${wDom ? `${wDom.label} (${ctx.weakest[1]})` : "Take assessment"}</strong></div>
      <div class="ctx-row"><span>Desire pauses logged</span><strong>${ctx.decisions.length}</strong></div>
      <div class="ctx-row"><span>Shifted from impulse</span><strong>${ctx.pausedOrShifted}</strong></div>
      <div class="ctx-row"><span>Open challenges</span><strong>${ctx.pendingChallenges.length}</strong></div>
    `;
    $("#assistantMiniFacts").innerHTML = [DATA.VERIFIED_FACTS[0], DATA.VERIFIED_FACTS[1], DATA.VERIFIED_FACTS[2]]
      .map((f) => `<div class="mini-fact-item"><strong>${esc(f.value)}</strong> — ${esc(f.title)} (${esc(f.source.split("·")[0].trim())})</div>`)
      .join("");

    renderChatMessages();
  }

  function renderChatMessages() {
    const box = $("#chatMessages");
    box.innerHTML = (state.chat || [])
      .map(
        (m) => `
      <div class="msg ${m.role === "user" ? "user" : "bot"}">${esc(m.text)}<span class="msg-meta">${
          m.role === "user" ? "You" : m.mode === "rule" ? "Rule-based engine (verified facts only)" : `LLM · ${m.mode.toUpperCase()}`
        } · ${esc(m.time || "")}</span></div>`
      )
      .join("");
    box.scrollTop = box.scrollHeight;
  }

  async function sendChat(text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    state.chat.push({ role: "user", text: clean, time: nowLabel });
    renderChatMessages();

    const typing = { role: "bot", mode: "rule", text: "Thinking through your habits...", time: "..." };
    state.chat.push(typing);
    renderChatMessages();

    const res = await window.CE_ASSISTANT.reply(clean, state);
    state.chat.pop();
    state.chat.push({
      role: "bot",
      mode: res.mode,
      text: res.text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
    if (state.chat.length > 30) state.chat = state.chat.slice(-30);
    persist();
    renderChatMessages();
  }

  /* ---------------- Dashboard ---------------- */
  function outcomeLabel(o) {
    return (
      {
        paused: "Paused / Skipped",
        repaired: "Repaired Item",
        reused: "Reused / Swapped",
        borrowed: "Borrowed / Used",
        bought_needed: "Bought — Needed",
        bought_impulse: "Bought — Impulse",
      }[o] || o
    );
  }

  function buildDonutSvg(counts) {
    const groups = [
      { key: "paused", label: "Paused / Skipped", color: "#1b4332", count: counts.paused || 0 },
      { key: "circular", label: "Repaired / Reused", color: "#52796f", count: (counts.repaired || 0) + (counts.reused || 0) + (counts.borrowed || 0) },
      { key: "bought_needed", label: "Bought — Needed", color: "#c8b69e", count: counts.bought_needed || 0 },
      { key: "bought_impulse", label: "Bought — Impulse", color: "#9e4738", count: counts.bought_impulse || 0 },
    ];
    const total = groups.reduce((a, g) => a + g.count, 0);
    if (total === 0) {
      return `<p class="tiny-note">No desire decisions logged yet. Pause an item in <em>Question Your Desire</em>.</p>`;
    }

    const r = 68;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const segs = groups
      .filter((g) => g.count > 0)
      .map((g) => {
        const dash = (g.count / total) * circ;
        const el = `<circle cx="95" cy="95" r="${r}" fill="none" stroke="${g.color}" stroke-width="22" stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 95 95)" />`;
        offset += dash;
        return el;
      })
      .join("");

    const legend = groups
      .map(
        (g) => `
      <div class="legend-item">
        <span class="swatch" style="background:${g.color}"></span>
        <span>${esc(g.label)}: <strong>${g.count}</strong></span>
      </div>`
      )
      .join("");

    return `
      <svg viewBox="0 0 190 190" width="190" height="190" role="img" aria-label="Decision outcomes donut chart">
        ${segs}
        <text x="95" y="92" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="26" fill="#14241c">${total}</text>
        <text x="95" y="110" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" fill="#52635b">decisions</text>
      </svg>
      <div class="donut-legend">${legend}</div>
    `;
  }

  function buildProgressRing(done, total) {
    const pct = total ? Math.round((done / total) * 100) : 0;
    const r = 18;
    const circ = 2 * Math.PI * r;
    const dash = (pct / 100) * circ;
    return `
      <svg viewBox="0 0 46 46" width="46" height="46">
        <circle cx="23" cy="23" r="${r}" fill="none" stroke="#ece6d9" stroke-width="5" />
        <circle cx="23" cy="23" r="${r}" fill="none" stroke="#1b4332" stroke-width="5" stroke-linecap="round"
          stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 23 23)" />
      </svg>
      <span>${done}/${total} complete (${pct}%)</span>
    `;
  }

  function renderDashboard() {
    refreshChrome();
    $("#sampleDataBanner").classList.toggle("hidden", !state.isSampleData);

    const latest = state.assessments[state.assessments.length - 1] || null;
    const prev = state.assessments.length > 1 ? state.assessments[state.assessments.length - 2] : null;
    const delta = latest && prev ? latest.overall - prev.overall : null;

    const counts = {};
    let avoidedSpend = 0;
    let shiftedCount = 0;
    state.decisions.forEach((d) => {
      counts[d.outcome] = (counts[d.outcome] || 0) + 1;
      if (["paused", "repaired", "reused", "borrowed"].includes(d.outcome)) {
        shiftedCount += 1;
        avoidedSpend += Number(d.price || 0);
      }
    });
    const shiftRate = state.decisions.length ? Math.round((shiftedCount / state.decisions.length) * 100) : 0;
    const doneCh = state.challenges.filter((c) => c.done).length;

    $("#dashboardKpis").innerHTML = `
      <div class="kpi-card">
        <span>Latest Habit Index</span>
        <strong>${latest ? `${latest.overall}/100` : "—"}</strong>
        <span class="badge badge-est">${delta !== null ? `${delta >= 0 ? "+" : ""}${delta} vs prior (est.)` : "ESTIMATED INDICATOR"}</span>
      </div>
      <div class="kpi-card">
        <span>Impulse-Shift Rate</span>
        <strong>${shiftRate}%</strong>
        <span class="tiny-note">${shiftedCount} of ${state.decisions.length} pauses redirected</span>
      </div>
      <div class="kpi-card">
        <span>Self-Logged Spend Paused</span>
        <strong>$${Math.round(avoidedSpend).toLocaleString()}</strong>
        <span class="tiny-note">Avoid rebound spending elsewhere</span>
      </div>
      <div class="kpi-card">
        <span>Weekly Challenges</span>
        <strong>${doneCh}/${state.challenges.length}</strong>
        <span class="tiny-note">${state.assessments.length} assessment(s) saved</span>
      </div>
    `;

    // Charts
    $("#dashRadarChart").innerHTML = latest
      ? buildRadarSvg(latest.scores, 300)
      : `<p class="tiny-note">Complete a Lifestyle Assessment to see your 6-domain profile.</p>`;
    $("#dashDonutChart").innerHTML = buildDonutSvg(counts);

    // Challenges
    $("#challengeRing").innerHTML = buildProgressRing(doneCh, state.challenges.length);
    $("#challengesList").innerHTML = state.challenges
      .map(
        (c) => `
      <label class="challenge-item ${c.done ? "completed" : ""}">
        <input type="checkbox" data-ch-id="${esc(c.id)}" ${c.done ? "checked" : ""} />
        <div class="challenge-text">
          <strong>${esc(c.title)}</strong>
          <small>${esc(c.domain)} &middot; ${esc(c.detail || "Personal weekly habit")}</small>
        </div>
      </label>`
      )
      .join("");

    $$("[data-ch-id]").forEach((cb) =>
      cb.addEventListener("change", () => {
        const item = state.challenges.find((c) => c.id === cb.dataset.chId);
        if (item) item.done = cb.checked;
        state.isSampleData = false;
        persist();
        renderDashboard();
      })
    );

    // Decision history
    $("#decisionLogMeta").textContent = `${state.decisions.length} logged`;
    $("#decisionHistoryList").innerHTML = state.decisions.length
      ? state.decisions
          .map(
            (d) => `
        <div class="hist-item">
          <div class="hist-top">
            <strong>${esc(d.product)}</strong>
            <span class="badge ${d.outcome === "bought_impulse" ? "badge-danger" : "badge-fact"}">${esc(outcomeLabel(d.outcome))}</span>
          </div>
          <div class="hist-meta">
            ${esc(d.category)} &middot; Need index ${d.needIndex}/100 (est.)${d.price ? ` &middot; ~$${d.price}` : ""} &middot; ${new Date(d.date).toLocaleDateString()}
          </div>
        </div>`
          )
          .join("")
      : `<p class="tiny-note">No decisions logged yet.</p>`;

    // Assessment history
    $("#assessLogMeta").textContent = `${state.assessments.length} saved`;
    $("#assessHistoryList").innerHTML = state.assessments.length
      ? [...state.assessments]
          .reverse()
          .map(
            (a) => `
        <div class="hist-item">
          <div class="hist-top">
            <strong>Habit Index: ${a.overall}/100</strong>
            <span class="badge badge-est">ESTIMATED</span>
          </div>
          <div class="hist-meta">
            Focus area: ${esc(a.weakestDomain)} (${a.scores[a.weakestDomain]}/100) &middot; ${new Date(a.date).toLocaleDateString()}
          </div>
        </div>`
          )
          .join("")
      : `<p class="tiny-note">No completed assessments yet.</p>`;
  }

  /* ---------------- Wire All Events ---------------- */
  function wire() {
    $$("[data-nav]").forEach((el) => {
      el.addEventListener("click", () => navigate(el.dataset.nav));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate(el.dataset.nav);
        }
      });
    });

    $("#mobileMenuBtn").addEventListener("click", () => {
      const open = $("#navLinks").classList.toggle("open");
      $("#mobileMenuBtn").setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Assessment buttons
    $("#assessPrevBtn").addEventListener("click", () => {
      if (assessIdx > 0) {
        assessIdx -= 1;
        renderAssessment();
      }
    });
    $("#assessNextBtn").addEventListener("click", () => {
      if (assessIdx < DATA.DOMAINS.length - 1) {
        assessIdx += 1;
        renderAssessment();
      } else {
        saveAssessment();
      }
    });

    // Desire example chips
    $$("[data-example]").forEach((chip) =>
      chip.addEventListener("click", () => {
        const [prod, cat, price] = chip.dataset.example.split("|");
        $("#desireProduct").value = prod;
        $("#desireCategory").value = cat;
        $("#desirePrice").value = price;
      })
    );

    $("#desireForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const outcome = evaluateDesireForm({
        product: $("#desireProduct").value,
        category: $("#desireCategory").value,
        price: $("#desirePrice").value,
        necessity: fd.get("d_necessity"),
        alternative: fd.get("d_alternative"),
        motivation: fd.get("d_motivation"),
        repair: fd.get("d_repair"),
      });
      renderDesireOutcome(outcome);
    });

    // Assistant
    $$("[data-prompt]").forEach((btn) =>
      btn.addEventListener("click", () => sendChat(btn.dataset.prompt))
    );
    $("#chatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = $("#chatInput");
      const val = inp.value;
      inp.value = "";
      sendChat(val);
    });

    // LLM Settings modal
    $("#openAiSettingsBtn").addEventListener("click", () => {
      $("#aiProvider").value = state.aiSettings?.provider || "rule";
      $("#aiApiKey").value = state.aiSettings?.apiKey || "";
      $("#aiModel").value = state.aiSettings?.model || "";
      $("#aiModalBackdrop").classList.remove("hidden");
    });
    $("#closeAiModalBtn").addEventListener("click", () => $("#aiModalBackdrop").classList.add("hidden"));
    $("#aiModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "aiModalBackdrop") $("#aiModalBackdrop").classList.add("hidden");
    });
    $("#disableAiBtn").addEventListener("click", () => {
      state.aiSettings = { provider: "rule", apiKey: "", model: "" };
      persist();
      $("#aiModalBackdrop").classList.add("hidden");
      toast("Switched to offline rule-based engine.");
    });
    $("#aiSettingsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.aiSettings = {
        provider: $("#aiProvider").value,
        apiKey: $("#aiApiKey").value.trim(),
        model: $("#aiModel").value.trim(),
      };
      persist();
      $("#aiModalBackdrop").classList.add("hidden");
      toast(
        state.aiSettings.provider === "rule" || !state.aiSettings.apiKey
          ? "Using offline rule-based engine."
          : `Live LLM mode enabled (${state.aiSettings.provider.toUpperCase()}).`
      );
    });

    // Custom challenge
    $("#customChallengeForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = $("#customChallengeInput").value.trim();
      if (!text) return;
      state.challenges.push({
        id: `ch-${Date.now()}`,
        domain: $("#customChallengeDomain").value,
        title: text,
        detail: "Added by you",
        done: false,
      });
      $("#customChallengeInput").value = "";
      state.isSampleData = false;
      persist();
      renderDashboard();
      toast("Weekly challenge added.");
    });

    // Sample & reset
    $("#loadSampleBtn").addEventListener("click", () => {
      state = DATA.createSampleState();
      seedDefaultDraft();
      persist();
      renderDashboard();
      toast("Sample data restored.");
    });
    $("#clearAllBtn").addEventListener("click", () => {
      state = {
        isSampleData: false,
        assessments: [],
        decisions: [],
        challenges: DATA.DEFAULT_CHALLENGES.map((c) => ({ ...c, done: false })),
        aiSettings: state.aiSettings || { provider: "rule", apiKey: "", model: "" },
        chat: [
          {
            role: "bot",
            mode: "rule",
            text: "Local data cleared. Take a Lifestyle Assessment or pause a purchase in Question Your Desire to start fresh.",
            time: "Just now",
          },
        ],
      };
      seedDefaultDraft();
      persist();
      renderDashboard();
      toast("All local records cleared.");
    });
  }

  function init() {
    seedDefaultDraft();
    wire();
    renderHome();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
