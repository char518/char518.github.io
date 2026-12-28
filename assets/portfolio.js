const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const root = document.documentElement;
const progressBar = document.querySelector(".scroll-progress");
const heroWord = document.querySelector(".hero-word");
const heroSection = document.querySelector(".hero");
const universeSection = document.querySelector("#universe");
const sceneSections = [...document.querySelectorAll(".section")];
let universeProgress = 0;
let scrollQueued = false;
let animatedScrollFrame = 0;

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function updateScrollEffects() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  progressBar.style.transform = `scaleX(${clamp(progress)})`;

  if (!reducedMotion.matches) {
    const heroProgress = clamp(window.scrollY / (window.innerHeight * 0.92));
    heroSection.style.setProperty("--hero-opacity", 1 - heroProgress * 0.72);
    heroSection.style.setProperty("--hero-shift", `${window.scrollY * 0.12}px`);
    heroWord.style.setProperty("--hero-scroll", Math.min(220, window.scrollY * 0.26));

    sceneSections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      const sceneProgress = clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height));
      section.style.setProperty("--scene-shift", `${(0.5 - sceneProgress) * 54}px`);
      section.style.setProperty("--visual-shift", `${(0.5 - sceneProgress) * 22}px`);
    });

    if (universeSection && window.innerWidth > 860) {
      const rect = universeSection.getBoundingClientRect();
      const travel = universeSection.offsetHeight - window.innerHeight;
      universeProgress = travel > 0 ? clamp(-rect.top / travel) : 0;
    } else {
      universeProgress = 0;
    }
  } else {
    universeProgress = 0;
  }
  scrollQueued = false;
}

window.addEventListener("scroll", () => {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(updateScrollEffects);
  }
}, { passive: true });
updateScrollEffects();

function cancelAnimatedScroll() {
  if (animatedScrollFrame) cancelAnimationFrame(animatedScrollFrame);
  animatedScrollFrame = 0;
}

function scrollToSection(target, hash) {
  cancelAnimatedScroll();
  const offset = ["universe", "top", "main"].includes(target.id) ? 0 : (window.innerWidth <= 600 ? 88 : 104);
  const startY = window.scrollY;
  const targetY = Math.max(0, target.getBoundingClientRect().top + startY - offset);
  const distance = targetY - startY;
  history.pushState(null, "", hash);

  if (reducedMotion.matches || Math.abs(distance) < 2) {
    window.scrollTo(0, targetY);
    return;
  }

  const duration = Math.min(1250, Math.max(700, Math.abs(distance) * 0.55));
  const startTime = performance.now();
  function frame(now) {
    const time = clamp((now - startTime) / duration);
    const eased = time < 0.5 ? 4 * time * time * time : 1 - Math.pow(-2 * time + 2, 3) / 2;
    window.scrollTo(0, startY + distance * eased);
    if (time < 1) animatedScrollFrame = requestAnimationFrame(frame);
    else animatedScrollFrame = 0;
  }
  animatedScrollFrame = requestAnimationFrame(frame);
}

document.querySelectorAll("a[href^='#']:not(.skip-link)").forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href");
    const target = document.querySelector(hash);
    if (!target) return;
    event.preventDefault();
    scrollToSection(target, hash);
  });
});
window.addEventListener("wheel", cancelAnimatedScroll, { passive: true });
window.addEventListener("touchstart", cancelAnimatedScroll, { passive: true });
if (location.hash) {
  window.addEventListener("load", () => {
    const target = document.querySelector(location.hash);
    if (!target) return;
    const offset = ["universe", "top", "main"].includes(target.id) ? 0 : (window.innerWidth <= 600 ? 88 : 104);
    window.scrollTo(0, Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset));
  }, { once: true });
}

if (finePointer.matches && !reducedMotion.matches) {
  window.addEventListener("pointermove", (event) => {
    root.style.setProperty("--pointer-x", `${event.clientX}px`);
    root.style.setProperty("--pointer-y", `${event.clientY}px`);
  }, { passive: true });
}

/* ---------- reveal / tilt / magnetic (re-runnable for injected markup) ---------- */
let revealObserver = null;
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
}

