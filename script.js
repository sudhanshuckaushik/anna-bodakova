/* ============================================================
   Bilingual content (BG default / EN)
   ============================================================ */
const WORDMARK = {
  bg: "БОДАКОВА",
  en: "BODAKOVA",
};
const LETTER_CLASS = ["c-green", "c-ink", "c-red", "c-ink", "c-blue", "c-ink", "c-green", "c-red"];

const HERO_LINE = {
  bg: "Държава, в която младите хора не мислят как да си тръгнат, а как да останат.",
  en: "A country where young people no longer plan how to leave, but how to stay.",
};

const TICKER_LEAD = {
  bg: "52-то Народно събрание",
  en: "52nd National Assembly",
};
const TICKER_ITEMS = {
  bg: ["най-младият депутат", "23 години", "София · 24 МИР", "ПП–ДБ", "социална политика", "отговорни финанси", "дигитална държава", "деца и семейства"],
  en: ["youngest MP", "aged 23", "Sofia · 24th district", "PP–DB", "social policy", "responsible finances", "a digital state", "children & families"],
};

/* ============================================================
   Language rendering
   ============================================================ */
const renderWordmark = (lang) => {
  const letters = WORDMARK[lang].split("");
  const html = letters
    .map((ltr, i) => `<span class="${LETTER_CLASS[i % LETTER_CLASS.length]}">${ltr}</span>`)
    .join("");
  document.querySelectorAll("[data-wordmark]").forEach((node) => {
    node.innerHTML = html;
  });
};

const renderHeroLine = (lang) => {
  const el = document.querySelector("[data-hero-line]");
  if (!el) return;
  const words = HERO_LINE[lang].split(" ");
  el.innerHTML = words.map((w) => `<span>${w}</span>`).join(" ");
  el.querySelectorAll("span").forEach((span, i) => {
    span.style.animationDelay = `${1.0 + i * 0.05}s`;
  });
};

const renderTicker = (lang) => {
  const track = document.querySelector("[data-ticker]");
  if (!track) return;
  const build = () => {
    let out = `<span class="ticker-lead">${TICKER_LEAD[lang]}</span><span class="ticker-dot">●</span>`;
    for (const item of TICKER_ITEMS[lang]) {
      out += `<span>${item}</span><span class="ticker-dot">●</span>`;
    }
    return out;
  };
  // duplicate the set for a seamless loop
  track.innerHTML = build() + build();
};

const applyLang = (lang) => {
  document.documentElement.lang = lang;
  document.documentElement.classList.toggle("lang-bg", lang === "bg");
  document.documentElement.classList.toggle("lang-en", lang === "en");

  document.querySelectorAll("[data-bg]").forEach((node) => {
    const val = node.getAttribute(`data-${lang}`);
    if (val == null) return;
    // preserve entity-encoded quotation marks the source used
    node.innerHTML = val;
  });

  renderWordmark(lang);
  renderHeroLine(lang);
  renderTicker(lang);

  document.querySelectorAll(".lang-switch button").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === lang);
  });

  document.title = lang === "bg"
    ? "Анна Бодакова | Народен представител"
    : "Anna Bodakova | Member of Parliament";

  try { localStorage.setItem("ab_lang", lang); } catch (e) { /* ignore */ }
};

const initialLang = (() => {
  try {
    const saved = localStorage.getItem("ab_lang");
    if (saved === "bg" || saved === "en") return saved;
  } catch (e) { /* ignore */ }
  return "bg";
})();
applyLang(initialLang);

document.querySelectorAll(".lang-switch button").forEach((btn) => {
  btn.addEventListener("click", () => applyLang(btn.dataset.lang));
});

/* ============================================================
   Navigation: scroll state + mobile drawer
   ============================================================ */
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector(".nav-toggle");

const updateNav = () => {
  if (!nav) return;
  nav.classList.toggle("nav-scrolled", window.scrollY > 160);
};
updateNav();
window.addEventListener("scroll", updateNav, { passive: true });

if (nav && navToggle) {
  const closeMobileNav = () => {
    nav.removeAttribute("data-mobile-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };
  navToggle.addEventListener("click", () => {
    if (nav.hasAttribute("data-mobile-open")) {
      closeMobileNav();
    } else {
      nav.setAttribute("data-mobile-open", "");
      navToggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }
  });
  for (const link of nav.querySelectorAll("nav a")) {
    link.addEventListener("click", closeMobileNav);
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.hasAttribute("data-mobile-open")) closeMobileNav();
  });
}

/* ============================================================
   Reveal on scroll
   ============================================================ */
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );
  for (const item of revealItems) observer.observe(item);
} else {
  for (const item of revealItems) item.classList.add("is-visible");
}

/* ============================================================
   Mandate section: count-up stats + draw the Assembly
   ============================================================ */
const mandate = document.querySelector("#mandate");
if (mandate) {
  const svg = mandate.querySelector(".assembly-svg");
  const stats = mandate.querySelectorAll(".stat-num");

  const runCount = (node) => {
    const target = parseFloat(node.dataset.count);
    const decimals = parseInt(node.dataset.decimals || "0", 10);
    const suffix = node.dataset.suffix || "";
    const dur = 1500;
    let start = null;
    const step = (ts) => {
      if (start === null) start = ts;
      const t = Math.min((ts - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      node.textContent = val.toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else node.textContent = target.toFixed(decimals) + suffix;
    };
    requestAnimationFrame(step);
  };

  let played = false;
  const play = () => {
    if (played) return;
    played = true;
    if (svg) svg.classList.add("play");
    stats.forEach(runCount);
  };

  if ("IntersectionObserver" in window) {
    const mo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) { play(); mo.disconnect(); }
        }
      },
      { threshold: 0.25 }
    );
    mo.observe(mandate);
  } else {
    play();
  }
}
