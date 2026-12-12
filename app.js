
```javascript
/* ============================================================================
 * BriefReady – The Living Brief (Round 3)
 * File: app.js
 * Team CodeX: Aharshana R., Karishma L., Darshana R.
 * ============================================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "briefready_r3_projects_v1";
  const ACTIVE_ID_KEY = "briefready_r3_active_id_v1";
  const SETTINGS_KEY = "briefready_r3_settings_v1";
  const LOCAL_SHEETS_KEY = "briefready_r3_local_sheets_v1";
  const FORK_BLOCK_MARKER = "\n\n[Interpretation Forks";

  const VAGUE_LIBRARY = {
    modern: {
      label: "Modern design / aesthetic",
      interpretations: [
        {
          title: "Minimalist High-Contrast UI",
          explanation: "Clean layout, generous whitespace, simple top navigation, and a restrained 2-3 color palette.",
          features: ["Clean typography", "Simple navigation", "Fast-loading static layout"],
          assumptions: ["Client prefers low visual clutter", "Minimal custom illustrations"],
          impact: "Low design overhead; fast frontend build",
          missing: "Brand palette, typography, reference websites",
          question: "Do you prefer a clean minimalist style with limited colors and simple navigation?"
        },
        {
          title: "Corporate Professional Design",
          explanation: "Structured multi-section layout focused on trust signals, business metrics, and responsive enterprise styling.",
          features: ["Trust badges & testimonials", "Structured product grid", "Accessible responsive layout"],
          assumptions: ["B2B or formal consumer audience", "Standard conversion funnels"],
          impact: "Moderate UI effort (+2-3 days for structured templates)",
          missing: "Target audience profile, copywriting readiness",
          question: "Should the site follow a formal corporate aesthetic with structured business sections?"
        },
        {
          title: "Interactive / Visually Rich Experience",
          explanation: "Motion transitions, micro-interactions, rich product previews, and dynamic UI components.",
          features: ["Scroll animations", "Interactive product galleries", "Custom UI states"],
          assumptions: ["Higher budget for frontend polish", "Optimized media assets available"],
          impact: "High frontend effort (+1-2 weeks, performance optimization needed)",
          missing: "Animation tolerance, mobile performance constraints",
          question: "Are rich animations and interactive visual effects a priority for your brand?"
        }
      ]
    },
    quickly: {
      label: "Delivery speed ('quickly' / 'ASAP' / 'fast')",
      interpretations: [
        {
          title: "2-Week MVP Launch",
          explanation: "Core functional slice only, using pre-built UI components and single-provider integrations.",
          features: ["Essential pages only", "Single payment/auth flow", "Post-launch backlog for extras"],
          assumptions: ["Content & brand assets ready immediately", "Fast client feedback (<24h)"],
          impact: "Strict scope freeze required",
          missing: "Exact target launch date, MVP must-haves",
          question: "Is a 2-week MVP release with core features only acceptable for your timeline?"
        },
        {
          title: "4-6 Week Standard Delivery",
          explanation: "Full initial release with QA testing, responsive polish, and revision cycle.",
          features: ["Complete core workflows", "Staging review", "Cross-browser QA"],
          assumptions: ["Weekly milestone sign-offs"],
          impact: "Balanced schedule & quality",
          missing: "Hard marketing or event deadline",
          question: "Would a 4-6 week timeline with a formal QA phase meet your launch target?"
        },
        {
          title: "Phased Rolling Releases",
          explanation: "Phase 1 storefront/core goes live early; secondary features roll out bi-weekly.",
          features: ["Phase 1 core launch", "Phase 2 enhancements"],
          assumptions: ["Ongoing retainer or phased milestones"],
          impact: "Reduces launch risk while supporting expanded scope",
          missing: "Phase 1 vs Phase 2 feature split",
          question: "Would you like to split delivery into a Phase 1 launch followed by Phase 2 additions?"
        }
      ]
    },
    "user-friendly": {
      label: "User-friendly / intuitive UX",
      interpretations: [
        {
          title: "Guided Step-by-Step Flows",
          explanation: "Wizard-style onboarding and checkout with inline hints and minimal choices per screen.",
          features: ["Progress indicators", "Inline validation", "Clear CTAs"],
          assumptions: ["First-time or non-technical users"],
          impact: "Low-to-medium UX effort",
          missing: "User technical proficiency",
          question: "Should key flows like checkout or onboarding be broken into guided steps?"
        },
        {
          title: "WCAG AA Accessibility & Mobile-First",
          explanation: "Keyboard navigation, screen-reader landmarks, high contrast, and thumb-friendly mobile targets.",
          features: ["ARIA semantics", "WCAG AA contrast", "Mobile-first breakpoints"],
          assumptions: ["Compliance or broad public audience"],
          impact: "Medium QA/accessibility effort",
          missing: "Legal compliance requirements (ADA/WCAG)",
          question: "Do you require formal WCAG AA accessibility compliance?"
        },
        {
          title: "Power-User Efficiency Shortcuts",
          explanation: "Dense dashboard views, quick filters, saved presets, and fewer clicks for repeat users.",
          features: ["Saved filters", "Bulk actions", "Compact data tables"],
          assumptions: ["Frequent daily users"],
          impact: "Medium-to-high UI complexity",
          missing: "Primary user persona frequency",
          question: "Are your primary users first-time visitors or repeat daily users needing fast workflows?"
        }
      ]
    },
    scalable: {
      label: "Scalable / future-proof architecture",
      interpretations: [
        {
          title: "Serverless Auto-Scaling Cloud",
          explanation: "Stateless APIs and managed database scaling automatically for traffic spikes.",
          features: ["Managed DB", "CDN edge caching", "Auto-scaling endpoints"],
          assumptions: ["Variable or seasonal traffic"],
          impact: "Low ops maintenance, usage-based cloud cost",
          missing: "Expected concurrent users & catalog size",
          question: "What peak traffic volume and catalog size do you expect in Year 1?"
        },
        {
          title: "Modular API-First Architecture",
          explanation: "Clean REST/JSON boundaries so future mobile apps or third-party integrations plug in easily.",
          features: ["Versioned APIs", "Decoupled frontend/backend"],
          assumptions: ["Planned future channels (e.g. mobile app)"],
          impact: "Medium upfront architecture effort",
          missing: "Planned future platforms",
          question: "Do you plan to connect mobile apps or external ERPs to this backend later?"
        },
        {
          title: "Multi-Region / Multi-Tenant Ready",
          explanation: "Tenant isolation, multi-currency, and localization readiness from day one.",
          features: ["i18n structure", "Multi-currency schema", "Role isolation"],
          assumptions: ["International or multi-vendor expansion"],
          impact: "High upfront architectural effort",
          missing: "Target countries, currencies, vendor model",
          question: "Does the platform need multi-currency or multi-vendor support at launch?"
        }
      ]
    }
  };

  const DEFAULT_SETTINGS = {
    offlineOnly: false,
    anonymizeExport: false,
    apiEndpoint: "/api/briefready"
  };

  let state = {
    projects: [],
    activeProjectId: null,
    settings: { ...DEFAULT_SETTINGS },
    pendingConfirmCallback: null,
    lastDiffResults: [],
    lastFollowUpText: "",
    activeView: "dashboard",
    backendAvailable: null
  };

  /* -------------------- Utilities -------------------- */
  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function formatTime(iso) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  function openConfirm(title, message, onOk) {
    const modal = document.getElementById("confirm-modal");
    document.getElementById("confirm-modal-title").textContent = title;
    document.getElementById("confirm-modal-message").textContent = message;
    state.pendingConfirmCallback = onOk;
    modal.classList.remove("hidden");
  }

  function closeConfirm() {
    document.getElementById("confirm-modal").classList.add("hidden");
    state.pendingConfirmCallback = null;
  }

  function downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function encodeBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeBase64Utf8(b64url) {
    const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  /* -------------------- Storage & Project Factory -------------------- */
  function safeGetStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSetStorage(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch {
      // Ignore storage quota / restricted mode errors
    }
  }

  function safeRemoveStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }

  function loadState() {
    try {
      const rawProjects = safeGetStorage(STORAGE_KEY);
      const parsed = rawProjects ? JSON.parse(rawProjects) : [];
      state.projects = Array.isArray(parsed) ? parsed : [];
    } catch {
      state.projects = [];
    }
    try {
      const rawSettings = safeGetStorage(SETTINGS_KEY);
      state.settings = rawSettings ? { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) } : { ...DEFAULT_SETTINGS };
    } catch {
      state.settings = { ...DEFAULT_SETTINGS };
    }
    const savedActive = safeGetStorage(ACTIVE_ID_KEY);
    if (savedActive && state.projects.some((p) => p.id === savedActive)) {
      state.activeProjectId = savedActive;
    } else if (state.projects.length > 0) {
      state.activeProjectId = state.projects[0].id;
    }
  }

  function saveState() {
    safeSetStorage(STORAGE_KEY, JSON.stringify(state.projects));
    if (state.activeProjectId) {
      safeSetStorage(ACTIVE_ID_KEY, state.activeProjectId);
    } else {
      safeRemoveStorage(ACTIVE_ID_KEY);
    }
    safeSetStorage(SETTINGS_KEY, JSON.stringify(state.settings));
  }

  function getActiveProject() {
    return state.projects.find((p) => p.id === state.activeProjectId) || null;
  }

  function createEmptyProject(overrides = {}) {
    return {
      id: uid("proj"),
      title: overrides.title || "Untitled Living Brief",
      clientName: overrides.clientName || "",
      category: overrides.category || "Web Application",
      originalRequest: overrides.originalRequest || "",
      createdAt: nowISO(),
      updatedAt: nowISO(),
      version: 1,
      analysis: {
        confirmed: [],
        unclear: [],
        missing: [],
        missingChecklist: [],
        quoteChecks: []
      },
      brief: {
        summary: "",
        scope: "",
        deliverables: "",
        constraints: "",
        forkNotes: [],
        acceptedAnswerNotes: []
      },
      decisionChecklist: [],
      forks: [],
      questions: [],
      shareToken: null,
      submissions: [],
      history: [],
      versions: []
    };
  }

  function addHistoryEvent(project, type, title, detail = "") {
    project.history.unshift({
      id: uid("evt"),
      timestamp: nowISO(),
      type,
      title,
      detail
    });
    project.updatedAt = nowISO();
  }

  function createVersionSnapshot(project, reason) {
    const nextVer = project.versions.length
      ? Math.max(...project.versions.map((v) => v.version)) + 1
      : 1;
    project.version = nextVer;
    project.versions.unshift({
      version: nextVer,
      timestamp: nowISO(),
      reason,
      snapshot: {
        brief: JSON.parse(JSON.stringify(project.brief)),
        confirmed: JSON.parse(JSON.stringify(project.analysis.confirmed)),
        unclear: JSON.parse(JSON.stringify(project.analysis.unclear)),
        missing: JSON.parse(JSON.stringify(project.analysis.missing))
      }
    });
  }

  function syncForksIntoBrief(project) {
    const baseScope = (project.brief.scope || "").split(FORK_BLOCK_MARKER)[0].trimEnd();
    const notes = project.forks
      .filter((f) => f.selectedOptionId)
      .map((f) => {
        const chosen = f.options.find((o) => o.id === f.selectedOptionId);
        if (!chosen) return null;
        return `- "${f.sourceTerm}" -> ${chosen.title} [${f.status}]: ${chosen.explanation}`;
      })
      .filter(Boolean);

    project.brief.forkNotes = notes;
    if (notes.length > 0) {
      project.brief.scope = `${baseScope}${FORK_BLOCK_MARKER} - Pending Client Confirmation]:\n${notes.join("\n")}`.trim();
    } else {
      project.brief.scope = baseScope;
    }
  }

  /* -------------------- Backend API Helper (Secure Server-Side Gemini) -------------------- */
  async function callApi(action, payload) {
    if (state.settings.offlineOnly) {
      throw new Error("Offline mode enabled");
    }
    const endpoint = state.settings.apiEndpoint || "/api/briefready";
    const resp = await fetch(`${endpoint}?action=${encodeURIComponent(action)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!resp.ok) {
      const txt = await resp.text().catch(() => "");
      throw new Error(`API ${resp.status}: ${txt || resp.statusText}`);
    }
    const data = await resp.json();
    state.backendAvailable = true;
    updateEngineBadge();
    return data;
  }

  function updateEngineBadge() {
    const badge = document.getElementById("ai-mode-badge");
    if (!badge) return;
    if (state.settings.offlineOnly) {
      badge.textContent = "Engine: Offline Rule-Based";
      badge.className = "status-badge badge-orange";
    } else if (state.backendAvailable === true) {
      badge.textContent = "Engine: Gemini API Connected";
      badge.className = "status-badge badge-green";
    } else {
      badge.textContent = "Engine: Hybrid (Rule Fallback Ready)";
      badge.className = "status-badge badge-teal";
    }
  }

  /* -------------------- Rule-Based Analysis & Quote Verification -------------------- */
  function verifyQuoteInSource(sourceText, quote) {
    if (!sourceText || !quote) return false;
    return sourceText.toLowerCase().includes(String(quote).trim().toLowerCase());
  }

  function ruleBasedAnalyse(rawText) {
    const clean = rawText.trim();
    const lower = clean.toLowerCase();
    const clauses = clean
      .split(/[\n.!?;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const confirmed = [];
    const unclear = [];
    const missing = [];

    const domainTerms = [
      "e-commerce", "ecommerce", "website", "web app", "mobile app", "mobile application",
      "dashboard", "portal", "booking", "checkout", "payment", "inventory", "admin",
      "login", "authentication", "blog", "cms", "analytics", "catalog", "store"
    ];

    clauses.forEach((clause) => {
      const cLower = clause.toLowerCase();
      const matchedConcrete = domainTerms.filter((t) => cLower.includes(t));
      const numberMatch = clause.match(/\b\d+\s+(pages?|screens?|users?|products?|payment methods?|days?|weeks?|months?)\b/i);
      if (matchedConcrete.length > 0 || numberMatch) {
        confirmed.push({
          text: clause,
          quote: clause,
          verified: verifyQuoteInSource(clean, clause)
        });
      }
    });

    if (confirmed.length === 0 && clauses.length > 0) {
      confirmed.push({
        text: clauses[0],
        quote: clauses[0],
        verified: verifyQuoteInSource(clean, clauses[0])
      });
    }

    const extraVagueMap = {
      asap: "quickly",
      fast: "quickly",
      intuitive: "user-friendly",
      "easy to use": "user-friendly",
      clean: "modern",
      sleek: "modern",
      robust: "scalable",
      flexible: "scalable",
      seamless: "user-friendly",
      affordable: "budget-unclear",
      cheap: "budget-unclear"
    };

    const detectedTerms = new Set();
    Object.keys(VAGUE_LIBRARY).forEach((term) => {
      if (lower.includes(term)) detectedTerms.add(term);
    });
    Object.entries(extraVagueMap).forEach(([alias, canonical]) => {
      if (lower.includes(alias)) detectedTerms.add(canonical);
    });

    detectedTerms.forEach((termKey) => {
      if (termKey === "budget-unclear") {
        unclear.push({
          term: "affordable / low-cost",
          canonicalKey: "quickly",
          quote: clauses.find((c) => /affordable|cheap/i.test(c)) || "affordable",
          reason: "Cost expectation is subjective without a numeric budget range."
        });
        return;
      }
      const matchingClause =
        clauses.find((c) => c.toLowerCase().includes(termKey)) ||
        clauses.find((c) =>
          Object.keys(extraVagueMap).some(
            (a) => extraVagueMap[a] === termKey && c.toLowerCase().includes(a)
          )
        ) ||
        termKey;
      unclear.push({
        term: termKey,
        canonicalKey: termKey,
        quote: matchingClause,
        reason: `"${termKey}" can mean multiple conflicting implementation scopes.`
      });
    });

    const checks = [
      { key: "budget", label: "Project budget / pricing range", test: /(\$|usd|inr|eur|budget|cost|price)/i },
      { key: "deadline", label: "Exact target launch date / deadline", test: /(\b20\d{2}\b|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\b\d+\s*(days?|weeks?|months?)\b|deadline)/i },
      { key: "pages", label: "Number of pages / core screens", test: /\b\d+\s*(pages?|screens?|views?)\b/i },
      { key: "payments", label: "Payment gateway & checkout rules", test: /(stripe|paypal|razorpay|payment gateway|credit card|upi|checkout)/i },
      { key: "auth", label: "User accounts & role permissions", test: /(login|sign up|authentication|role|admin|sso)/i },
      { key: "acceptance", label: "Acceptance criteria & success metrics", test: /(acceptance|kpi|metric|sla|success criteria)/i },
      { key: "hosting", label: "Hosting, domain & maintenance ownership", test: /(host|vercel|aws|cloud|domain|maintenance)/i }
    ];

    const missingChecklist = checks.map((item) => {
      const present = item.test.test(clean);
      if (!present) missing.push(item.label);
      return { id: item.key, label: item.label, resolved: present };
    });

    const summary = `Client requested: ${confirmed.map((c) => c.text).join("; ") || clean.slice(0, 120)}. ${unclear.length} ambiguous requirement(s) and ${missing.length} missing detail(s) require clarification before scope lock.`;

    return {
      source: "rule-based",
      confirmed,
      unclear,
      missing,
      missingChecklist,
      brief: {
        summary,
        scope: confirmed.map((c) => `- ${c.text}`).join("\n"),
        deliverables: confirmed.map((c) => `- ${c.text}`).join("\n"),
        constraints: missing.length
          ? `Pending clarification: ${missing.join(", ")}`
          : "All baseline constraints captured."
      }
    };
  }

  function buildForksFromUnclear(project) {
    const existingByTerm = new Map(project.forks.map((f) => [f.sourceTerm.toLowerCase(), f]));
    const newForks = [];

    project.analysis.unclear.forEach((u) => {
      const key = (u.canonicalKey || u.term || "").toLowerCase();
      if (existingByTerm.has(u.term.toLowerCase())) {
        newForks.push(existingByTerm.get(u.term.toLowerCase()));
        return;
      }
      const lib = VAGUE_LIBRARY[key];
      const templates = lib
        ? lib.interpretations
        : [
            {
              title: `Standard Scope for "${u.term}"`,
              explanation: `Implement "${u.term}" using standard industry defaults with minimal custom work.`,
              features: ["Default industry layout", "Standard validation"],
              assumptions: ["No custom edge-case workflows"],
              impact: "Low-to-medium effort",
              missing: "Specific acceptance benchmark",
              question: `What specific outcome do you expect from "${u.term}"?`
            },
            {
              title: `Enhanced / Custom "${u.term}"`,
              explanation: `Tailored implementation of "${u.term}" with bespoke UI and configurable rules.`,
              features: ["Custom UI components", "Configurable settings"],
              assumptions: ["Dedicated review cycles"],
              impact: "Medium-to-high effort",
              missing: "Design & workflow examples",
              question: `Do you have examples or reference benchmarks for "${u.term}"?`
            }
          ];

      newForks.push({
        id: uid("fork"),
        sourceTerm: u.term,
        originalClause: u.quote || u.term,
        status: "Unresolved",
        selectedOptionId: null,
        options: templates.map((t, idx) => ({
          id: uid("opt"),
          label: `Interpretation ${String.fromCharCode(65 + idx)}`,
          title: t.title,
          explanation: t.explanation,
          features: [...t.features],
          assumptions: [...t.assumptions],
          impact: t.impact,
          missing: t.missing,
          question: t.question,
          rejected: false,
          custom: false
        }))
      });
    });

    project.forks = newForks;
  }

  /* -------------------- Improvement 2: Question Generator -------------------- */
  function generateQuestionsForProject(project) {
    const existingTexts = new Set(project.questions.map((q) => q.text.toLowerCase()));
    const added = [];

    function pushQ(q) {
      if (existingTexts.has(q.text.toLowerCase())) return;
      existingTexts.add(q.text.toLowerCase());
      added.push({
        id: uid("q"),
        number: project.questions.length + added.length + 1,
        category: q.category,
        priority: q.priority,
        type: q.type,
        originalReq: q.originalReq || "General Project Scope",
        text: q.text,
        options: q.options || [],
        mandatory: Boolean(q.mandatory),
        status: "Awaiting Answer",
        answer: "",
        comments: ""
      });
    }

    project.forks.forEach((fork) => {
      const selected = fork.options.find((o) => o.id === fork.selectedOptionId);
      if (selected) {
        pushQ({
          category: "Interpretation Fork",
          priority: "High",
          type: "yes_no",
          originalReq: fork.originalClause,
          text: `We tentatively interpreted "${fork.sourceTerm}" as "${selected.title}" (${selected.explanation}). Do you confirm this interpretation?`,
          mandatory: true
        });
      } else {
        pushQ({
          category: "Interpretation Fork",
          priority: "High",
          type: "multiple_choice",
          originalReq: fork.originalClause,
          text: `Regarding "${fork.sourceTerm}", which interpretation best matches your expectation?`,
          options: fork.options.filter((o) => !o.rejected).map((o) => o.title),
          mandatory: true
        });
      }
    });

    project.analysis.missing.forEach((m) => {
      const lower = m.toLowerCase();
      if (lower.includes("budget")) {
        pushQ({
          category: "Budget & Timeline",
          priority: "High",
          type: "short_text",
          originalReq: "Missing Budget Constraint",
          text: "What is your target budget range for this project?",
          mandatory: true
        });
      } else if (lower.includes("deadline") || lower.includes("date")) {
        pushQ({
          category: "Budget & Timeline",
          priority: "High",
          type: "date",
          originalReq: "Missing Deadline",
          text: "What is your target launch date?",
          mandatory: true
        });
      } else if (lower.includes("pages")) {
        pushQ({
          category: "Deliverables",
          priority: "High",
          type: "number",
          originalReq: "Missing Page/Screen Count",
          text: "Approximately how many pages or core screens should be included in the initial release?",
          mandatory: true
        });
      } else if (lower.includes("payment")) {
        pushQ({
          category: "Missing Information",
          priority: "High",
          type: "multiple_choice",
          originalReq: "Missing Payment Specification",
          text: "Which payment gateway(s) need to be supported at launch?",
          options: ["Stripe", "Razorpay", "PayPal", "Cash on Delivery / Manual", "Multiple / Other"],
          mandatory: false
        });
      } else if (lower.includes("acceptance")) {
        pushQ({
          category: "Constraints & Acceptance",
          priority: "Medium",
          type: "long_text",
          originalReq: "Missing Acceptance Criteria",
          text: "What key acceptance criteria must pass before final sign-off?",
          mandatory: false
        });
      } else {
        pushQ({
          category: "Missing Information",
          priority: "Low",
          type: "long_text",
          originalReq: m,
          text: `Please provide details regarding: ${m}.`,
          mandatory: false
        });
      }
    });

    project.questions = [...project.questions, ...added];
    renumberQuestions(project);
    return added.length;
  }

  function renumberQuestions(project) {
    project.questions.forEach((q, idx) => {
      q.number = idx + 1;
    });
  }

  /* -------------------- Improvement 3: Rule-Based Follow-up Diff Engine -------------------- */
  function extractRequirementUnits(text) {
    return String(text || "")
      .split(/[\n.!?;]+|\band\b/i)
      .map((s) => s.trim())
      .filter((s) => s.length > 2);
  }

  function normalizeTopic(str) {
    return str
      .toLowerCase()
      .replace(/\b(the|a|an|should|have|be|with|to|for|add|include|update|website|app|please|need|want)\b/g, "")
      .replace(/\d+/g, "#")
      .replace(/\s+/g, " ")
      .trim();
  }

  function compareFollowUpRuleBased(project, followUpText) {
    const baselineText = [
      project.originalRequest,
      project.brief.scope,
      project.brief.deliverables,
      project.brief.constraints
    ]
      .filter(Boolean)
      .join(". ");

    const oldUnits = extractRequirementUnits(baselineText);
    const newUnits = extractRequirementUnits(followUpText);
    const results = [];
    const matchedOldIndices = new Set();

    const contradictionPairs = [
      [/web\s*only|no mobile/i, /mobile\s*app|ios|android/i, "Platform scope changed from web-only to mobile application."],
      [/no login|guest only|without accounts/i, /user accounts|authentication|login|sso/i, "Authentication requirement conflicts with earlier no-login statement."],
      [/single payment|stripe only/i, /additional payment|paypal|razorpay|multi-payment/i, "Payment integration count contradicts earlier single-gateway assumption."],
      [/minimalist|simple/i, /heavy animation|3d|complex/i, "Visual complexity conflicts with earlier minimalist expectation."]
    ];

    newUnits.forEach((newUnit) => {
      const newLower = newUnit.toLowerCase();
      const newNumMatch = newUnit.match(/(\d+)\s*(pages?|screens?|payment methods?|weeks?|days?|users?)/i);

      let numMatchOldIdx = -1;
      if (newNumMatch) {
        const unitNoun = newNumMatch[2].toLowerCase().replace(/s$/, "");
        numMatchOldIdx = oldUnits.findIndex(
          (o, i) => !matchedOldIndices.has(i) && new RegExp(`\\d+\\s*${unitNoun}s?`, "i").test(o)
        );
      }

      if (numMatchOldIdx !== -1) {
        matchedOldIndices.add(numMatchOldIdx);
        const oldUnit = oldUnits[numMatchOldIdx];
        const oldNumMatch = oldUnit.match(/(\d+)\s*(pages?|screens?|payment methods?|weeks?|days?|users?)/i);
        const oldVal = oldNumMatch ? Number(oldNumMatch[1]) : null;
        const newVal = Number(newNumMatch[1]);
        const delta = oldVal !== null ? newVal - oldVal : null;

        if (oldVal === newVal) {
          results.push({
            id: uid("diff"),
            changeType: "UNCHANGED",
            previousRequirement: oldUnit,
            updatedRequirement: newUnit,
            oldValue: oldNumMatch[0],
            newValue: newNumMatch[0],
            deltaLabel: "0",
            originalSource: oldUnit,
            updatedSource: newUnit,
            timestamp: nowISO(),
            impact: "No scope change.",
            question: "None needed.",
            decision: "pending"
          });
        } else {
          const sign = delta > 0 ? `+${delta}` : `${delta}`;
          results.push({
            id: uid("diff"),
            changeType: "MODIFIED",
            previousRequirement: oldUnit,
            updatedRequirement: newUnit,
            oldValue: oldNumMatch ? oldNumMatch[0] : oldUnit,
            newValue: newNumMatch[0],
            deltaLabel: `${sign} ${newNumMatch[2]}`,
            originalSource: oldUnit,
            updatedSource: newUnit,
            timestamp: nowISO(),
            impact:
              delta > 0
                ? `Scope increase (${sign} ${newNumMatch[2]}); timeline & cost estimate may increase.`
                : `Scope reduction (${sign} ${newNumMatch[2]}).`,
            question: `Confirm updating from ${oldNumMatch ? oldNumMatch[0] : oldUnit} to ${newNumMatch[0]} and approve revised estimate?`,
            decision: "pending"
          });
        }
        return;
      }

      const conflict = contradictionPairs.find(
        ([pOld, pNew]) =>
          (pOld.test(baselineText) && pNew.test(newUnit)) ||
          (pNew.test(baselineText) && pOld.test(newUnit))
      );

      if (conflict) {
        results.push({
          id: uid("diff"),
          changeType: "CONFLICTING",
          previousRequirement: "Earlier project statement",
          updatedRequirement: newUnit,
          oldValue: "Conflicting earlier requirement",
          newValue: newUnit,
          deltaLabel: "Contradiction",
          originalSource: baselineText.slice(0, 140),
          updatedSource: newUnit,
          timestamp: nowISO(),
          impact: `${conflict[2]} Needs explicit confirmation before overwriting brief.`,
          question: `Your new request ("${newUnit}") conflicts with earlier expectations. Which requirement should take precedence?`,
          decision: "pending"
        });
        return;
      }

      const newTopic = normalizeTopic(newUnit);
      const exactIdx = oldUnits.findIndex(
        (o, i) => !matchedOldIndices.has(i) && (normalizeTopic(o) === newTopic || o.toLowerCase() === newLower)
      );
      if (exactIdx !== -1) {
        matchedOldIndices.add(exactIdx);
        results.push({
          id: uid("diff"),
          changeType: "UNCHANGED",
          previousRequirement: oldUnits[exactIdx],
          updatedRequirement: newUnit,
          oldValue: oldUnits[exactIdx],
          newValue: newUnit,
          deltaLabel: "Unchanged",
          originalSource: oldUnits[exactIdx],
          updatedSource: newUnit,
          timestamp: nowISO(),
          impact: "Consistent with existing brief.",
          question: "No clarification needed.",
          decision: "pending"
        });
        return;
      }

      if (/^(?:remove|drop|exclude|cancel|no longer need)\s+/i.test(newUnit)) {
        return;
      }

      results.push({
        id: uid("diff"),
        changeType: "ADDED",
        previousRequirement: "Not in original brief",
        updatedRequirement: newUnit,
        oldValue: "None",
        newValue: newUnit,
        deltaLabel: "New Requirement",
        originalSource: "—",
        updatedSource: newUnit,
        timestamp: nowISO(),
        impact: "Potential scope expansion; requires effort & timeline reassessment.",
        question: `Should "${newUnit}" be included in Phase 1 or scheduled for Phase 2?`,
        decision: "pending"
      });
    });

    const removalMatches = followUpText.match(/(?:remove|drop|exclude|cancel|no longer need)\s+([^.!?\n]+)/gi) || [];
    removalMatches.forEach((rm) => {
      const target = rm.replace(/^(?:remove|drop|exclude|cancel|no longer need)\s+/i, "").trim();
      const matchedOld = oldUnits.find((o) => o.toLowerCase().includes(target.toLowerCase())) || target;
      results.push({
        id: uid("diff"),
        changeType: "REMOVED",
        previousRequirement: matchedOld,
        updatedRequirement: "Requested removal",
        oldValue: matchedOld,
        newValue: "Removed",
        deltaLabel: "Removed",
        originalSource: matchedOld,
        updatedSource: rm,
        timestamp: nowISO(),
        impact: "Scope reduction; verify dependent deliverables.",
        question: `Confirm permanent removal of "${matchedOld}" from project deliverables?`,
        decision: "pending"
      });
    });

    return results;
  }

  /* -------------------- Demo Project -------------------- */
  function loadDemoProject() {
    const demo = createEmptyProject({
      title: "Nova Retail E-Commerce Platform",
      clientName: "Nova Retail Ltd.",
      category: "E-Commerce",
      originalRequest:
        "Build a modern e-commerce website quickly. The website should have 5 pages with product catalog and Stripe checkout."
    });

    const res = ruleBasedAnalyse(demo.originalRequest);
    demo.analysis = {
      confirmed: res.confirmed,
      unclear: res.unclear,
      missing: res.missing,
      missingChecklist: res.missingChecklist,
      quoteChecks: res.confirmed
    };
    demo.brief = {
      ...demo.brief,
      ...res.brief
    };
    buildForksFromUnclear(demo);
    generateQuestionsForProject(demo);
    addHistoryEvent(demo, "CREATED", "Original Project Request Received", demo.originalRequest);
    addHistoryEvent(
      demo,
      "ANALYSED",
      "Initial Brief Analysis Completed",
      `${res.confirmed.length} confirmed, ${res.unclear.length} unclear, ${res.missing.length} missing.`
    );
    createVersionSnapshot(demo, "Initial baseline brief");

    state.projects.unshift(demo);
    state.activeProjectId = demo.id;
    state.lastDiffResults = [];
    saveState();
    renderAll();
    switchView("new-brief");
    showToast("Demo E-Commerce project loaded with Forks & Answer Sheet ready!");
  }

  /* -------------------- Rendering -------------------- */
  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll(".view-section").forEach((el) => el.classList.remove("active"));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    const titles = {
      dashboard: ["Dashboard", "Overview of active briefs, ambiguities, and pending confirmations"],
      "new-brief": ["Create / Edit Brief", "Original client wording, quote verification, and living brief"],
      projects: ["Saved Projects", "Revisit, search, import, or manage saved living briefs"],
      forks: ["Interpretation Forks", "Compare interpretations for vague requirements (never auto-confirmed)"],
      "answer-sheet": ["Client Answer Sheet", "Generate prioritised questions, shareable client links, and review answers"],
      followup: ["Follow-up Changes", "Detect Added, Removed, Modified, Unchanged, and Conflicting scope changes"],
      history: ["Change History", "Complete audit trail and version restoration"],
      settings: ["Settings", "Privacy, offline rule-based toggle, and backup management"]
    };
    const [t, sub] = titles[viewName] || ["BriefReady", ""];
    document.getElementById("page-title").textContent = t;
    document.getElementById("page-subtitle").textContent = sub;

    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-overlay").classList.add("hidden");
  }

  function renderAll() {
    const project = getActiveProject();
    document.getElementById("active-project-badge").textContent = project
      ? `${project.title} (v${project.version})`
      : "None Selected";
    updateEngineBadge();
    renderDashboard();
    renderBriefEditor();
    renderProjectsList();
    renderForks();
    renderAnswerSheet();
    renderFollowUpDiffs();
    renderHistoryAndVersions();
    renderSettings();
  }

  function renderDashboard() {
    const projects = state.projects;
    const active = getActiveProject();

    const totalConfirmed = projects.reduce((acc, p) => acc + (p.analysis?.confirmed?.length || 0), 0);
    const openForks = projects.reduce(
      (acc, p) => acc + (p.forks?.filter((f) => f.status !== "Client Confirmed").length || 0),
      0
    );
    const pendingAnswers = projects.reduce(
      (acc, p) => acc + (p.questions?.filter((q) => q.status === "Awaiting Answer").length || 0),
      0
    );
    const pendingDiffs = state.lastDiffResults.filter(
      (d) => d.decision === "pending" && d.changeType !== "UNCHANGED"
    ).length;

    document.getElementById("stat-total-projects").textContent = projects.length;
    document.getElementById("stat-confirmed-reqs").textContent = totalConfirmed;
    document.getElementById("stat-open-forks").textContent = openForks;
    document.getElementById("stat-pending-answers").textContent = pendingAnswers;
    document.getElementById("stat-pending-diffs").textContent = pendingDiffs;

    const summaryEl = document.getElementById("dashboard-active-summary");
    if (!active) {
      summaryEl.className = "empty-state";
      summaryEl.innerHTML =
        "No project loaded yet. Create a new brief or load the E-Commerce demonstration project.";
    } else {
      summaryEl.className = "";
      summaryEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:0.55rem;">
          <div><strong>${escapeHtml(active.title)}</strong> <span class="badge badge-teal">v${active.version}</span></div>
          <div class="muted-text">Client: ${escapeHtml(active.clientName || "Not specified")} &bull; Domain: ${escapeHtml(active.category)}</div>
          <p style="margin:0.25rem 0;">${escapeHtml(active.brief.summary || "Not analysed yet.")}</p>
          <div class="btn-group">
            <span class="badge badge-green">${active.analysis.confirmed.length} Confirmed</span>
            <span class="badge badge-orange">${active.forks.length} Forks</span>
            <span class="badge badge-neutral">${active.questions.length} Questions</span>
            <span class="badge badge-purple">${active.submissions.length} Submissions</span>
          </div>
        </div>
      `;
    }

    const actList = document.getElementById("dashboard-activity-list");
    const events = active ? active.history.slice(0, 6) : [];
    if (events.length === 0) {
      actList.innerHTML = `<li class="muted-text">No lifecycle events recorded yet.</li>`;
    } else {
      actList.innerHTML = events
        .map(
          (e) =>
            `<li class="timeline-item"><strong>${escapeHtml(e.title)}</strong><div class="muted-text">${escapeHtml(e.detail)}</div><small class="muted-text">${formatTime(e.timestamp)}</small></li>`
        )
        .join("");
    }
  }

  function renderHighlightedSource(rawText, analysis) {
    if (!rawText) return "Run analysis to inspect verified quotes and detected ambiguities in context.";
    let html = escapeHtml(rawText);

    const vagueTerms = (analysis?.unclear || []).map((u) => u.term).filter(Boolean);
    vagueTerms.forEach((term) => {
      const safe = escapeHtml(term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(
        new RegExp(`(${safe})`, "gi"),
        `<span class="hl-vague" title="Ambiguous term">$1</span>`
      );
    });

    const confirmedQuotes = (analysis?.confirmed || []).map((c) => c.quote).filter(Boolean);
    confirmedQuotes.forEach((q) => {
      if (q.length < 4) return;
      const safe = escapeHtml(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(
        new RegExp(`(${safe})`, "i"),
        `<span class="hl-confirmed" title="Code-verified quote">$1</span>`
      );
    });

    return html;
  }

  function renderBriefEditor() {
    const p = getActiveProject();
    if (!p) {
      document.getElementById("brief-project-title").value = "";
      document.getElementById("brief-client-name").value = "";
      document.getElementById("brief-raw-input").value = "";
      document.getElementById("editable-brief-summary").value = "";
      document.getElementById("editable-brief-scope").value = "";
      document.getElementById("editable-brief-deliverables").value = "";
      document.getElementById("editable-brief-constraints").value = "";
      document.getElementById("highlighted-source-box").textContent =
        "Run analysis to inspect verified quotes and detected ambiguities in context.";
      document.getElementById("quote-verification-summary").textContent = "Not Analysed";
      document.getElementById("quote-verification-summary").className = "badge badge-neutral";
      document.getElementById("confirmed-list").innerHTML = `<li class="muted-text">None yet.</li>`;
      document.getElementById("unclear-list").innerHTML = `<li class="muted-text">None yet.</li>`;
      document.getElementById("missing-list").innerHTML = `<li class="muted-text">None yet.</li>`;
      document.getElementById("missing-checklist").innerHTML =
        `<div class="muted-text">Analyse a request to generate checklist items.</div>`;
      document.getElementById("decision-checklist").innerHTML =
        `<div class="muted-text">Checklist updates automatically across Forks, Answers, and Follow-ups.</div>`;
      return;
    }

    document.getElementById("brief-project-title").value = p.title;
    document.getElementById("brief-client-name").value = p.clientName;
    document.getElementById("brief-project-category").value = p.category;
    document.getElementById("brief-raw-input").value = p.originalRequest;

    document.getElementById("highlighted-source-box").innerHTML = renderHighlightedSource(
      p.originalRequest,
      p.analysis
    );
    const verifiedCount = p.analysis.confirmed.filter((c) => c.verified).length;
    const totalConf = p.analysis.confirmed.length;
    const qBadge = document.getElementById("quote-verification-summary");
    qBadge.textContent = totalConf ? `${verifiedCount}/${totalConf} Quotes Verified` : "Not Analysed";
    qBadge.className = `badge ${totalConf && verifiedCount === totalConf ? "badge-green" : "badge-neutral"}`;

    document.getElementById("confirmed-list").innerHTML = p.analysis.confirmed.length
      ? p.analysis.confirmed
          .map(
            (c) =>
              `<li>${escapeHtml(c.text)} <span class="badge ${c.verified ? "badge-green" : "badge-orange"}">${c.verified ? "Verified Quote" : "Unverified"}</span></li>`
          )
          .join("")
      : `<li class="muted-text">None yet.</li>`;

    document.getElementById("unclear-list").innerHTML = p.analysis.unclear.length
      ? p.analysis.unclear
          .map((u) => `<li><strong>${escapeHtml(u.term)}</strong>: ${escapeHtml(u.reason)}</li>`)
          .join("")
      : `<li class="muted-text">None detected.</li>`;

    document.getElementById("missing-list").innerHTML = p.analysis.missing.length
      ? p.analysis.missing.map((m) => `<li>${escapeHtml(m)}</li>`).join("")
      : `<li class="muted-text">No missing items detected.</li>`;

    document.getElementById("editable-brief-summary").value = p.brief.summary || "";
    document.getElementById("editable-brief-scope").value = p.brief.scope || "";
    document.getElementById("editable-brief-deliverables").value = p.brief.deliverables || "";
    document.getElementById("editable-brief-constraints").value = p.brief.constraints || "";

    const mcEl = document.getElementById("missing-checklist");
    mcEl.innerHTML = p.analysis.missingChecklist?.length
      ? p.analysis.missingChecklist
          .map(
            (item) => `
          <label class="checklist-item">
            <span>${escapeHtml(item.label)}</span>
            <input type="checkbox" data-missing-check="${escapeHtml(item.id)}" ${item.resolved ? "checked" : ""} />
          </label>
        `
          )
          .join("")
      : `<div class="muted-text">Analyse a request to generate checklist items.</div>`;

    const dcEl = document.getElementById("decision-checklist");
    const decisions = [
      { label: "Initial client request analysed & quotes verified", done: p.analysis.confirmed.length > 0 },
      {
        label: "Interpretation forks reviewed for vague requirements",
        done: p.forks.length === 0 || p.forks.every((f) => f.selectedOptionId)
      },
      {
        label: "All selected interpretations confirmed by client",
        done: p.forks.length === 0 || p.forks.every((f) => f.status === "Client Confirmed")
      },
      {
        label: "Client Answer Sheet submitted & accepted by owner",
        done: p.submissions.some((s) => s.status === "Accepted")
      }
    ];
    dcEl.innerHTML = decisions
      .map(
        (d) => `
      <div class="checklist-item">
        <span>${escapeHtml(d.label)}</span>
        <span class="badge ${d.done ? "badge-green" : "badge-orange"}">${d.done ? "Done" : "Pending"}</span>
      </div>
    `
      )
      .join("");
  }

  function renderProjectsList() {
    const container = document.getElementById("projects-list");
    const query = (document.getElementById("projects-search").value || "").toLowerCase();
    const filtered = state.projects.filter(
      (p) => p.title.toLowerCase().includes(query) || p.clientName.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">No saved projects match your filter.</div>`;
      return;
    }

    container.innerHTML = filtered
      .map(
        (p) => `
      <div class="project-card">
        <div style="display:flex;justify-content:space-between;align-items:start;gap:0.5rem;">
          <strong>${escapeHtml(p.title)}</strong>
          <span class="badge ${p.id === state.activeProjectId ? "badge-teal" : "badge-neutral"}">v${p.version}</span>
        </div>
        <div class="muted-text" style="margin:0.35rem 0;">${escapeHtml(p.clientName || "No client name")} &bull; ${escapeHtml(p.category)}</div>
        <div class="muted-text" style="font-size:0.78rem;margin-bottom:0.75rem;">Updated: ${formatTime(p.updatedAt)}</div>
        <div class="btn-group">
          <button class="btn btn-primary btn-sm" data-open-proj="${p.id}" type="button">Open</button>
          <button class="btn btn-secondary btn-sm" data-export-proj="${p.id}" type="button">JSON</button>
          <button class="btn btn-danger btn-sm" data-del-proj="${p.id}" type="button">Delete</button>
        </div>
      </div>
    `
      )
      .join("");
  }

  /* -------------------- Render Improvement 1: Interpretation Forks -------------------- */
  function renderForks() {
    const p = getActiveProject();
    const container = document.getElementById("forks-container");
    const emptyEl = document.getElementById("forks-empty-state");
    const headerEl = document.getElementById("forks-project-header");

    if (!p || p.forks.length === 0) {
      headerEl.textContent =
        'Compare alternative meanings for vague terms. Selected interpretations remain "Pending Client Confirmation" until explicitly approved by the client.';
      emptyEl.classList.remove("hidden");
      container.innerHTML = "";
      return;
    }

    const pendingCount = p.forks.filter((f) => f.status === "Pending Client Confirmation").length;
    const confirmedCount = p.forks.filter((f) => f.status === "Client Confirmed").length;
    headerEl.textContent = `${p.title}: ${p.forks.length} vague term(s) • ${pendingCount} Pending Client Confirmation • ${confirmedCount} Client Confirmed.`;
    emptyEl.classList.add("hidden");

    container.innerHTML = p.forks
      .map((fork) => {
        const statusBadgeClass =
          fork.status === "Client Confirmed"
            ? "badge-green"
            : fork.status === "Pending Client Confirmation"
              ? "badge-orange"
              : "badge-neutral";

        return `
        <div class="fork-group">
          <div class="fork-group-header">
            <div>
              <strong>Vague Term: "${escapeHtml(fork.sourceTerm)}"</strong>
              <div class="muted-text">Original client wording: "${escapeHtml(fork.originalClause)}"</div>
            </div>
            <span class="badge ${statusBadgeClass}">${escapeHtml(fork.status)}</span>
          </div>
          <div class="fork-cards-grid">
            ${fork.options
              .map((opt) => {
                const isSelected = fork.selectedOptionId === opt.id;
                return `
                <div class="fork-card ${isSelected ? "selected" : ""} ${opt.rejected ? "rejected" : ""}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;">
                    <span class="badge badge-teal">${escapeHtml(opt.label)}${opt.custom ? " (Custom)" : ""}</span>
                    ${
                      isSelected
                        ? `<span class="badge ${fork.status === "Client Confirmed" ? "badge-green" : "badge-orange"}">${fork.status === "Client Confirmed" ? "Client Confirmed" : "Selected (Pending Client Confirmation)"}</span>`
                        : ""
                    }
                    ${opt.rejected ? `<span class="badge badge-red">Rejected</span>` : ""}
                  </div>
                  <h3 style="margin:0.2rem 0 0;font-size:0.98rem;">${escapeHtml(opt.title)}</h3>
                  <p class="muted-text" style="margin:0;">${escapeHtml(opt.explanation)}</p>
                  <div class="fork-meta"><strong>Features Included:</strong> ${escapeHtml(opt.features.join(", "))}</div>
                  <div class="fork-meta"><strong>Assumptions:</strong> ${escapeHtml(opt.assumptions.join(", "))}</div>
                  <div class="fork-meta"><strong>Scope Impact:</strong> ${escapeHtml(opt.impact)}</div>
                  <div class="fork-meta"><strong>Missing Info:</strong> ${escapeHtml(opt.missing)}</div>
                  <div class="fork-meta"><strong>Clarification Question:</strong> ${escapeHtml(opt.question)}</div>
                  <div class="btn-group" style="margin-top:auto;padding-top:0.5rem;">
                    <button class="btn btn-primary btn-sm" data-select-fork="${fork.id}" data-opt="${opt.id}" type="button">
                      ${isSelected ? "Saved Selection" : "Select & Save"}
                    </button>
                    <button class="btn btn-secondary btn-sm" data-edit-fork="${fork.id}" data-opt="${opt.id}" type="button">Edit</button>
                    <button class="btn btn-danger btn-sm" data-reject-fork="${fork.id}" data-opt="${opt.id}" type="button">
                      ${opt.rejected ? "Unreject" : "Reject"}
                    </button>
                  </div>
                </div>
              `;
              })
              .join("")}
          </div>
        </div>
      `;
      })
      .join("");
  }

  /* -------------------- Render Improvement 2: Client Answer Sheet -------------------- */
  function renderAnswerSheet() {
    const p = getActiveProject();
    const listEl = document.getElementById("questions-editor-list");
    const subPanel = document.getElementById("client-submissions-panel");
    const statusSummaryEl = document.getElementById("sheet-status-summary");
    const filter = document.getElementById("sheet-priority-filter").value;

    if (!p) {
      statusSummaryEl.textContent = "Select or create a project first.";
      listEl.innerHTML = `<div class="empty-state">Select or create a project first.</div>`;
      subPanel.innerHTML = `<div class="empty-state">No active project.</div>`;
      return;
    }

    const awaiting = p.questions.filter((q) => q.status === "Awaiting Answer").length;
    const answered = p.questions.filter((q) => q.status === "Answered" || q.status === "Reviewed").length;
    const confirmed = p.questions.filter((q) => q.status === "Confirmed").length;
    statusSummaryEl.textContent = `${p.questions.length} Question(s) • ${awaiting} Awaiting Answer • ${answered} Answered • ${confirmed} Confirmed`;

    const filtered = p.questions.filter((q) => filter === "ALL" || q.priority === filter);
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No questions match this filter. Click "Auto-Generate Questions" or "+ Add Question".</div>`;
    } else {
      listEl.innerHTML = filtered
        .map((q) => {
          const prioClass =
            q.priority === "High" ? "badge-red" : q.priority === "Medium" ? "badge-orange" : "badge-neutral";
          const statusClass =
            q.status === "Confirmed"
              ? "badge-green"
              : q.status === "Answered" || q.status === "Reviewed"
                ? "badge-teal"
                : "badge-neutral";
          return `
          <div class="question-card">
            <div class="question-top">
              <div class="btn-group">
                <strong>Q${q.number}.</strong>
                <span class="badge ${prioClass}">${escapeHtml(q.priority)} Priority</span>
                <span class="badge badge-teal">${escapeHtml(q.category)}</span>
                <span class="badge badge-neutral">${escapeHtml(q.type.replace("_", " "))}</span>
                ${q.mandatory ? `<span class="badge badge-red">Mandatory</span>` : ""}
              </div>
              <span class="badge ${statusClass}">${escapeHtml(q.status)}</span>
            </div>
            <div class="muted-text" style="font-size:0.82rem;margin-bottom:0.35rem;">Original Requirement: "${escapeHtml(q.originalReq)}"</div>
            <div style="font-weight:500;margin-bottom:0.6rem;">${escapeHtml(q.text)}</div>
            ${
              q.answer
                ? `<div class="diff-box" style="margin-bottom:0.6rem;"><strong>Current / Draft Answer:</strong> ${escapeHtml(q.answer)}${q.comments ? `<br/><span class="muted-text">Comments: ${escapeHtml(q.comments)}</span>` : ""}</div>`
                : ""
            }
            <div class="btn-group">
              <button class="btn btn-secondary btn-sm" data-move-q="${q.id}" data-dir="-1" type="button">Move Up</button>
              <button class="btn btn-secondary btn-sm" data-move-q="${q.id}" data-dir="1" type="button">Move Down</button>
              <button class="btn btn-secondary btn-sm" data-edit-q="${q.id}" type="button">Edit</button>
              <button class="btn btn-secondary btn-sm" data-toggle-mandatory="${q.id}" type="button">${q.mandatory ? "Make Optional" : "Make Mandatory"}</button>
              <button class="btn btn-danger btn-sm" data-del-q="${q.id}" type="button">Delete</button>
            </div>
          </div>
        `;
        })
        .join("");
    }

    if (p.submissions.length === 0) {
      subPanel.className = "empty-state";
      subPanel.innerHTML =
        "No client submissions recorded yet. Generate a shareable link and submit answers via the Client Portal.";
    } else {
      subPanel.className = "questions-list";
      subPanel.innerHTML = p.submissions
        .map(
          (sub) => `
        <div class="question-card">
          <div class="question-top">
            <div>
              <strong>Submission ${escapeHtml(sub.id)}</strong>
              <span class="muted-text"> &bull; ${formatTime(sub.submittedAt)}</span>
            </div>
            <span class="badge ${sub.status === "Accepted" ? "badge-green" : sub.status === "Rejected" ? "badge-red" : "badge-orange"}">${escapeHtml(sub.status)}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.4rem;margin:0.6rem 0;">
            ${sub.answers
              .map(
                (a) => `
              <div class="diff-box">
                <strong>${escapeHtml(a.questionText)}</strong><br/>
                Answer: ${escapeHtml(a.answer || "—")}
                ${a.comments ? `<div class="muted-text">Comment: ${escapeHtml(a.comments)}</div>` : ""}
              </div>
            `
              )
              .join("")}
          </div>
          ${
            sub.status === "Pending Owner Review"
              ? `
            <div class="btn-group">
              <button class="btn btn-primary btn-sm" data-accept-sub="${sub.id}" type="button">Accept Answers &amp; Update Brief</button>
              <button class="btn btn-danger btn-sm" data-reject-sub="${sub.id}" type="button">Request Revision</button>
            </div>
          `
              : ""
          }
        </div>
      `
        )
        .join("");
    }
  }

  /* -------------------- Render Improvement 3: Follow-up Diff -------------------- */
  function renderFollowUpDiffs() {
    const listEl = document.getElementById("followup-diff-list");
    const actionsBar = document.getElementById("followup-actions-bar");
    const diffs = state.lastDiffResults;

    if (!diffs || diffs.length === 0) {
      actionsBar.classList.add("hidden");
      listEl.innerHTML = `<div class="empty-state">Submit a follow-up client message above to inspect Added, Removed, Modified, Unchanged, and Conflicting requirements.</div>`;
      return;
    }

    const hasPendingActionable = diffs.some((d) => d.decision === "pending" && d.changeType !== "UNCHANGED");
    actionsBar.classList.toggle("hidden", !hasPendingActionable);

    listEl.innerHTML = diffs
      .map((d) => {
        const badgeClass =
          d.changeType === "ADDED"
            ? "diff-added"
            : d.changeType === "REMOVED"
              ? "diff-removed"
              : d.changeType === "MODIFIED"
                ? "diff-modified"
                : d.changeType === "CONFLICTING"
                  ? "diff-conflicting"
                  : "diff-unchanged";

        return `
        <div class="diff-card type-${escapeHtml(d.changeType)}">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.5rem;align-items:center;">
            <div class="btn-group">
              <span class="diff-badge ${badgeClass}">${escapeHtml(d.changeType)}</span>
              ${d.deltaLabel ? `<span class="badge badge-neutral">CHANGE: ${escapeHtml(d.deltaLabel)}</span>` : ""}
            </div>
            <span class="badge ${d.decision === "approved" ? "badge-green" : d.decision === "rejected" ? "badge-red" : "badge-neutral"}">
              ${escapeHtml(d.decision.toUpperCase())}
            </span>
          </div>
          <div class="diff-compare-grid">
            <div class="diff-box"><strong>OLD VALUE / PREVIOUS:</strong><br/>${escapeHtml(d.oldValue || d.previousRequirement)}</div>
            <div class="diff-box"><strong>NEW VALUE / UPDATED:</strong><br/>${escapeHtml(d.newValue || d.updatedRequirement)}</div>
          </div>
          <div class="fork-meta"><strong>Original Source Text:</strong> ${escapeHtml(d.originalSource)}</div>
          <div class="fork-meta"><strong>Updated Source Text:</strong> ${escapeHtml(d.updatedSource)}</div>
          <div class="fork-meta"><strong>Potential Project Impact:</strong> ${escapeHtml(d.impact)}</div>
          <div class="fork-meta"><strong>Suggested Clarification Question:</strong> ${escapeHtml(d.question)}</div>
          <div class="fork-meta"><strong>Detected At:</strong> ${formatTime(d.timestamp)}</div>
          ${
            d.decision === "pending" && d.changeType !== "UNCHANGED"
              ? `
            <div class="btn-group" style="margin-top:0.65rem;">
              <button class="btn btn-primary btn-sm" data-diff-decision="${d.id}" data-act="approved" type="button">Approve Change</button>
              <button class="btn btn-danger btn-sm" data-diff-decision="${d.id}" data-act="rejected" type="button">Reject Change</button>
            </div>
          `
              : ""
          }
        </div>
      `;
      })
      .join("");
  }

  function renderHistoryAndVersions() {
    const p = getActiveProject();
    const timelineEl = document.getElementById("history-timeline");
    const versionsEl = document.getElementById("versions-list");

    if (!p) {
      timelineEl.innerHTML = `<div class="empty-state">No active project.</div>`;
      versionsEl.innerHTML = `<div class="empty-state">No versions saved.</div>`;
      return;
    }

    timelineEl.innerHTML = p.history.length
      ? p.history
          .map(
            (h) => `
          <div class="timeline-item">
            <div style="display:flex;justify-content:space-between;gap:0.5rem;">
              <span class="badge badge-teal">${escapeHtml(h.type)}</span>
              <small class="muted-text">${formatTime(h.timestamp)}</small>
            </div>
            <strong style="display:block;margin-top:0.3rem;">${escapeHtml(h.title)}</strong>
            <div class="muted-text">${escapeHtml(h.detail)}</div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">No history events recorded yet.</div>`;

    versionsEl.innerHTML = p.versions.length
      ? p.versions
          .map(
            (v) => `
          <div class="version-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
              <strong>Version v${v.version}</strong>
              <small class="muted-text">${formatTime(v.timestamp)}</small>
            </div>
            <p class="muted-text" style="margin:0.35rem 0 0.65rem;">${escapeHtml(v.reason)}</p>
            <div class="btn-group">
              <button class="btn btn-secondary btn-sm" data-preview-ver="${v.version}" type="button">Preview</button>
              <button class="btn btn-primary btn-sm" data-restore-ver="${v.version}" type="button">Restore v${v.version}</button>
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">No version snapshots available yet.</div>`;
  }

  function renderSettings() {
    document.getElementById("setting-offline-only").checked = Boolean(state.settings.offlineOnly);
    document.getElementById("setting-anonymize-export").checked = Boolean(state.settings.anonymizeExport);
    document.getElementById("setting-api-endpoint").value = state.settings.apiEndpoint || "/api/briefready";
  }

  /* -------------------- Owner Actions & Event Wiring -------------------- */
  async function handleAnalyseBrief() {
    const raw = document.getElementById("brief-raw-input").value.trim();
    if (!raw) {
      showToast("Please paste a client request before running analysis.");
      return;
    }

    const title = document.getElementById("brief-project-title").value.trim() || "Untitled Living Brief";
    const clientName = document.getElementById("brief-client-name").value.trim();
    const category = document.getElementById("brief-project-category").value;

    let project = getActiveProject();
    if (!project) {
      project = createEmptyProject({ title, clientName, category, originalRequest: raw });
      state.projects.unshift(project);
      state.activeProjectId = project.id;
    } else {
      project.title = title;
      project.clientName = clientName;
      project.category = category;
      project.originalRequest = raw;
    }

    const loader = document.getElementById("analyse-loading");
    loader.classList.remove("hidden");

    try {
      let analysisResult = null;
      try {
        analysisResult = await callApi("analyse", { rawText: raw, category });
      } catch {
        analysisResult = ruleBasedAnalyse(raw);
      }

      const verifiedConfirmed = (analysisResult.confirmed || []).map((item) => {
        const text = typeof item === "string" ? item : item.text;
        const quote = typeof item === "string" ? item : item.quote || item.text;
        return {
          text,
          quote,
          verified: verifyQuoteInSource(raw, quote)
        };
      });

      project.analysis = {
        confirmed: verifiedConfirmed,
        unclear: analysisResult.unclear || [],
        missing: analysisResult.missing || [],
        missingChecklist: analysisResult.missingChecklist || ruleBasedAnalyse(raw).missingChecklist,
        quoteChecks: verifiedConfirmed
      };
      project.brief = {
        ...project.brief,
        ...(analysisResult.brief || ruleBasedAnalyse(raw).brief)
      };

      buildForksFromUnclear(project);
      syncForksIntoBrief(project);
      addHistoryEvent(
        project,
        "ANALYSED",
        "Brief Analysed",
        `Engine: ${analysisResult.source || "hybrid"}. Confirmed: ${verifiedConfirmed.length}, Unclear: ${project.analysis.unclear.length}, Missing: ${project.analysis.missing.length}.`
      );
      createVersionSnapshot(project, "Requirement analysis completed");
      saveState();
      renderAll();
      showToast("Analysis complete! Quotes verified and Interpretation Forks generated.");
    } finally {
      loader.classList.add("hidden");
    }
  }

  async function handleGenerateShareLink() {
    const p = getActiveProject();
    if (!p || p.questions.length === 0) {
      showToast("Generate or add at least one question before creating a share link.");
      return;
    }

    const sheetPayload = {
      projectId: p.id,
      projectTitle: p.title,
      clientName: p.clientName,
      createdAt: nowISO(),
      questions: p.questions.map((q) => ({
        id: q.id,
        number: q.number,
        category: q.category,
        priority: q.priority,
        type: q.type,
        originalReq: q.originalReq,
        text: q.text,
        options: q.options,
        mandatory: q.mandatory
      }))
    };

    let shareUrl = "";
    let modeNote = "";

    try {
      const apiRes = await callApi("create-sheet", sheetPayload);
      if (apiRes && apiRes.token) {
        p.shareToken = apiRes.token;
        const base = window.location.href.split("?")[0];
        shareUrl = `${base}?sheet=${encodeURIComponent(apiRes.token)}`;
        modeNote = "Persistent database token active: client can open this link from any browser/device.";
      }
    } catch {
      const token = uid("local");
      p.shareToken = token;
      let store = {};
      try {
        store = JSON.parse(safeGetStorage(LOCAL_SHEETS_KEY) || "{}");
      } catch {
        store = {};
      }
      store[token] = sheetPayload;
      safeSetStorage(LOCAL_SHEETS_KEY, JSON.stringify(store));
      const encoded = encodeBase64Utf8(JSON.stringify({ token, ...sheetPayload }));
      const base = window.location.href.split("?")[0];
      shareUrl = `${base}?sheet=b64_${encoded}`;
      modeNote =
        "Static/Offline Mode: Link carries encoded questions for immediate client view. Submissions save locally in this browser (deploy to Vercel + DB for cross-browser submission sync).";
    }

    addHistoryEvent(p, "SHARE_LINK", "Client Answer Sheet Link Generated", `Questions: ${p.questions.length}`);
    saveState();

    document.getElementById("share-link-url").value = shareUrl;
    document.getElementById("share-link-output").classList.remove("hidden");
    document.getElementById("share-mode-note").textContent = modeNote;
    showToast("Shareable client link ready!");
  }

  async function refreshSubmissionsFromBackend() {
    const p = getActiveProject();
    if (!p || !p.shareToken || p.shareToken.startsWith("local")) {
      renderAnswerSheet();
      return;
    }
    try {
      const res = await callApi("get-submissions", { token: p.shareToken });
      if (Array.isArray(res.submissions)) {
        const existingIds = new Set(p.submissions.map((s) => s.id));
        res.submissions.forEach((s) => {
          if (!existingIds.has(s.id)) {
            p.submissions.unshift({
              id: s.id,
              submittedAt: s.submitted_at || nowISO(),
              answers: s.answers || [],
              status: "Pending Owner Review"
            });
            addHistoryEvent(
              p,
              "CLIENT_SUBMITTED",
              "Client Submitted Answers",
              `Submission ${s.id} fetched from server.`
            );
          }
        });
        saveState();
      }
    } catch {
      // Rely on local submissions when offline
    }
    renderAnswerSheet();
  }

  function applyApprovedDiffToBrief(project, diff) {
    if (diff.changeType === "ADDED") {
      project.brief.scope = `${project.brief.scope}\n- [Added ${new Date().toLocaleDateString()}] ${diff.updatedRequirement}`.trim();
      project.brief.deliverables = `${project.brief.deliverables}\n- ${diff.updatedRequirement}`.trim();
      project.analysis.confirmed.push({
        text: diff.updatedRequirement,
        quote: diff.updatedSource,
        verified: true
      });
    } else if (diff.changeType === "MODIFIED" || diff.changeType === "CONFLICTING") {
      project.brief.scope = `${project.brief.scope}\n- [Updated ${new Date().toLocaleDateString()}] ${diff.updatedRequirement} (replaces: ${diff.oldValue})`.trim();
      project.brief.constraints = `${project.brief.constraints}\n- Updated: ${diff.updatedRequirement}`.trim();
    } else if (diff.changeType === "REMOVED") {
      project.brief.scope = `${project.brief.scope}\n- [Removed ${new Date().toLocaleDateString()}] ${diff.previousRequirement}`.trim();
    }
  }

  async function handleCompareFollowUp() {
    const p = getActiveProject();
    if (!p) {
      showToast("Create or select a project first.");
      return;
    }
    const text = document.getElementById("followup-input").value.trim();
    if (!text) {
      showToast("Paste a follow-up client message to compare.");
      return;
    }

    const loader = document.getElementById("followup-loading");
    loader.classList.remove("hidden");
    state.lastFollowUpText = text;

    try {
      let diffs = null;
      try {
        const res = await callApi("compare", {
          originalRequest: p.originalRequest,
          currentBrief: p.brief,
          followUpText: text
        });
        if (Array.isArray(res.diffs)) diffs = res.diffs;
      } catch {
        diffs = compareFollowUpRuleBased(p, text);
      }

      state.lastDiffResults = diffs;
      addHistoryEvent(p, "FOLLOWUP", "Client Follow-up Message Analysed", text);
      saveState();
      renderAll();
      showToast(`Detected ${diffs.filter((d) => d.changeType !== "UNCHANGED").length} change(s) for review.`);
    } finally {
      loader.classList.add("hidden");
    }
  }

  /* -------------------- Client Portal Mode (?sheet=...) -------------------- */
  async function initClientPortal(sheetParam) {
    document.getElementById("owner-shell").classList.add("hidden");
    document.getElementById("client-portal").classList.remove("hidden");

    let sheetData = null;

    if (sheetParam.startsWith("b64_")) {
      try {
        sheetData = JSON.parse(decodeBase64Utf8(sheetParam.slice(4)));
      } catch {
        sheetData = null;
      }
    } else {
      try {
        const endpoint = state.settings.apiEndpoint || "/api/briefready";
        const resp = await fetch(`${endpoint}?action=get-sheet&token=${encodeURIComponent(sheetParam)}`);
        if (resp.ok) sheetData = await resp.json();
      } catch {
        sheetData = null;
      }
      if (!sheetData) {
        try {
          const localStore = JSON.parse(safeGetStorage(LOCAL_SHEETS_KEY) || "{}");
          sheetData = localStore[sheetParam] || null;
        } catch {
          sheetData = null;
        }
      }
    }

    if (!sheetData || !Array.isArray(sheetData.questions)) {
      document.getElementById("client-project-title").textContent = "Invalid or Expired Answer Sheet Link";
      document.getElementById("client-sheet-meta").textContent = "Please request a fresh link from the project owner.";
      document.getElementById("client-action-bar").classList.add("hidden");
      return;
    }

    const tokenKey = sheetData.token || sheetParam;
    const draftKey = `briefready_client_draft_${tokenKey}`;
    const submittedKey = `briefready_client_submitted_${tokenKey}`;

    document.getElementById("client-project-title").textContent = sheetData.projectTitle || "Project Clarification";
    document.getElementById("client-sheet-meta").textContent =
      `Client: ${sheetData.clientName || "Valued Client"} • ${sheetData.questions.length} Question(s)`;

    const form = document.getElementById("client-questions-form");
    const actionBar = document.getElementById("client-action-bar");
    const confirmBox = document.getElementById("client-confirmation-box");

    let lastReceipt = null;
    try {
      const priorReceipt = safeGetStorage(submittedKey);
      if (priorReceipt) {
        lastReceipt = JSON.parse(priorReceipt);
        form.classList.add("hidden");
        actionBar.classList.add("hidden");
        confirmBox.classList.remove("hidden");
        document.getElementById("btn-download-client-receipt").addEventListener("click", () => {
          if (lastReceipt) downloadJSON(lastReceipt, `briefready-client-answers-${lastReceipt.id}.json`);
        });
        return;
      }
    } catch {
      // Proceed normally
    }

    let draft = {};
    try {
      draft = JSON.parse(safeGetStorage(draftKey) || "{}");
    } catch {
      draft = {};
    }

    form.innerHTML = sheetData.questions
      .map((q) => {
        const saved = draft[q.id] || { answer: "", comments: "" };
        let inputHtml = "";
        if (q.type === "long_text") {
          inputHtml = `<textarea class="input" rows="3" data-q-ans="${q.id}" placeholder="Your detailed answer...">${escapeHtml(saved.answer)}</textarea>`;
        } else if (q.type === "yes_no") {
          inputHtml = `
          <select class="input" data-q-ans="${q.id}">
            <option value="">-- Select --</option>
            <option value="Yes" ${saved.answer === "Yes" ? "selected" : ""}>Yes</option>
            <option value="No" ${saved.answer === "No" ? "selected" : ""}>No</option>
          </select>`;
        } else if (q.type === "multiple_choice") {
          const opts = (q.options || [])
            .map((o) => `<option value="${escapeHtml(o)}" ${saved.answer === o ? "selected" : ""}>${escapeHtml(o)}</option>`)
            .join("");
          inputHtml = `<select class="input" data-q-ans="${q.id}"><option value="">-- Choose an option --</option>${opts}</select>`;
        } else if (q.type === "date") {
          inputHtml = `<input type="date" class="input" data-q-ans="${q.id}" value="${escapeHtml(saved.answer)}" />`;
        } else if (q.type === "number") {
          inputHtml = `<input type="number" class="input" data-q-ans="${q.id}" value="${escapeHtml(saved.answer)}" placeholder="Enter number..." />`;
        } else {
          inputHtml = `<input type="text" class="input" data-q-ans="${q.id}" value="${escapeHtml(saved.answer)}" placeholder="Your answer..." />`;
        }

        return `
        <div class="question-card">
          <div class="question-top">
            <div class="btn-group">
              <strong>Q${q.number}.</strong>
              <span class="badge badge-teal">${escapeHtml(q.category)}</span>
              <span class="badge ${q.priority === "High" ? "badge-red" : "badge-orange"}">${escapeHtml(q.priority)}</span>
            </div>
            ${q.mandatory ? `<span class="badge badge-red">Required *</span>` : `<span class="badge badge-neutral">Optional</span>`}
          </div>
          <div class="muted-text" style="font-size:0.82rem;margin-bottom:0.35rem;">Reference: "${escapeHtml(q.originalReq)}"</div>
          <label style="display:block;font-weight:600;margin-bottom:0.5rem;">${escapeHtml(q.text)}</label>
          <div class="form-group">${inputHtml}</div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Additional Comments (Optional)</label>
            <input type="text" class="input" data-q-comm="${q.id}" value="${escapeHtml(saved.comments)}" placeholder="Any extra context or constraints..." />
          </div>
        </div>
      `;
      })
      .join("");

    function collectAnswers() {
      return sheetData.questions.map((q) => {
        const ansEl = form.querySelector(`[data-q-ans="${q.id}"]`);
        const commEl = form.querySelector(`[data-q-comm="${q.id}"]`);
        return {
          questionId: q.id,
          questionText: q.text,
          mandatory: q.mandatory,
          answer: ansEl ? ansEl.value.trim() : "",
          comments: commEl ? commEl.value.trim() : ""
        };
      });
    }

    document.getElementById("btn-client-save-draft").addEventListener("click", () => {
      const items = collectAnswers();
      const map = {};
      items.forEach((i) => {
        map[i.questionId] = { answer: i.answer, comments: i.comments };
      });
      safeSetStorage(draftKey, JSON.stringify(map));
      showToast("Draft saved locally.");
    });

    document.getElementById("btn-client-submit").addEventListener("click", async () => {
      const btn = document.getElementById("btn-client-submit");
      const errBox = document.getElementById("client-validation-error");
      errBox.classList.add("hidden");

      const collected = collectAnswers();
      const missingMandatory = collected.filter((c) => c.mandatory && !c.answer);
      if (missingMandatory.length > 0) {
        errBox.textContent = `Please complete all mandatory questions (${missingMandatory.length} missing): "${missingMandatory[0].questionText}"`;
        errBox.classList.remove("hidden");
        return;
      }

      btn.disabled = true;
      btn.textContent = "Submitting...";

      const submission = {
        id: uid("sub"),
        projectId: sheetData.projectId,
        token: tokenKey,
        submittedAt: nowISO(),
        answers: collected,
        status: "Pending Owner Review"
      };

      let savedRemotely = false;
      if (!sheetParam.startsWith("b64_")) {
        try {
          await callApi("submit-answers", submission);
          savedRemotely = true;
        } catch {
          savedRemotely = false;
        }
      }

      loadState();
      const localProj = state.projects.find((p) => p.id === sheetData.projectId);
      if (localProj) {
        localProj.submissions.unshift(submission);
        collected.forEach((c) => {
          const qObj = localProj.questions.find((q) => q.id === c.questionId);
          if (qObj && c.answer) {
            qObj.answer = c.answer;
            qObj.comments = c.comments;
            qObj.status = "Answered";
          }
        });
        addHistoryEvent(
          localProj,
          "CLIENT_SUBMITTED",
          "Client Submitted Answer Sheet",
          `${collected.filter((c) => c.answer).length} answer(s) submitted (${savedRemotely ? "server" : "local"}).`
        );
        saveState();
      }

      safeRemoveStorage(draftKey);
      safeSetStorage(submittedKey, JSON.stringify(submission));
      lastReceipt = submission;
      form.classList.add("hidden");
      actionBar.classList.add("hidden");
      confirmBox.classList.remove("hidden");
    });

    document.getElementById("btn-download-client-receipt").addEventListener("click", () => {
      if (lastReceipt) downloadJSON(lastReceipt, `briefready-client-answers-${lastReceipt.id}.json`);
    });
  }

  /* -------------------- Wire Owner Events -------------------- */
  function bindEvents() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.getElementById("mobile-menu-btn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.add("open");
      document.getElementById("sidebar-overlay").classList.remove("hidden");
    });
    document.getElementById("sidebar-overlay").addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebar-overlay").classList.add("hidden");
    });

    document.getElementById("confirm-modal-cancel").addEventListener("click", closeConfirm);
    document.getElementById("confirm-modal-ok").addEventListener("click", () => {
      const cb = state.pendingConfirmCallback;
      closeConfirm();
      if (cb) cb();
    });

    document.getElementById("btn-dash-demo").addEventListener("click", loadDemoProject);
    document.getElementById("btn-dash-new").addEventListener("click", () => {
      const proj = createEmptyProject();
      state.projects.unshift(proj);
      state.activeProjectId = proj.id;
      state.lastDiffResults = [];
      saveState();
      renderAll();
      switchView("new-brief");
    });

    document.getElementById("btn-load-sample-inline").addEventListener("click", () => {
      document.getElementById("brief-project-title").value = "Nova Retail E-Commerce Platform";
      document.getElementById("brief-client-name").value = "Nova Retail Ltd.";
      document.getElementById("brief-project-category").value = "E-Commerce";
      document.getElementById("brief-raw-input").value =
        "Build a modern e-commerce website quickly. The website should have 5 pages with product catalog and Stripe checkout.";
    });
    document.getElementById("btn-analyse-brief").addEventListener("click", handleAnalyseBrief);
    document.getElementById("btn-save-project").addEventListener("click", () => {
      let p = getActiveProject();
      const title = document.getElementById("brief-project-title").value.trim() || "Untitled Living Brief";
      const raw = document.getElementById("brief-raw-input").value;
      if (!p) {
        p = createEmptyProject({ title, originalRequest: raw });
        state.projects.unshift(p);
        state.activeProjectId = p.id;
      }
      p.title = title;
      p.clientName = document.getElementById("brief-client-name").value.trim();
      p.category = document.getElementById("brief-project-category").value;
      p.originalRequest = raw;
      p.updatedAt = nowISO();
      saveState();
      renderAll();
      showToast("Project saved.");
    });

    document.getElementById("btn-save-brief-edits").addEventListener("click", () => {
      const p = getActiveProject();
      if (!p) return showToast("No active project.");
      p.brief.summary = document.getElementById("editable-brief-summary").value;
      p.brief.scope = document.getElementById("editable-brief-scope").value;
      p.brief.deliverables = document.getElementById("editable-brief-deliverables").value;
      p.brief.constraints = document.getElementById("editable-brief-constraints").value;
      addHistoryEvent(p, "BRIEF_EDITED", "Owner Updated Living Brief", "Manual edits saved.");
      createVersionSnapshot(p, "Manual brief edit");
      saveState();
      renderAll();
      showToast("Living brief edits saved as new version.");
    });

    document.getElementById("missing-checklist").addEventListener("change", (e) => {
      const id = e.target.dataset.missingCheck;
      const p = getActiveProject();
      if (!id || !p) return;
      const item = p.analysis.missingChecklist.find((m) => m.id === id);
      if (item) item.resolved = e.target.checked;
      saveState();
    });

    document.getElementById("btn-export-brief-json").addEventListener("click", () => {
      const p = getActiveProject();
      if (!p) return showToast("No active project.");
      const exportObj = JSON.parse(JSON.stringify(p));
      if (state.settings.anonymizeExport) exportObj.clientName = "[REDACTED]";
      downloadJSON(exportObj, `${p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-brief.json`);
    });
    document.getElementById("btn-print-brief").addEventListener("click", () => window.print());

    document.getElementById("projects-search").addEventListener("input", renderProjectsList);
    document.getElementById("projects-list").addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-proj]");
      const expBtn = e.target.closest("[data-export-proj]");
      const delBtn = e.target.closest("[data-del-proj]");
      if (openBtn) {
        state.activeProjectId = openBtn.dataset.openProj;
        state.lastDiffResults = [];
        saveState();
        renderAll();
        switchView("new-brief");
      } else if (expBtn) {
        const proj = state.projects.find((p) => p.id === expBtn.dataset.exportProj);
        if (proj) downloadJSON(proj, `${proj.id}.json`);
      } else if (delBtn) {
        const delId = delBtn.dataset.delProj;
        openConfirm("Delete Project", "Are you sure you want to permanently delete this project?", () => {
          state.projects = state.projects.filter((p) => p.id !== delId);
          if (state.activeProjectId === delId) state.activeProjectId = state.projects[0]?.id || null;
          saveState();
          renderAll();
          showToast("Project deleted.");
        });
      }
    });

    document.getElementById("btn-import-project-trigger").addEventListener("click", () =>
      document.getElementById("import-project-file").click()
    );
    document.getElementById("import-project-file").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!parsed || typeof parsed.title !== "string" || !parsed.analysis) {
          throw new Error("Invalid BriefReady project JSON.");
        }
        parsed.id = uid("proj");
        state.projects.unshift(parsed);
        state.activeProjectId = parsed.id;
        saveState();
        renderAll();
        showToast("Project imported successfully.");
      } catch (err) {
        showToast(err.message || "Failed to import JSON.");
      }
      e.target.value = "";
    });

    document.getElementById("btn-generate-forks").addEventListener("click", async () => {
      const p = getActiveProject();
      if (!p) return showToast("Create or select a project first.");
      if (p.analysis.unclear.length === 0) return showToast("No unclear terms detected in this project.");
      try {
        const res = await callApi("interpretations", { unclear: p.analysis.unclear, rawText: p.originalRequest });
        if (Array.isArray(res.forks) && res.forks.length > 0) p.forks = res.forks;
        else buildForksFromUnclear(p);
      } catch {
        buildForksFromUnclear(p);
      }
      addHistoryEvent(p, "FORKS", "Interpretation Forks Refreshed", `${p.forks.length} vague requirement(s) forked.`);
      saveState();
      renderAll();
      showToast("Interpretation forks updated.");
    });

    document.getElementById("forks-container").addEventListener("click", (e) => {
      const p = getActiveProject();
      if (!p) return;
      const selBtn = e.target.closest("[data-select-fork]");
      const rejBtn = e.target.closest("[data-reject-fork]");
      const editBtn = e.target.closest("[data-edit-fork]");

      if (selBtn) {
        const fork = p.forks.find((f) => f.id === selBtn.dataset.selectFork);
        const opt = fork?.options.find((o) => o.id === selBtn.dataset.opt);
        if (!fork || !opt) return;
        fork.selectedOptionId = opt.id;
        opt.rejected = false;
        fork.status = "Pending Client Confirmation";
        syncForksIntoBrief(p);
        addHistoryEvent(
          p,
          "FORK_SELECTED",
          `Selected "${opt.title}" for "${fork.sourceTerm}"`,
          "Marked as Pending Client Confirmation."
        );
        saveState();
        renderAll();
        showToast("Selection saved as 'Pending Client Confirmation'.");
      } else if (rejBtn) {
        const fork = p.forks.find((f) => f.id === rejBtn.dataset.rejectFork);
        const opt = fork?.options.find((o) => o.id === rejBtn.dataset.opt);
        if (!opt) return;
        opt.rejected = !opt.rejected;
        if (opt.rejected && fork.selectedOptionId === opt.id) {
          fork.selectedOptionId = null;
          fork.status = "Unresolved";
          syncForksIntoBrief(p);
        }
        saveState();
        renderAll();
      } else if (editBtn) {
        const fork = p.forks.find((f) => f.id === editBtn.dataset.editFork);
        const opt = fork?.options.find((o) => o.id === editBtn.dataset.opt);
        if (!fork || !opt) return;
        openCustomForkModal(p, fork.id, opt);
      }
    });

    document.getElementById("btn-add-custom-fork-open").addEventListener("click", () => {
      const p = getActiveProject();
      if (!p || p.forks.length === 0) return showToast("Analyse a brief with unclear terms first.");
      openCustomForkModal(p, p.forks[0].id, null);
    });
    document.getElementById("btn-close-custom-fork").addEventListener("click", () => {
      document.getElementById("custom-fork-modal").classList.add("hidden");
    });
    document.getElementById("btn-save-custom-fork").addEventListener("click", () => {
      const p = getActiveProject();
      if (!p) return;
      const forkId = document.getElementById("custom-fork-req-select").value;
      const editOptId = document.getElementById("custom-fork-edit-id").value;
      const title = document.getElementById("custom-fork-title").value.trim();
      const explanation = document.getElementById("custom-fork-explanation").value.trim();
      if (!title || !explanation) return showToast("Title and explanation are required.");

      const fork = p.forks.find((f) => f.id === forkId);
      if (!fork) return;

      const payload = {
        title,
        explanation,
        features: document.getElementById("custom-fork-features").value.split(",").map((s) => s.trim()).filter(Boolean),
        assumptions: document.getElementById("custom-fork-assumptions").value.split(",").map((s) => s.trim()).filter(Boolean),
        impact: document.getElementById("custom-fork-impact").value.trim() || "To be estimated",
        missing: document.getElementById("custom-fork-missing").value.trim() || "None noted",
        question: document.getElementById("custom-fork-question").value.trim() || `Do you confirm "${title}"?`
      };

      if (editOptId) {
        const opt = fork.options.find((o) => o.id === editOptId);
        if (opt) Object.assign(opt, payload);
      } else {
        fork.options.push({
          id: uid("opt"),
          label: `Interpretation ${String.fromCharCode(65 + fork.options.length)}`,
          ...payload,
          rejected: false,
          custom: true
        });
      }

      syncForksIntoBrief(p);
      document.getElementById("custom-fork-modal").classList.add("hidden");
      saveState();
      renderAll();
      showToast("Interpretation saved.");
    });

    document.getElementById("sheet-priority-filter").addEventListener("change", renderAnswerSheet);
    document.getElementById("btn-generate-questions").addEventListener("click", () => {
      const p = getActiveProject();
      if (!p) return showToast("Create or select a project first.");
      const count = generateQuestionsForProject(p);
      addHistoryEvent(p, "QUESTIONS", "Client Questions Generated", `Added ${count} new question(s).`);
      saveState();
      renderAll();
      showToast(`Added ${count} clarification question(s).`);
    });

    document.getElementById("q-type").addEventListener("change", (e) => {
      document.getElementById("q-options-group").classList.toggle("hidden", e.target.value !== "multiple_choice");
    });

    document.getElementById("btn-add-question").addEventListener("click", () => {
      if (!getActiveProject()) return showToast("Create or select a project first.");
      openQuestionModal(null);
    });
    document.getElementById("btn-close-question").addEventListener("click", () => {
      document.getElementById("question-modal").classList.add("hidden");
    });
    document.getElementById("btn-save-question").addEventListener("click", () => {
      const p = getActiveProject();
      if (!p) return;
      const editId = document.getElementById("q-edit-id").value;
      const text = document.getElementById("q-text").value.trim();
      if (!text) return showToast("Question description is required.");

      const qData = {
        category: document.getElementById("q-category").value,
        priority: document.getElementById("q-priority").value,
        type: document.getElementById("q-type").value,
        originalReq: document.getElementById("q-original-req").value.trim() || "Owner added",
        text,
        options: document.getElementById("q-options").value.split(",").map((s) => s.trim()).filter(Boolean),
        mandatory: document.getElementById("q-mandatory").checked
      };

      if (editId) {
        const existing = p.questions.find((q) => q.id === editId);
        if (existing) Object.assign(existing, qData);
      } else {
        p.questions.push({
          id: uid("q"),
          number: p.questions.length + 1,
          ...qData,
          status: "Awaiting Answer",
          answer: "",
          comments: ""
        });
      }
      renumberQuestions(p);
      document.getElementById("question-modal").classList.add("hidden");
      saveState();
      renderAll();
      showToast("Question saved.");
    });

    document.getElementById("questions-editor-list").addEventListener("click", (e) => {
      const p = getActiveProject();
      if (!p) return;
      const moveBtn = e.target.closest("[data-move-q]");
      const editBtn = e.target.closest("[data-edit-q]");
      const togBtn = e.target.closest("[data-toggle-mandatory]");
      const delBtn = e.target.closest("[data-del-q]");

      if (moveBtn) {
        const moveId = moveBtn.dataset.moveQ;
        const dir = Number(moveBtn.dataset.dir);
        const idx = p.questions.findIndex((q) => q.id === moveId);
        const targetIdx = idx + dir;
        if (idx >= 0 && targetIdx >= 0 && targetIdx < p.questions.length) {
          const [item] = p.questions.splice(idx, 1);
          p.questions.splice(targetIdx, 0, item);
          renumberQuestions(p);
          saveState();
          renderAnswerSheet();
        }
      } else if (editBtn) {
        const q = p.questions.find((item) => item.id === editBtn.dataset.editQ);
        if (q) openQuestionModal(q);
      } else if (togBtn) {
        const q = p.questions.find((item) => item.id === togBtn.dataset.toggleMandatory);
        if (q) {
          q.mandatory = !q.mandatory;
          saveState();
          renderAnswerSheet();
        }
      } else if (delBtn) {
        const delId = delBtn.dataset.delQ;
        openConfirm("Delete Question", "Remove this question from the Client Answer Sheet?", () => {
          p.questions = p.questions.filter((q) => q.id !== delId);
          renumberQuestions(p);
          saveState();
          renderAll();
        });
      }
    });

    document.getElementById("btn-generate-share-link").addEventListener("click", handleGenerateShareLink);
    document.getElementById("btn-copy-share-link").addEventListener("click", async () => {
      const val = document.getElementById("share-link-url").value;
      if (!val) return;
      await navigator.clipboard.writeText(val).catch(() => {});
      showToast("Shareable client link copied!");
    });
    document.getElementById("btn-open-share-link").addEventListener("click", () => {
      const val = document.getElementById("share-link-url").value;
      if (val) window.open(val, "_blank", "noopener");
    });

    document.getElementById("btn-export-sheet-pdf").addEventListener("click", () => window.print());
    document.getElementById("btn-export-sheet-json").addEventListener("click", () => {
      const p = getActiveProject();
      if (p) downloadJSON({ projectTitle: p.title, questions: p.questions }, `${p.id}-answer-sheet.json`);
    });
    document.getElementById("btn-copy-questions-text").addEventListener("click", async () => {
      const p = getActiveProject();
      if (!p || !p.questions.length) return;
      const text = p.questions.map((q) => `Q${q.number} [${q.priority}]: ${q.text}`).join("\n");
      await navigator.clipboard.writeText(text).catch(() => {});
      showToast("Questions copied to clipboard.");
    });

    document.getElementById("btn-refresh-submissions").addEventListener("click", refreshSubmissionsFromBackend);

    document.getElementById("client-submissions-panel").addEventListener("click", (e) => {
      const p = getActiveProject();
      if (!p) return;
      const acceptBtn = e.target.closest("[data-accept-sub]");
      const rejectBtn = e.target.closest("[data-reject-sub]");

      if (acceptBtn) {
        const sub = p.submissions.find((s) => s.id === acceptBtn.dataset.acceptSub);
        if (!sub) return;
        sub.status = "Accepted";
        sub.reviewedAt = nowISO();

        const notes = [];
        sub.answers.forEach((a) => {
          const qObj = p.questions.find((q) => q.id === a.questionId);
          if (qObj && a.answer) {
            qObj.answer = a.answer;
            qObj.comments = a.comments;
            qObj.status = "Confirmed";
            notes.push(`- ${qObj.category}: ${a.answer}`);
            if (qObj.category === "Interpretation Fork" && a.answer.toLowerCase() === "yes") {
              p.forks.forEach((f) => {
                if (f.selectedOptionId) f.status = "Client Confirmed";
              });
            }
          }
        });
        syncForksIntoBrief(p);
        p.brief.constraints = `${p.brief.constraints}\n\n[Client Confirmed Answers ${new Date().toLocaleDateString()}]:\n${notes.join("\n")}`.trim();
        addHistoryEvent(
          p,
          "ANSWERS_ACCEPTED",
          "Owner Accepted Client Answers",
          `Brief updated with ${notes.length} confirmed answer(s).`
        );
        createVersionSnapshot(p, "Client answers accepted into brief");
        saveState();
        renderAll();
        showToast("Client answers accepted and Living Brief updated!");
      } else if (rejectBtn) {
        const sub = p.submissions.find((s) => s.id === rejectBtn.dataset.rejectSub);
        if (!sub) return;
        sub.status = "Rejected";
        addHistoryEvent(
          p,
          "ANSWERS_REJECTED",
          "Owner Requested Revision on Submission",
          `Submission ${sub.id} marked for revision.`
        );
        saveState();
        renderAnswerSheet();
      }
    });

    document.getElementById("btn-compare-followup").addEventListener("click", handleCompareFollowUp);
    document.getElementById("followup-diff-list").addEventListener("click", (e) => {
      const p = getActiveProject();
      const btn = e.target.closest("[data-diff-decision]");
      if (!p || !btn) return;
      const diff = state.lastDiffResults.find((d) => d.id === btn.dataset.diffDecision);
      const act = btn.dataset.act;
      if (!diff) return;
      diff.decision = act;
      if (act === "approved") {
        applyApprovedDiffToBrief(p, diff);
        addHistoryEvent(p, "CHANGE_APPROVED", `Approved ${diff.changeType} Requirement`, diff.updatedRequirement);
        createVersionSnapshot(p, `Approved ${diff.changeType}: ${diff.updatedRequirement.slice(0, 50)}`);
      } else {
        addHistoryEvent(p, "CHANGE_REJECTED", `Rejected ${diff.changeType} Requirement`, diff.updatedRequirement);
      }
      saveState();
      renderAll();
    });

    document.getElementById("btn-approve-all-diffs").addEventListener("click", () => {
      const p = getActiveProject();
      if (!p) return;
      let count = 0;
      state.lastDiffResults.forEach((d) => {
        if (d.decision === "pending" && d.changeType !== "UNCHANGED") {
          d.decision = "approved";
          applyApprovedDiffToBrief(p, d);
          count++;
        }
      });
      if (count > 0) {
        addHistoryEvent(p, "CHANGE_APPROVED", `Approved ${count} Follow-up Change(s)`, state.lastFollowUpText);
        createVersionSnapshot(p, `Approved ${count} follow-up modification(s)`);
        saveState();
        renderAll();
        showToast(`Approved ${count} change(s) and updated Living Brief.`);
      }
    });

    document.getElementById("btn-reject-all-diffs").addEventListener("click", () => {
      const p = getActiveProject();
      if (!p) return;
      let count = 0;
      state.lastDiffResults.forEach((d) => {
        if (d.decision === "pending" && d.changeType !== "UNCHANGED") {
          d.decision = "rejected";
          count++;
        }
      });
      if (count > 0) {
        addHistoryEvent(p, "CHANGE_REJECTED", `Rejected ${count} Follow-up Change(s)`, "Original brief preserved.");
        saveState();
        renderAll();
        showToast("Follow-up changes rejected. Living Brief unchanged.");
      }
    });

    document.getElementById("versions-list").addEventListener("click", (e) => {
      const p = getActiveProject();
      if (!p) return;
      const previewBtn = e.target.closest("[data-preview-ver]");
      const restoreBtn = e.target.closest("[data-restore-ver]");

      if (previewBtn) {
        const v = p.versions.find((item) => item.version === Number(previewBtn.dataset.previewVer));
        if (!v) return;
        document.getElementById("version-preview-body").innerHTML = `
          <p><strong>Version v${v.version}</strong> &bull; ${formatTime(v.timestamp)}</p>
          <p class="muted-text">${escapeHtml(v.reason)}</p>
          <div class="diff-box"><strong>Summary:</strong><br/>${escapeHtml(v.snapshot.brief.summary)}</div>
          <div class="diff-box" style="margin-top:0.5rem;"><strong>Scope:</strong><br/>${escapeHtml(v.snapshot.brief.scope)}</div>
          <div class="diff-box" style="margin-top:0.5rem;"><strong>Constraints:</strong><br/>${escapeHtml(v.snapshot.brief.constraints)}</div>
        `;
        document.getElementById("version-preview-modal").classList.remove("hidden");
      } else if (restoreBtn) {
        const restoreVer = Number(restoreBtn.dataset.restoreVer);
        openConfirm("Restore Version", `Restore project brief to Version v${restoreVer}? Current state will remain in history.`, () => {
          const v = p.versions.find((item) => item.version === restoreVer);
          if (!v) return;
          p.brief = JSON.parse(JSON.stringify(v.snapshot.brief));
          p.analysis.confirmed = JSON.parse(JSON.stringify(v.snapshot.confirmed));
          addHistoryEvent(p, "VERSION_RESTORED", `Restored Version v${restoreVer}`, v.reason);
          createVersionSnapshot(p, `Restored from v${restoreVer}`);
          saveState();
          renderAll();
          showToast(`Restored to v${restoreVer}.`);
        });
      }
    });
    document.getElementById("btn-close-version-preview").addEventListener("click", () => {
      document.getElementById("version-preview-modal").classList.add("hidden");
    });

    document.getElementById("btn-export-history-json").addEventListener("click", () => {
      const p = getActiveProject();
      if (p) downloadJSON({ title: p.title, history: p.history, versions: p.versions }, `${p.id}-history.json`);
    });
    document.getElementById("btn-export-history-pdf").addEventListener("click", () => window.print());

    document.getElementById("setting-offline-only").addEventListener("change", (e) => {
      state.settings.offlineOnly = e.target.checked;
      saveState();
      updateEngineBadge();
    });
    document.getElementById("setting-anonymize-export").addEventListener("change", (e) => {
      state.settings.anonymizeExport = e.target.checked;
      saveState();
    });
    document.getElementById("setting-api-endpoint").addEventListener("change", (e) => {
      state.settings.apiEndpoint = e.target.value.trim() || "/api/briefready";
      saveState();
    });
    document.getElementById("btn-backup-all").addEventListener("click", () => {
      downloadJSON({ exportedAt: nowISO(), projects: state.projects }, `briefready-backup-${Date.now()}.json`);
    });
    document.getElementById("btn-restore-all-trigger").addEventListener("click", () =>
      document.getElementById("restore-all-file").click()
    );
    document.getElementById("restore-all-file").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!Array.isArray(parsed.projects)) throw new Error("Invalid backup file.");
        state.projects = parsed.projects;
        state.activeProjectId = state.projects[0]?.id || null;
        saveState();
        renderAll();
        showToast("Backup restored.");
      } catch (err) {
        showToast(err.message);
      }
      e.target.value = "";
    });
    document.getElementById("btn-clear-all-data").addEventListener("click", () => {
      openConfirm("Clear All Data", "Delete all locally saved projects and reset BriefReady?", () => {
        state.projects = [];
        state.activeProjectId = null;
        state.lastDiffResults = [];
        safeRemoveStorage(STORAGE_KEY);
        safeRemoveStorage(ACTIVE_ID_KEY);
        renderAll();
        showToast("All local data cleared.");
      });
    });
  }

  function openCustomForkModal(project, forkId, opt) {
    const sel = document.getElementById("custom-fork-req-select");
    sel.innerHTML = project.forks
      .map((f) => `<option value="${f.id}">${escapeHtml(f.sourceTerm)}</option>`)
      .join("");
    sel.value = forkId;
    document.getElementById("custom-fork-edit-id").value = opt ? opt.id : "";
    document.getElementById("custom-fork-title").value = opt ? opt.title : "";
    document.getElementById("custom-fork-explanation").value = opt ? opt.explanation : "";
    document.getElementById("custom-fork-features").value = opt ? opt.features.join(", ") : "";
    document.getElementById("custom-fork-assumptions").value = opt ? opt.assumptions.join(", ") : "";
    document.getElementById("custom-fork-impact").value = opt ? opt.impact : "";
    document.getElementById("custom-fork-missing").value = opt ? opt.missing : "";
    document.getElementById("custom-fork-question").value = opt ? opt.question : "";
    document.getElementById("custom-fork-modal").classList.remove("hidden");
  }

  function openQuestionModal(q) {
    document.getElementById("q-modal-title").textContent = q ? "Edit Question" : "Add Clarification Question";
    document.getElementById("q-edit-id").value = q ? q.id : "";
    document.getElementById("q-category").value = q ? q.category : "Unclear Requirement";
    document.getElementById("q-priority").value = q ? q.priority : "High";
    document.getElementById("q-type").value = q ? q.type : "short_text";
    document.getElementById("q-original-req").value = q ? q.originalReq : "";
    document.getElementById("q-text").value = q ? q.text : "";
    document.getElementById("q-options").value = q && q.options ? q.options.join(", ") : "";
    document.getElementById("q-mandatory").checked = q ? Boolean(q.mandatory) : false;
    document
      .getElementById("q-options-group")
      .classList.toggle("hidden", (q ? q.type : "short_text") !== "multiple_choice");
    document.getElementById("question-modal").classList.remove("hidden");
  }

  /* -------------------- Boot -------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    const params = new URLSearchParams(window.location.search);
    const sheetParam = params.get("sheet");
    if (sheetParam) {
      initClientPortal(sheetParam);
    } else {
      bindEvents();
      renderAll();
    }
  });
})();
```