function activateReveals(scope = document) {
  const items = [...scope.querySelectorAll(".reveal:not(.is-visible)")];
  if (!revealObserver) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  items.forEach((item) => revealObserver.observe(item));
}
activateReveals();

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    document.querySelectorAll("[data-nav]").forEach((link) => {
      const active = link.dataset.nav === entry.target.dataset.section;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-32% 0px -58% 0px", threshold: 0 });
document.querySelectorAll("[data-section]").forEach((section) => sectionObserver.observe(section));

const roleText = document.querySelector("#role-text");
const roles = ["JAVA BACKEND ENGINEER", "AI APPLICATION BUILDER", "INDEPENDENT DEVELOPER"];
const scrambleCharacters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/_";
let roleIndex = 0;

function scrambleRole() {
  if (reducedMotion.matches || document.hidden) return;
  roleIndex = (roleIndex + 1) % roles.length;
  const nextRole = roles[roleIndex];
  let frame = 0;
  const totalFrames = 18;
  const timer = window.setInterval(() => {
    const resolved = Math.floor((frame / totalFrames) * nextRole.length);
    roleText.textContent = [...nextRole].map((character, index) => {
      if (character === " ") return " ";
      if (index < resolved) return character;
      return scrambleCharacters[Math.floor(Math.random() * scrambleCharacters.length)];
    }).join("");
    frame += 1;
    if (frame > totalFrames) {
      window.clearInterval(timer);
      roleText.textContent = nextRole;
    }
  }, 34);
}

if (!reducedMotion.matches) {
  window.setInterval(scrambleRole, 3600);
}

function bindTilt(element, intensity) {
  if (!finePointer.matches || reducedMotion.matches) return;
  element.addEventListener("pointermove", (event) => {
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    element.style.setProperty("--rx", `${(0.5 - y) * intensity}deg`);
    element.style.setProperty("--ry", `${(x - 0.5) * intensity}deg`);
    element.style.setProperty("--glare-x", `${x * 100}%`);
    element.style.setProperty("--glare-y", `${y * 100}%`);
  });
  element.addEventListener("pointerleave", () => {
    element.style.setProperty("--rx", "0deg");
    element.style.setProperty("--ry", "0deg");
    element.style.setProperty("--glare-x", "50%");
    element.style.setProperty("--glare-y", "50%");
  });
}

document.querySelectorAll("[data-tilt]").forEach((element) => bindTilt(element, 11));

function bindCardInteractions(scope = document) {
  scope.querySelectorAll("[data-tilt-card]").forEach((element) => bindTilt(element, 4));
  if (!(finePointer.matches && !reducedMotion.matches)) return;
  scope.querySelectorAll(".magnetic:not([data-magnetic-bound])").forEach((element) => {
    element.dataset.magneticBound = "true";
    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      element.style.transform = `translate3d(${x * 0.1}px, ${y * 0.12}px, 0)`;
    });
    element.addEventListener("pointerleave", () => {
      element.style.transform = "";
    });
  });
}
bindCardInteractions();

const canvas = document.querySelector("#hero-canvas");
const hero = document.querySelector(".hero");

if (canvas && hero) {
  const context = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let particles = [];
  let canvasFrame = 0;
  let heroVisible = true;
  const pointer = { x: -1000, y: -1000 };
  const glyphs = ["01", "{ }", "</>", "fn", "++", "AI"];

  function createParticles() {
    const count = Math.max(28, Math.min(78, Math.floor(width / 18)));
    particles = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      radius: Math.random() * 1.25 + 0.45,
      glyph: index % 13 === 0 ? glyphs[index % glyphs.length] : "",
    }));
  }

  function resizeCanvas() {
    const rect = hero.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    createParticles();
    drawCanvas();
  }

  function drawCanvas() {
    canvasFrame = 0;
    context.clearRect(0, 0, width, height);

    particles.forEach((particle, index) => {
      if (!reducedMotion.matches) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 150 && distance > 0) {
          particle.vx += (dx / distance) * 0.008;
          particle.vy += (dy / distance) * 0.008;
        }
        particle.vx *= 0.992;
        particle.vy *= 0.992;
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < -20) particle.x = width + 20;
        if (particle.x > width + 20) particle.x = -20;
        if (particle.y < -20) particle.y = height + 20;
        if (particle.y > height + 20) particle.y = -20;
      }

      for (let next = index + 1; next < particles.length; next += 1) {
        const other = particles[next];
        const dx = particle.x - other.x;
        const dy = particle.y - other.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 115) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(other.x, other.y);
          context.strokeStyle = `rgba(151, 224, 157, ${(1 - distance / 115) * 0.11})`;
          context.lineWidth = 0.6;
          context.stroke();
        }
      }

      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = index % 5 === 0 ? "rgba(120,228,206,.45)" : "rgba(200,247,109,.42)";
      context.fill();
      if (particle.glyph) {
        context.fillStyle = "rgba(151,180,157,.2)";
        context.font = "9px SFMono-Regular, Consolas, monospace";
        context.fillText(particle.glyph, particle.x + 8, particle.y - 8);
      }
    });

    if (heroVisible && !document.hidden && !reducedMotion.matches) {
      canvasFrame = requestAnimationFrame(drawCanvas);
    }
  }

  function requestCanvasFrame() {
    if (!canvasFrame) canvasFrame = requestAnimationFrame(drawCanvas);
  }

  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    pointer.x = -1000;
    pointer.y = -1000;
  });

  new ResizeObserver(resizeCanvas).observe(hero);
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    if (heroVisible) requestCanvasFrame();
    else if (canvasFrame) {
      cancelAnimationFrame(canvasFrame);
      canvasFrame = 0;
    }
  }).observe(hero);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && heroVisible) requestCanvasFrame();
  });
  resizeCanvas();
}

