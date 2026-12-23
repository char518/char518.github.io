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

const revealItems = document.querySelectorAll(".reveal");
if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
  revealItems.forEach((item) => revealObserver.observe(item));
}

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
document.querySelectorAll("[data-tilt-card]").forEach((element) => bindTilt(element, 4));

if (finePointer.matches && !reducedMotion.matches) {
  document.querySelectorAll(".magnetic").forEach((element) => {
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

const output = document.querySelector("#terminal-output");
const form = document.querySelector("#terminal-form");
const input = document.querySelector("#terminal-command");
const commands = {
  help: "可用命令：whoami · projects · stack · now · contact · clear",
  whoami: "Charlie Green\nJava 后端工程师，正在探索 AI 应用与独立开发。",
  projects: "LuxBase — 开源数据库工作台\npython-1day-for-java-devs — 8 小时 Python 速成课\ncharl — macOS 菜单栏工具箱\ncharlrpc — Java RPC 实践",
  stack: "Java · Spring · Python · LLM · RAG · Rust · SwiftUI",
  now: "把工程经验带进 AI 应用；做真正好用的工具；持续分享可复现的知识。",
  contact: "GitHub: https://github.com/char518",
};

function printLine(text, className = "") {
  const line = document.createElement("p");
  line.textContent = text;
  if (className) line.className = className;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function runCommand(rawCommand) {
  const command = rawCommand.trim().toLowerCase();
  if (!command) return;
  if (command === "clear") {
    output.replaceChildren();
    return;
  }
  printLine(`char518@dev ~ % ${command}`, "terminal-command");
  if (commands[command]) printLine(commands[command], command === "contact" ? "" : "terminal-muted");
  else printLine(`zsh: command not found: ${command}\n输入 help 查看可用命令。`, "terminal-muted");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  runCommand(input.value);
  input.value = "";
});
document.querySelectorAll("[data-command]").forEach((button) => {
  button.addEventListener("click", () => runCommand(button.dataset.command));
});

const copyButton = document.querySelector("#copy-github");
const copyStatus = document.querySelector("#copy-status");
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

document.querySelector("#current-year").textContent = new Date().getFullYear();

const orbitScene = document.querySelector("#orbit-scene");
const universeSticky = document.querySelector(".universe-sticky");
const orbitCards = [...document.querySelectorAll("[data-orbit-card]")];
const orbitPause = document.querySelector("#orbit-pause");
const orbitCounter = document.querySelector("#orbit-counter");
const orbitCenter = document.querySelector(".orbit-center");
const step = (Math.PI * 2) / orbitCards.length;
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

function measureOrbit() {
  const rect = orbitScene.getBoundingClientRect();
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
  const activeCard = orbitCards[frontIndex];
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
  if (!orbitMetrics) return;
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

if (reducedMotion.matches) {
  orbitPause.disabled = true;
  orbitPause.querySelector(".pause-icon").textContent = "—";
  orbitPause.querySelector("span:last-child").textContent = "减少动态";
} else {
  updatePauseControl();
}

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

function rotateOrbit(direction) {
  targetRotation += direction * step;
  autoResumeAt = performance.now() + 1800;
  if (reducedMotion.matches) {
    rotation = targetRotation;
    renderOrbit();
  }
}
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
orbitScene.addEventListener("pointerup", finishOrbitDrag);
orbitScene.addEventListener("pointercancel", finishOrbitDrag);
universeSticky.addEventListener("click", (event) => {
  if (suppressOrbitClick) {
    event.preventDefault();
    event.stopPropagation();
  }
}, true);

new ResizeObserver(() => {
  measureOrbit();
  updateScrollEffects();
}).observe(orbitScene);
document.fonts.ready.then(measureOrbit);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && universeVisible) startOrbit();
});
measureOrbit();