/* ---------- project data ---------- */
const OWNER_FALLBACK = "char518";
const MANIFEST_URL = new URL("../data/projects.json", document.baseURI).href;
const REPOS_CACHE_KEY = "char518.repos.v1";
const REPOS_TTL = 30 * 60 * 1000;
const LANG_COLORS = {
  rust: "#dea584",
  python: "#3572A5",
  swift: "#F05138",
  java: "#B07219",
  javascript: "#f1e05a",
  typescript: "#3178c6",
  vue: "#41B883",
  go: "#00ADD8",
  "c++": "#f34b7d",
  cpp: "#f34b7d",
  shell: "#89e051",
  html: "#e34c26",
  kotlin: "#A97BFF",
};

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[ch]));
const pad2 = (value) => String(value).padStart(2, "0");
const langSlug = (language) => String(language || "").toLowerCase().replace(/[^a-z+#]/g, "");
const langColor = (language) => LANG_COLORS[langSlug(language)] || "var(--accent)";

function relativeDay(iso) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const days = Math.floor((Date.now() - then) / 86400000);
  if (days <= 0) return "今天更新";
  if (days === 1) return "昨天更新";
  if (days < 30) return `${days} 天前更新`;
  if (days < 365) return `${Math.floor(days / 30)} 个月前更新`;
  return `${Math.floor(days / 365)} 年前更新`;
}

async function fetchJson(url, { timeout = 9000 } = {}) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`${url} -> HTTP ${response.status}`);
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

function readReposCache() {
  try {
    const raw = window.sessionStorage.getItem(REPOS_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (!cached || !Array.isArray(cached.data)) return null;
    if (Date.now() - cached.at > REPOS_TTL) return null;
    return cached;
  } catch {
    return null;
  }
}

function writeReposCache(owner, data) {
  try {
    window.sessionStorage.setItem(REPOS_CACHE_KEY, JSON.stringify({ owner, at: Date.now(), data }));
  } catch {
    /* storage may be unavailable in private mode */
  }
}

async function fetchRepos(owner) {
  const cached = readReposCache();
  if (cached && cached.owner === owner) return cached.data;
  const data = await fetchJson(`https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&sort=pushed`);
  writeReposCache(owner, data);
  return data;
}

function normalizeRepos(repos, exclude) {
  const skip = new Set(exclude.map((name) => name.toLowerCase()));
  return repos.filter((repo) => repo && !repo.fork && !skip.has(String(repo.name).toLowerCase()));
}

/* ---------- card templates ---------- */
function windowBar(label, badge) {
  return `<div class="mini-window-bar"><div><i></i><i></i><i></i></div><span>${esc(label)}</span><b>${esc(badge || "⌘ K")}</b></div>`;
}

function highlightCode(line) {
  const keywords = /\b(from|import|await|def|return|class|async|const|let|func)\b/g;
  return esc(line)
    .replace(/(&quot;[^&]*?&quot;)/g, '<span class="code-green">$1</span>')
    .replace(keywords, '<span class="code-purple">$1</span>');
}

const DEFAULT_CODE = [
  "from fastapi import FastAPI",
  "from java_dev import Curiosity",
  "",
  "app = FastAPI()",
  'mind = Curiosity("infinite")',
  'await mind.build("AI")',
];

function visualHtml(project) {
  const visual = project.visual || {};
  const label = visual.window || `${String(project.title || "project").toLowerCase()} / workspace`;

  if (project.art === "db") {
    const rows = visual.rows || [["001", project.title || "project", "RUNNING"], ["002", "SCHEMA", "READY"]];
    return `<div class="project-visual" aria-hidden="true">
      ${windowBar(label, visual.badge)}
      <div class="db-layout">
        <div class="db-sidebar"><span class="active">DB</span><span>SQL</span><span>AI</span><i></i><small>${esc(visual.sources || rows.length)}<br>SOURCES</small></div>
        <div class="db-main">
          <div class="sql-line"><span>SELECT</span> * FROM possibilities <span>WHERE</span> useful = <b>true</b>;</div>
          <div class="db-row db-head"><span>id</span><span>project</span><span>status</span></div>
          ${rows.map((row) => `<div class="db-row"><span>${esc(row[0])}</span><span>${esc(row[1])}</span><b>${esc(row[2])}</b></div>`).join("")}
          <div class="db-scan"></div>
        </div>
      </div>
    </div>`;
  }

  if (project.art === "code") {
    const lines = visual.lines || DEFAULT_CODE;
    return `<div class="project-visual" aria-hidden="true">
      ${windowBar(label, visual.badge || "08H")}
      <div class="code-lines">
        ${lines.map((line, index) => `<p><i>${pad2(index + 1)}</i>${highlightCode(line) || "&nbsp;"}${index === lines.length - 1 ? '<span class="typing-block"></span>' : ""}</p>`).join("")}
      </div>
      <div class="course-progress"><span><i></i></span><b>${esc(visual.progress || "JAVA → PYTHON → AI")}</b></div>
    </div>`;
  }

  if (project.art === "menubar") {
    const tools = visual.tools || (project.tags || []).slice(0, 3).map((tag) => ["⌘", tag, ""]);
    return `<div class="project-visual mac-ui" aria-hidden="true">
      <div class="mac-menu"><strong>●</strong><span>${esc(visual.app || project.title || "app")}</span><span>${esc(visual.menuTab || (tools[0] ? tools[0][1] : "Tools"))}</span><b>${esc(visual.clock || "10:08")}</b></div>
      <div class="menu-popover">
        <div class="popover-head"><span>${esc(visual.popoverLabel || "YOUR MENU BAR TOOLBOX")}</span><b>⌘</b></div>
        ${tools.map((tool) => `<div class="tool-row"><i>${esc(tool[0])}</i><span>${esc(tool[1])}${tool[2] ? `<small>${esc(tool[2])}</small>` : ""}</span><b>›</b></div>`).join("")}
      </div>
    </div>`;
  }

  if (project.art === "rpc") {
    return `<div class="project-visual rpc-ui" aria-hidden="true">
      <div class="rpc-grid"></div>
      <div class="rpc-node"><small>01 / CALLER</small><strong>${esc(visual.caller || "CLIENT")}</strong><span>${esc(visual.callerCode || "invoke(request)")}</span></div>
      <div class="rpc-connection"><span>${esc(visual.link || "REQUEST")}</span><div><i></i><b></b></div><small>${esc(visual.linkNote || "NETWORK / RPC")}</small></div>
      <div class="rpc-node rpc-server"><small>02 / PROVIDER</small><strong>${esc(visual.server || "SERVER")}</strong><span>${esc(visual.serverCode || "return(response)")}</span></div>
      <div class="rpc-log"><span>${esc(visual.logStatus || "200 OK")}</span> · ${esc(visual.logNote || "12ms · connection established")}</div>
    </div>`;
  }

  if (project.art === "rag") {
    const chunks = visual.chunks || [["retriever", 90], ["reranker", 70], ["citation", 50]];
    return `<div class="project-visual rag-ui" aria-hidden="true">
      ${windowBar(label, visual.badge || "RAG")}
      <div class="rag-body">
        <p class="rag-query"><i>Q</i>${esc(visual.query || "检索一个问题")}</p>
        <div class="rag-chunks">
          ${chunks.map((chunk) => `<div class="rag-chunk"><span>${esc(chunk[0])}</span><b style="--rel:${clamp(Number(chunk[1]) || 0, 0, 100)}%"></b><em>${esc(chunk[1])}</em></div>`).join("")}
        </div>
        <p class="rag-answer"><i>A</i>${esc(visual.answer || "带引用的答案")}<small>${esc(visual.citations || "引用 [1][2]")}</small></p>
      </div>
    </div>`;
  }

  const glyph = String(project.title || "REPO").replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "RE";
  return `<div class="project-visual generic-ui" aria-hidden="true">
    ${windowBar(label, visual.badge || esc(project.language || "REPO"))}
    <div class="generic-body"><span class="generic-mark">${esc(glyph)}</span><div class="art-grid"></div></div>
  </div>`;
}

function cardSize(index, total) {
  if (total % 2 === 1 && index === total - 1) return "project-card-full";
  const wideFirst = Math.floor(index / 2) % 2 === 0;
  return (index % 2 === 0) === wideFirst ? "project-card-wide" : "";
}

function linksHtml(project) {
  const links = project.links && project.links.length
    ? project.links
    : [{ label: "查看项目", url: `https://github.com/${project.owner || OWNER_FALLBACK}/${project.repo}` }];
  return `<div class="project-links">${links.map((link) => `<a${link.secondary ? ' class="project-link-secondary"' : ""} href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)} <span aria-hidden="true">↗</span></a>`).join("")}</div>`;
}

function gridCardHtml(project, index, total) {
  const tags = project.tags && project.tags.length
    ? `<ul class="project-tags" aria-label="项目技术">${project.tags.map((tag) => `<li>${esc(tag)}</li>`).join("")}</ul>`
    : "";
  const language = project.language
    ? `<span class="project-language language-${esc(langSlug(project.language))}" style="--lang-color:${esc(langColor(project.language))}"><i aria-hidden="true"></i>${esc(project.language)}</span>`
    : "";
  return `<article class="project-card ${cardSize(index, total)} reveal" data-tilt-card>
    <span class="project-number" aria-hidden="true">${pad2(index + 1)}</span>
    <div class="project-meta"><span>P/${pad2(index + 1)} · ${esc(project.kind || "PROJECT")}</span><span class="project-meta-right"><span class="project-stars" data-stars="${esc(project.repo || project.title)}" hidden></span>${language}</span></div>
    ${visualHtml(project)}
    <h3>${esc(project.title)}</h3>
    ${project.tagline ? `<p class="project-tagline">${esc(project.tagline)}</p>` : ""}
    ${project.summary ? `<p class="project-description">${esc(project.summary)}</p>` : ""}
    ${tags}
    ${linksHtml(project)}
  </article>`;
}

function orbitArtHtml(project) {
  const visual = project.visual || {};
  if (project.art === "code") {
    return `<div class="art-code">${(visual.orbitLines || ["Java → Python", "→ AI / RAG"]).map((line) => esc(line)).join("<br>")}</div>`;
  }
  if (project.art === "menubar") {
    const pills = (project.orbit && project.orbit.pills) || (project.tags || ["Toolbox"]).slice(0, 3);
    return `<div class="art-pills">${pills.map((pill) => `<i>${esc(pill)}</i>`).join("")}</div>`;
  }
  if (project.art === "rpc") {
    return `<div class="art-nodes"><i>${esc(visual.caller || "CLIENT")}</i><b>→</b><i>${esc(visual.server || "SERVER")}</i></div>`;
  }
  if (project.art === "rag") {
    const chunks = (visual.chunks || [["retriever", 90], ["reranker", 70]]).slice(0, 3);
    return `<div class="art-rag">${chunks.map((chunk) => `<i style="--rel:${clamp(Number(chunk[1]) || 0, 0, 100)}%"><b>${esc(chunk[0])}</b></i>`).join("")}</div>`;
  }
  return '<div class="art-grid"></div>';
}

function orbitCardHtml(project, index, total) {
  const orbit = project.orbit || {};
  const url = (project.links && project.links[0] && project.links[0].url) || `https://github.com/${project.owner || OWNER_FALLBACK}/${project.repo}`;
  const accent = project.accent || "var(--accent)";
  const mark = orbit.mark || String(project.title || "PROJECT").toUpperCase().slice(0, 10);
  return `<a class="orbit-card" data-orbit-card style="--card-accent:${esc(accent)}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
    <div class="orbit-card-art"><span>${esc(orbit.kicker || project.language || "P")}</span><strong${mark.length > 8 ? ' class="is-tight"' : ""}>${esc(mark)}</strong>${orbitArtHtml(project)}${orbit.glyph ? `<i>${esc(orbit.glyph)}</i>` : ""}</div>
    <div class="orbit-card-meta"><span>${pad2(index + 1)} / ${pad2(total)}</span><span>${esc(project.kind || "PROJECT")}</span></div>
    <h3>${esc(project.title)}</h3><p>${esc(orbit.note || project.tagline || "")}</p>
    <span class="orbit-open-link">${esc(orbit.cta || "OPEN PROJECT ↗")}</span>
  </a>`;
}

function featuredFromRepos(repos) {
  return repos
    .filter((repo) => repo.pushed_at && (repo.stargazers_count > 0 || repo.description))
    .slice(0, 4)
    .map((repo) => ({
      repo: repo.name,
      title: repo.name,
      kind: "PROJECT",
      language: repo.language,
      accent: langColor(repo.language),
      art: "generic",
      summary: repo.description,
      orbit: { kicker: (repo.language || "REPO").toUpperCase(), mark: repo.name.toUpperCase().slice(0, 10), cta: "OPEN PROJECT ↗" },
      links: [{ label: "查看项目", url: repo.html_url }],
    }));
}

/* ---------- rendering ---------- */
const orbitHost = document.querySelector("#orbit-cards");
const orbitLoading = document.querySelector("#orbit-loading");
const gridHost = document.querySelector("#project-grid");
const gridLoading = document.querySelector("#grid-loading");
const featuredCount = document.querySelector("#featured-count");
const orbitTotal = document.querySelector("#orbit-total");
const repoList = document.querySelector("#repo-list");
const repoCount = document.querySelector("#repo-count");
const repoNote = document.querySelector("#repo-note");
const repoStream = document.querySelector("#repo-stream");

function renderFeatured(projects) {
  if (!projects.length) return;
  if (orbitLoading) orbitLoading.hidden = true;
  if (gridLoading) gridLoading.hidden = true;
  orbitHost.insertAdjacentHTML("beforeend", projects.map((project, index) => orbitCardHtml(project, index, projects.length)).join(""));
  gridHost.insertAdjacentHTML("beforeend", projects.map((project, index) => gridCardHtml(project, index, projects.length)).join(""));
  if (featuredCount) featuredCount.textContent = String(projects.length);
  if (orbitTotal) orbitTotal.textContent = pad2(projects.length);
  activateReveals(gridHost);
  bindCardInteractions(gridHost);
  initOrbit();
  updateScrollEffects();
}

function renderFeaturedUnavailable() {
  if (orbitLoading) orbitLoading.textContent = "PROJECT INDEX OFFLINE";
  if (gridLoading) {
    gridLoading.className = "grid-loading is-error";
    gridLoading.innerHTML = '项目清单暂时读不出来。<a href="https://github.com/char518" target="_blank" rel="noopener noreferrer">去 GitHub 看全部仓库 ↗</a>';
  }
}

function renderRepoStream(owner, repos, featuredNames) {
  const limit = 8;
  const known = new Set(featuredNames);
  const rest = repos.filter((repo) => !known.has(String(repo.name).toLowerCase()));
  const ordered = rest
    .slice()
    .sort((a, b) => (b.stargazers_count - a.stargazers_count) || new Date(b.pushed_at) - new Date(a.pushed_at));
  const shown = ordered.slice(0, limit);

  repoCount.textContent = `${repos.length} 个公开仓库`;
  if (!shown.length) {
    repoStream.hidden = true;
    return;
  }
  repoList.innerHTML = shown.map((repo) => repoItemHtml(repo)).join("");
  repoNote.textContent = `共 ${repos.length} 个公开仓库，这里按 star 与更新时间取前 ${shown.length} 个${ordered.length > shown.length ? "；其余在 GitHub" : ""}。`;

  const stats = new Map(repos.map((repo) => [String(repo.name).toLowerCase(), repo]));
  document.querySelectorAll("[data-stars]").forEach((node) => {
    const repo = stats.get(node.dataset.stars.toLowerCase());
    if (!repo) return;
    const parts = [];
    if (repo.stargazers_count) parts.push(`★ ${repo.stargazers_count}`);
    const updated = relativeDay(repo.pushed_at);
    if (updated) parts.push(updated);
    if (parts.length) {
      node.textContent = parts.join(" · ");
      node.hidden = false;
    }
  });
}

function repoItemHtml(repo) {
  const updated = relativeDay(repo.pushed_at);
  const language = repo.language
    ? `<span class="repo-lang" style="--lang-color:${esc(langColor(repo.language))}"><i aria-hidden="true"></i>${esc(repo.language)}</span>`
    : "";
  return `<li><a class="repo-item" href="${esc(repo.html_url)}" target="_blank" rel="noopener noreferrer">
    <span class="repo-item-top"><span class="repo-name">${esc(repo.name)}</span>${repo.stargazers_count ? `<span class="repo-star">★ ${repo.stargazers_count}</span>` : ""}</span>
    <p class="repo-desc">${esc(repo.description || "（这个仓库还没有写简介）")}</p>
    <span class="repo-item-meta">${language}${updated ? `<span class="repo-updated">${esc(updated)}</span>` : ""}</span>
  </a></li>`;
}

function renderRepoSkeletons() {
  repoList.innerHTML = Array.from({ length: 4 }, () => '<li class="repo-item is-skeleton" aria-hidden="true"><span></span><p></p><p></p></li>').join("");
}

function renderRepoOffline() {
  repoStream.classList.add("is-offline");
  repoCount.textContent = "GITHUB 暂时不可达";
  repoList.innerHTML = '<li class="repo-offline">连不上 GitHub API（可能是访问频率用完了）。<a href="https://github.com/char518?tab=repositories" target="_blank" rel="noopener noreferrer">直接看 GitHub ↗</a></li>';
  repoNote.hidden = true;
}

async function bootProjects() {
  renderRepoSkeletons();
  let config = null;
  try {
    config = await fetchJson(MANIFEST_URL);
    if (!config || !Array.isArray(config.featured) || !config.featured.length) throw new Error("projects.json has no featured list");
  } catch (error) {
    console.warn("[projects] manifest failed:", error);
  }

  let repos = [];
  let reposOk = false;
  try {
    repos = normalizeRepos(await fetchRepos((config && config.owner) || OWNER_FALLBACK), (config && config.stream && config.stream.exclude) || ["char518.github.io"]);
    reposOk = true;
  } catch (error) {
    console.warn("[projects] github api failed:", error);
  }

  if (!config) {
    if (!reposOk) {
      renderFeaturedUnavailable();
      renderRepoOffline();
      return;
    }
    const derived = featuredFromRepos(repos);
    renderFeatured(derived);
    syncTerminalCommands(derived);
    renderRepoStream((config && config.owner) || OWNER_FALLBACK, repos, derived.map((project) => String(project.repo).toLowerCase()));
    return;
  }

  renderFeatured(config.featured);
  syncTerminalCommands(config.featured);
  if (reposOk) {
    renderRepoStream(config.owner || OWNER_FALLBACK, repos, config.featured.map((project) => String(project.repo).toLowerCase()));
  } else {
    renderRepoOffline();
  }
}

/* ---------- terminal ---------- */
const output = document.querySelector("#terminal-output");
const form = document.querySelector("#terminal-form");
const input = document.querySelector("#terminal-command");
const commands = {
  help: "可用命令：whoami · projects · repos · stack · now · contact · pet · feed · clear",
  whoami: "Charlie Green\nJava 后端工程师，正在探索 AI 应用与独立开发。",
  projects: "LuxBase · charl 知识工作台 · 8 小时 Python 速成课 · charl · charlrpc",
  repos: "正在从 GitHub 读取……",
  stack: "Java · Spring · Python · LLM · RAG · Rust · SwiftUI",
  now: "把工程经验带进 AI 应用；做真正好用的工具；持续分享可复现的知识。",
  contact: "GitHub: https://github.com/char518",
  pet: (args) => petCommand(args),
  feed: (args) => petCommand(["feed", ...args]),
};

function petCommand(args) {
  if (!window.Pet) return "桌宠还在路上：pet.js 没有加载。";
  if (!window.Pet.available && window.Pet.reason !== "loading") {
    return `桌宠这次没能醒来：${window.Pet.reason}\nLive2D 的库和模型都从 CDN 加载，离线或被墙时她会缺席。`;
  }
  return window.Pet.run(args);
}

function syncTerminalCommands(projects) {
  commands.projects = projects.map((project, index) => `${project.title} — ${project.tagline || project.summary || "see GitHub"}`).join("\n");
  commands.repos = `${projects.length} 个精选项目，完整列表见首页底部「LIVE FROM GITHUB」或 github.com/${OWNER_FALLBACK}`;
}

function printLine(text, className = "") {
  const line = document.createElement("p");
  line.textContent = text;
  if (className) line.className = className;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function runCommand(rawCommand) {
  const parts = rawCommand.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const command = parts[0];
  if (!command) return;
  if (command === "clear") {
    output.replaceChildren();
    return;
  }
  printLine(`char518@dev ~ % ${rawCommand.trim()}`, "terminal-command");
  const handler = commands[command];
  if (typeof handler === "function") printLine(handler(parts.slice(1)), "terminal-muted");
  else if (handler) printLine(handler, "terminal-muted");
  else printLine(`zsh: command not found: ${command}\n输入 help 查看可用命令。`, "terminal-muted");
  window.Pet?.react?.("command", command);
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runCommand(input.value);
    input.value = "";
  });
}
document.querySelectorAll("[data-command]").forEach((button) => {
  button.addEventListener("click", () => runCommand(button.dataset.command));
});

const copyButton = document.querySelector("#copy-github");
const copyStatus = document.querySelector("#copy-status");
if (copyButton) {
  copyButton.addEventListener("click", async () => {
    const url = "https://github.com/char518";
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(url);
      copyButton.textContent = "已复制";
      copyStatus.textContent = url;
    } catch {
      copyStatus.textContent = `请手动复制：${url}`;
    }
  });
}

document.querySelector("#current-year").textContent = new Date().getFullYear();

/* ---------- orbit ---------- */
const orbitScene = document.querySelector("#orbit-scene");
const universeSticky = document.querySelector(".universe-sticky");
const orbitPause = document.querySelector("#orbit-pause");
const orbitCounter = document.querySelector("#orbit-counter");
const orbitCenter = document.querySelector(".orbit-center");
let orbitCards = [];
let step = 0;
let rotation = 0;
let targetRotation = 0;
let orbitFrame = 0;
let lastFrameTime = 0;
let userPaused = reducedMotion.matches;
let hoverPaused = false;
let universeVisible = false;
let dragState = null;
let suppressOrbitClick = false;
let frontIndex = -1;
let autoResumeAt = 0;
let orbitMetrics = null;
let orbitBound = false;

function measureOrbit() {
  if (!orbitCards.length) return;
  const rect = orbitScene.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return;
  const compact = rect.width < 600;
  const radiusX = Math.min(rect.width * (compact ? 0.32 : 0.36), compact ? 310 : 900);
  const radiusY = Math.min(rect.height * (compact ? 0.14 : 0.17), compact ? 95 : 130);
  const baseFrontScale = compact ? 1.05 : 1.09;
  const maxCardHeight = Math.max(...orbitCards.map((card) => card.offsetHeight));
  const perspectiveBoost = 1200 / (1200 - 180);
  const heightScale = Math.min(1, (rect.height * 0.52) / (maxCardHeight * baseFrontScale * perspectiveBoost));
  const projectedFrontHeight = maxCardHeight * baseFrontScale * heightScale * perspectiveBoost;
  const baseY = rect.height - 24 - projectedFrontHeight / 2 - rect.height / 2 - radiusY;
  const frontTop = rect.height - 24 - projectedFrontHeight;
  const centerHeight = orbitCenter.offsetHeight;
  const preferredCenter = rect.height * (compact ? 0.36 : 0.42);
  const fittedCenter = frontTop - 24 - centerHeight / 2;
  const centerTop = Math.max(86, Math.min(preferredCenter, fittedCenter));
  orbitScene.style.setProperty("--orbit-center-top", `${centerTop}px`);
  orbitMetrics = {
    radiusX,
    radiusY,
    baseY,
    baseScale: compact ? 0.62 : 0.67,
    depthScale: compact ? 0.43 : 0.42,
    heightScale,
  };
  renderOrbit();

  const displayRotation = rotation - universeProgress * step;
  const activeCard = orbitCards[frontIndex] || orbitCards[0];
  if (!activeCard) return;
  const activeDepth = (Math.cos(displayRotation + frontIndex * step) + 1) / 2;
  const activePerspective = 1200 / (1200 - activeDepth * 180);
  const currentBottom = activeCard.getBoundingClientRect().bottom;
  const desiredBottom = rect.bottom - 40;
  orbitMetrics.baseY -= (currentBottom - desiredBottom) / activePerspective;
  renderOrbit();

  const actualFrontTop = activeCard.getBoundingClientRect().top - rect.top;
  const correctedCenter = Math.min(preferredCenter, actualFrontTop - 24 - centerHeight / 2);
  orbitScene.style.setProperty("--orbit-center-top", `${Math.max(86, correctedCenter)}px`);
}

function renderOrbit() {
  if (!orbitMetrics || !orbitCards.length) return;
  const displayRotation = rotation - universeProgress * step;
  const { radiusX, radiusY, baseY, baseScale, depthScale, heightScale } = orbitMetrics;

  orbitCards.forEach((card, index) => {
    const angle = displayRotation + index * step;
    const depth = (Math.cos(angle) + 1) / 2;
    const x = Math.sin(angle) * radiusX;
    const y = Math.cos(angle) * radiusY + baseY;
    const scale = (baseScale + depth * depthScale) * heightScale;
    card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${(depth * 180).toFixed(2)}px) scale(${scale.toFixed(4)})`;
    card.style.opacity = (0.35 + depth * 0.65).toFixed(3);
    const depthLevel = Math.round(depth * 20) * 5;
    if (card.depthLevel !== depthLevel) {
      card.style.zIndex = String(depthLevel);
      card.depthLevel = depthLevel;
    }
  });

  const nextFront = ((Math.round(-displayRotation / step) % orbitCards.length) + orbitCards.length) % orbitCards.length;
  if (nextFront !== frontIndex) {
    frontIndex = nextFront;
    orbitCards.forEach((card, index) => {
      card.classList.toggle("is-front", index === frontIndex);
      if (index === frontIndex) card.setAttribute("aria-current", "true");
      else card.removeAttribute("aria-current");
    });
    orbitCounter.textContent = `${String(frontIndex + 1).padStart(2, "0")} / ${String(orbitCards.length).padStart(2, "0")}`;
  }
}

function animateOrbit(time) {
  const elapsed = lastFrameTime ? Math.min(time - lastFrameTime, 40) : 16;
  lastFrameTime = time;
  if (!userPaused && !hoverPaused && !dragState && time >= autoResumeAt && !document.hidden) {
    targetRotation += elapsed * 0.000085;
  }
  const damping = 1 - Math.exp(-elapsed * 0.012);
  rotation += (targetRotation - rotation) * damping;
  renderOrbit();
  if (universeVisible && !document.hidden) orbitFrame = requestAnimationFrame(animateOrbit);
  else orbitFrame = 0;
}

function startOrbit() {
  renderOrbit();
  if (!reducedMotion.matches && universeVisible && !orbitFrame) {
    lastFrameTime = 0;
    orbitFrame = requestAnimationFrame(animateOrbit);
  }
}

function stopOrbit() {
  if (orbitFrame) cancelAnimationFrame(orbitFrame);
  orbitFrame = 0;
  lastFrameTime = 0;
}

function updatePauseControl() {
  orbitPause.setAttribute("aria-pressed", String(userPaused));
  orbitPause.querySelector(".pause-icon").textContent = userPaused ? "▶" : "Ⅱ";
  orbitPause.querySelector("span:last-child").textContent = userPaused ? "继续旋转" : "暂停旋转";
}

function rotateOrbit(direction) {
  targetRotation += direction * step;
  autoResumeAt = performance.now() + 1800;
  if (reducedMotion.matches) {
    rotation = targetRotation;
    renderOrbit();
  }
}

function finishOrbitDrag(event) {
  if (!dragState) return;
  if (dragState.dragged) {
    suppressOrbitClick = true;
    const inertia = clamp(dragState.velocity * 140, -step * 0.65, step * 0.65);
    targetRotation += inertia;
    targetRotation = Math.round(targetRotation / step) * step;
    autoResumeAt = performance.now() + 1800;
    if (reducedMotion.matches) rotation = targetRotation;
  }
  if (orbitScene.hasPointerCapture(event.pointerId)) orbitScene.releasePointerCapture(event.pointerId);
  dragState = null;
  orbitScene.classList.remove("is-dragging");
  renderOrbit();
  window.setTimeout(() => {
    suppressOrbitClick = false;
  }, 0);
}

function initOrbit() {
  orbitCards = [...document.querySelectorAll("[data-orbit-card]")];
  if (!orbitCards.length) return;
  step = (Math.PI * 2) / orbitCards.length;
  frontIndex = -1;
  orbitCounter.textContent = `01 / ${String(orbitCards.length).padStart(2, "0")}`;

  if (reducedMotion.matches) {
    orbitPause.disabled = true;
    orbitPause.querySelector(".pause-icon").textContent = "—";
    orbitPause.querySelector("span:last-child").textContent = "减少动态";
  } else {
    updatePauseControl();
  }

  if (!orbitBound) {
    orbitBound = true;
    new IntersectionObserver(([entry]) => {
      universeVisible = entry.isIntersecting;
      const universeActive = entry.isIntersecting && entry.intersectionRatio >= 0.55;
      document.body.classList.toggle("universe-active", universeActive);
      document.querySelector(".site-header").inert = universeActive;
      if (universeVisible) startOrbit();
      else stopOrbit();
    }, { threshold: [0, 0.55, 0.8] }).observe(universeSticky);

    orbitPause.addEventListener("click", () => {
      userPaused = !userPaused;
      autoResumeAt = performance.now() + 500;
      updatePauseControl();
    });
    orbitScene.addEventListener("pointerenter", () => {
      if (finePointer.matches) hoverPaused = true;
    });
    orbitScene.addEventListener("pointerleave", () => {
      hoverPaused = false;
      autoResumeAt = performance.now() + 500;
    });
    document.querySelector("#orbit-prev").addEventListener("click", () => rotateOrbit(1));
    document.querySelector("#orbit-next").addEventListener("click", () => rotateOrbit(-1));

    orbitScene.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      dragState = {
        x: event.clientX,
        lastX: event.clientX,
        lastTime: performance.now(),
        velocity: 0,
        rotation: targetRotation,
        dragged: false,
        pointerId: event.pointerId,
      };
    });
    orbitScene.addEventListener("pointermove", (event) => {
      if (!dragState) return;
      const distance = event.clientX - dragState.x;
      if (Math.abs(distance) > 5) dragState.dragged = true;
      if (!dragState.dragged) return;
      if (!orbitScene.hasPointerCapture(dragState.pointerId)) orbitScene.setPointerCapture(dragState.pointerId);
      event.preventDefault();
      orbitScene.classList.add("is-dragging");
      const now = performance.now();
      const elapsed = Math.max(8, now - dragState.lastTime);
      dragState.velocity = (event.clientX - dragState.lastX) * 0.005 / elapsed;
      dragState.lastX = event.clientX;
      dragState.lastTime = now;
      targetRotation = dragState.rotation + distance * 0.005;
      if (reducedMotion.matches) {
        rotation = targetRotation;
        renderOrbit();
      }
    });
    orbitScene.addEventListener("pointerup", finishOrbitDrag);
    orbitScene.addEventListener("pointercancel", finishOrbitDrag);
    universeSticky.addEventListener("click", (event) => {
      if (suppressOrbitClick) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && universeVisible) startOrbit();
    });
  }

  document.fonts.ready.then(() => measureOrbit());
  measureOrbit();
  startOrbit();
}

/* Registered before the data arrives so a viewport change during load still re-measures the ring. */
new ResizeObserver(() => {
  measureOrbit();
  updateScrollEffects();
}).observe(orbitScene);

bootProjects();
