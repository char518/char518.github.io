/*
 * Desk companion: Live2D "Mao", mounted with oh-my-live2d (MIT).
 *
 * Nothing third-party is vendored here. The proprietary Cubism core ships inside the
 * oh-my-live2d npm bundle, and the model is referenced from Live2D's own sample
 * repository, so this repo redistributes neither of them. See assets/LIVE2D-NOTICE.md.
 *
 * The public surface (window.Pet) is unchanged from the 3D version so the terminal
 * commands in portfolio.js keep working.
 */

const OML_URL = "https://cdn.jsdelivr.net/npm/oh-my-live2d@0.19.3/dist/index.js";
const MAO_URL = "https://cdn.jsdelivr.net/gh/Live2D/CubismWebSamples@5-r.6/Samples/Resources/Mao/Mao.model3.json";
const STORE_KEY = "char518.pet.v1";
const NAME = "薇薇";

const STAGE = { width: "300px", height: "300px", right: "18px", bottom: "74px" };
const STAGE_MOBILE = { width: "216px", height: "216px", right: "10px", bottom: "60px" };
const ACCENT = "#c8f76d";

/*
 * Tips, menus and the status bar are inline-styled by the library (Object.assign on
 * element.style), so their look has to go through the options object; only the stage and
 * the canvas can be styled from pet.css.
 */
const TIPS = {
  top: "-14px",
  left: "50%",
  width: "auto",
  minWidth: "0px",
  minHeight: "0px",
  maxWidth: "268px",
  padding: "9px 12px",
  fontSize: "13px",
  fontWeight: "400",
  lineHeight: "1.6",
  letterSpacing: "0.01em",
  borderRadius: "14px 14px 4px 14px",
  border: "1px solid rgba(226, 239, 228, 0.2)",
  color: "#eef4ec",
  backgroundColor: "rgba(7, 10, 9, 0.94)",
  boxShadow: "0 16px 34px rgba(0, 0, 0, 0.5)",
  backdropFilter: "blur(8px)",
  filter: "none",
  zIndex: "9999",
};

const TIPS_MOBILE = { ...TIPS, maxWidth: "206px", fontSize: "12px", padding: "8px 10px" };

/* The menu rail sits beside her shoulder; the stock 10% puts it over the hem of the dress. */
const MENU_BAR = { bottom: "22%" };

const MENU_ITEM = {
  width: "28px",
  height: "28px",
  fontSize: "13px",
  border: "1px solid rgba(226, 239, 228, 0.16)",
  borderRadius: "999px",
  color: ACCENT,
  backgroundColor: "rgba(9, 13, 11, 0.86)",
  backdropFilter: "blur(6px)",
};

const FOODS = {
  coffee: { emoji: "☕", satiety: 8, mood: 14, line: "谢了，这杯下去我能再看三屏日志。" },
  tea: { emoji: "🍵", satiety: 6, mood: 10, line: "温的，刚好。" },
  ramen: { emoji: "🍜", satiety: 30, mood: 16, line: "加蛋！今天最有动力的一天。", treat: true },
  cookie: { emoji: "🍪", satiety: 18, mood: 12, line: "咔嚓。……你还藏了几块？" },
  cake: { emoji: "🍰", satiety: 24, mood: 22, line: "这也太犯规了，我最爱这个。", treat: true },
  apple: { emoji: "🍎", satiety: 14, mood: 6, line: "健康系，我喜欢。" },
  rice: { emoji: "🍚", satiety: 26, mood: 8, line: "一碗白饭，踏实。" },
  knowledge: { emoji: "📚", satiety: 4, mood: 26, line: "新知识！这个比零食还顶。", treat: true },
  star: { emoji: "⭐", satiety: 2, mood: 30, line: "你从哪儿摘到的这个？", treat: true },
  bug: { emoji: "🪳", satiety: -10, mood: -24, line: "等一下——这个不行，拿走！", bad: true },
};

/*
 * oh-my-live2d fires a time-of-day greeting every time the stage slides in, and it renders
 * whatever the bucket holds — an empty message object puts the literal text "undefined" in
 * the bubble, so all eight buckets are filled from here.
 */
const WELCOME = {
  daybreak: "这个点还在？我也陪你熬一会儿。",
  morning: "早上好，先看一眼昨天的 CI 红了没。",
  noon: "中午了，去吃点东西，我帮你看着页面。",
  afternoon: "下午最容易犯困，feed coffee 试试？",
  dusk: "傍晚了，今天有没有推进一点点？",
  night: "晚上好，今天过得怎么样呢？",
  lateNight: "还在写？记得留点明天能修的坑。",
  weeHours: "这么晚还不睡，明天的 bug 会翻倍哦。",
};

const LINES = {
  hello: ["嗨，你来了。", "又见面了，今天写点什么？", "我在的，随时可以打扰。"],
  hungry: ["有点饿了……feed ramen 试试？", "肚子空空，代码都会变慢。", "咖啡也行，我不挑。"],
  blue: ["心情一般，陪我聊两句？", "有点无聊，输入 pet 看看我能干嘛。"],
  sunny: ["今天状态超好！", "嘿嘿，感觉什么 bug 都能修掉。", "要不要一起把新项目推上去？"],
  calm: ["我在旁边待着，不打扰你。", "需要我的时候输入 pet。", "这个页面的项目我背得比你熟。"],
  petted: ["嘿嘿，痒。", "再摸一下也不是不行。", "被发现了，我其实在偷懒。", "头发会乱啦！"],
  asleep: ["Zzz……", "（睡着了，输入 pet wake 叫我）"],
};

/*
 * Mao ships eight expressions with meaningless names, so the mapping lives here after
 * reading each exp3 file: exp_02 is eye-smile, exp_05 drops the brows, exp_06 adds
 * ParamCheek (blush), exp_08 sets ParamMouthAngry.
 */
const EXPR = {
  calm: "exp_01",
  happy: "exp_02",
  neutral: "exp_03",
  sparkle: "exp_04",
  sad: "exp_05",
  blush: "exp_06",
  surprised: "exp_07",
  angry: "exp_08",
};

const FACE_DEMO = {
  happy: ["happy", "hop"],
  sad: ["sad", "tilt"],
  angry: ["angry", "shake"],
  surprised: ["surprised", "hop"],
  sparkle: ["sparkle", "hop"],
  blush: ["blush", "tilt"],
  calm: ["calm", "tilt"],
  wink: ["happy", "nod"],
};

/*
 * The rig has no wink and no closed-eye idle, so those are written straight onto the
 * Cubism model each frame. Mao's eyes are symmetric in every shipped expression, which
 * is exactly why a one-eye wink has to be a parameter patch.
 */
const PATCH = {
  wink: { ParamEyeROpen: 0 },
  sleep: { ParamEyeLOpen: 0, ParamEyeROpen: 0 },
  nom: { ParamO: 0.8, ParamMouthDown: 0.7 },
};

const TALK_SHAPES = ["ParamA", "ParamO", "ParamE", "ParamI", "ParamU"];

/*
 * One syllable lasts 165-255ms and roughly a third of the boundaries turn into a breath
 * instead, which lands near three mouth openings per second. The previous version flipped a
 * hard 1 every 90ms and rotated the shape every frame, so the mouth buzzed.
 */
const TALK = { min: 165, max: 255, pauseChance: 0.34, pauseMin: 130, pauseMax: 300 };
const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));
const pick = (list, avoid) => {
  const pool = list.length > 1 && avoid ? list.filter((line) => line !== avoid) : list;
  return pool[Math.floor(Math.random() * pool.length)];
};

let state = loadState();
let oml = null;
let stageEl = null;
let booted = false;
let patches = [];
let eyesClosed = false;
let talkingUntil = 0;
let talkShape = -1;
let talkStart = 0;
let talkDur = 0;
let talkAmp = 0;
let talkNextAt = 0;
let lastBubble = "";
let lastReactAt = 0;
let idleTimer = 0;
let scrollStopTimer = 0;
let universeVisible = false;
let terminalVisible = false;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function loadState() {
  const fresh = { satiety: 58, mood: 66, lastSeen: Date.now(), pets: 0, feeds: 0, asleep: false };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (!saved || typeof saved !== "object") return fresh;
    const merged = { ...fresh, ...saved };
    const away = Math.max(0, (Date.now() - (merged.lastSeen || Date.now())) / 60000);
    /* Floored: a weekend away should leave her peckish, not at zero on every visit. */
    merged.satiety = clamp(Math.max(merged.satiety - away * 0.08, 22));
    merged.mood = clamp(Math.max(merged.mood - away * 0.03, 30));
    return merged;
  } catch {
    return fresh;
  }
}

function saveState() {
  state.lastSeen = Date.now();
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    /* private mode: the companion just starts fresh each visit */
  }
}

function feel() {
  if (state.asleep) return "asleep";
  if (state.satiety < 25) return "hungry";
  if (state.mood < 32) return "blue";
  if (state.mood > 74 && state.satiety > 55) return "sunny";
  return "calm";
}

function say(text, ms = 4600) {
  if (!oml) return;
  lastBubble = text;
  oml.tipsMessage(text, ms, 5);
  /* The mouth only moves while a line is on screen, and only long enough to read it — a
     4.6s bubble should not mean 3.2s of talking. */
  talkShape = -1;
  talkNextAt = 0;
  talkingUntil = state.asleep ? 0 : performance.now() + Math.min(ms, 700 + String(text).length * 110);
}

function murmur() {
  if (state.asleep) return;
  say(pick(LINES[feel()] || LINES.calm, lastBubble));
}

function setExpression(id) {
  if (!id || !oml?.models?.model) return;
  oml.models.model.expression(id).catch(() => {});
}

function face(key, ms = 2600) {
  if (state.asleep) return;
  setExpression(EXPR[key]);
  if (ms) setTimeout(() => { if (!state.asleep) setExpression(EXPR.neutral); }, ms);
}

function flash(params, ms) {
  patches.push({ params, until: performance.now() + ms });
}

function nudge(kind) {
  if (!stageEl || reducedMotion) return;
  const canvas = stageEl.querySelector("#oml2d-canvas");
  if (!canvas) return;
  canvas.classList.remove("is-hop", "is-shake", "is-tilt", "is-nod");
  void canvas.offsetWidth;
  canvas.classList.add(`is-${kind}`);
}

function react(kind, detail) {
  const nowMs = performance.now();
  if (kind === "command" && nowMs - lastReactAt < 4000) return;
  lastReactAt = nowMs;
  if (!oml?.models?.model || state.asleep) return;
  const motion = () => oml.models.model.motion("TapBody", 2).catch(() => {});
  if (kind === "command") {
    nudge("nod");
    face("happy", 1400);
  } else if (kind === "pet") {
    nudge("hop");
    motion();
    face("sparkle", 1600);
    flash(PATCH.wink, 700);
    say(pick(LINES.petted, lastBubble));
  } else if (kind === "greet") {
    face("sparkle", 1500);
    flash(PATCH.wink, 950);
  } else if (kind === "deny") {
    nudge("shake");
    face("angry", 1600);
  } else if (kind === "eat") {
    if (detail?.bad) {
      react("deny");
    } else if (detail?.treat) {
      nudge("hop");
      motion();
      face("sparkle", 1700);
      flash(PATCH.nom, 300);
    } else {
      nudge("tilt");
      face("happy", 1600);
      flash(PATCH.nom, 430);
    }
    if (detail) say(`${detail.emoji} ${detail.line}（饱食 ${Math.round(state.satiety)}）`);
  }
}

function status() {
  const bar = (value) => {
    const filled = Math.round(clamp(value) / 10);
    return `${"█".repeat(filled)}${"░".repeat(10 - filled)} ${Math.round(clamp(value))}`;
  };
  return [
    `${NAME} · Live2D`,
    `饱食 ${bar(state.satiety)}   心情 ${bar(state.mood)}`,
    `摸过 ${state.pets || 0} 次 · 喂过 ${state.feeds || 0} 次${state.asleep ? " · 正在睡觉" : ""}`,
    "",
    "feed ramen · pet touch · pet face wink · pet sleep · pet hide",
    `表情可选：${Object.keys(FACE_DEMO).join(" · ")}`,
  ].join("\n");
}

function feed(rawItem) {
  const item = String(rawItem || "").trim().toLowerCase();
  if (!item) return `想喂我点什么？可选：${Object.keys(FOODS).join(" · ")}`;
  const food = FOODS[item];
  if (!food) {
    state.satiety = clamp(state.satiety + 6);
    state.mood = clamp(state.mood + 3);
    state.feeds += 1;
    saveState();
    react("eat", { emoji: "❓", line: `${item}？味道很新奇，谢啦。` });
    return `我不确定 ${item} 能不能吃，但还是收下了（饱食 +6）。`;
  }
  state.satiety = clamp(state.satiety + food.satiety);
  state.mood = clamp(state.mood + food.mood);
  state.feeds += 1;
  saveState();
  react("eat", food);
  const delta = `${food.satiety >= 0 ? "+" : ""}${food.satiety} 饱食 / ${food.mood >= 0 ? "+" : ""}${food.mood} 心情`;
  return food.bad ? `我把 ${food.emoji} 推回去了。${delta}` : `${food.emoji} 吃掉了 ${item}。${delta}`;
}

function run(args = []) {
  const sub = args[0] || "status";
  if (sub === "feed") return feed(args.slice(1).join(" "));
  if (FOODS[sub]) return feed(sub);
  if (sub === "touch" || sub === "pet") {
    if (state.asleep) return `${NAME}睡着了，先 pet wake。`;
    state.pets += 1;
    state.mood = clamp(state.mood + 6);
    saveState();
    react("pet");
    return `你摸了摸 ${NAME}，心情 +6。`;
  }
  if (sub === "hide") {
    state.asleep = false;
    saveState();
    stageEl?.classList.add("is-off");
    oml?.stageSlideOut();
    return `${NAME}回窝里了。输入 pet show 叫她回来。`;
  }
  if (sub === "show") {
    stageEl?.classList.remove("is-off");
    oml?.stageSlideIn();
    syncVisibility();
    return `${NAME}回来了。`;
  }
  if (sub === "face") {
    const name = args[1];
    const options = Object.keys(FACE_DEMO).join(" · ");
    if (!name) return `可以做的表情：${options}\n用法：pet face happy`;
    const entry = FACE_DEMO[name];
    if (!entry) return `没学过 "${name}" 这个表情。可选：${options}`;
    if (state.asleep) return `${NAME}睡着了，先 pet wake。`;
    face(entry[0], 2600);
    nudge(entry[1]);
    if (name === "wink") flash(PATCH.wink, 900);
    return `${NAME}做了个 ${name}。`;
  }
  if (sub === "sleep") {
    state.asleep = true;
    saveState();
    eyesClosed = true;
    setExpression(EXPR.calm);
    syncVisibility();
    say("Zzz……输入 pet wake 叫我。", 6000);
    return `${NAME}睡着了（Zzz）。输入 pet wake 叫醒她。`;
  }
  if (sub === "wake") {
    state.asleep = false;
    eyesClosed = false;
    patches = [];
    saveState();
    syncVisibility();
    face("surprised", 900);
    murmur();
    return `${NAME}醒来了。`;
  }
  if (sub === "reset") {
    state = { ...loadState(), satiety: 58, mood: 66, pets: 0, feeds: 0, asleep: false };
    eyesClosed = false;
    patches = [];
    saveState();
    return "状态已重置：饱食 58 / 心情 66。";
  }
  if (sub === "status" || sub === "help") return status();
  return `没有 "pet ${sub}" 这个用法。\n${status()}`;
}

function syncVisibility() {
  if (!stageEl) return;
  const away = Boolean(universeVisible);
  stageEl.classList.toggle("is-away", away);
  stageEl.classList.toggle("is-shifted", !away && Boolean(terminalVisible));
  stageEl.classList.toggle("is-sleeping", Boolean(state.asleep));
}

/* Repeating the same viseme twice reads as a stutter instead of speech. */
function nextShape() {
  const next = Math.floor(Math.random() * TALK_SHAPES.length);
  return next === talkShape ? (next + 1) % TALK_SHAPES.length : next;
}

/*
 * Mouth shape for this frame, or null when she is between syllables. Each syllable rides a
 * sine envelope so the mouth eases open and shut instead of snapping, and all five visemes
 * are written because leaving the others alone lets the shipped mouth controller stack two
 * shapes into one wide-open mess.
 */
function talkParams(now) {
  if (now >= talkNextAt) {
    if (now >= talkingUntil) {
      talkShape = -1;
      return null;
    }
    talkShape = Math.random() < TALK.pauseChance ? -1 : nextShape();
    const span = TALK.min + Math.random() * (TALK.max - TALK.min);
    if (talkShape < 0) {
      talkNextAt = now + TALK.pauseMin + Math.random() * (TALK.pauseMax - TALK.pauseMin);
      return null;
    }
    talkStart = now;
    talkDur = span;
    talkAmp = 0.45 + Math.random() * 0.3;
    talkNextAt = now + span;
  }
  if (talkShape < 0) return null;
  const open = Math.sin(Math.PI * Math.min(1, (now - talkStart) / talkDur)) * talkAmp;
  const params = {};
  TALK_SHAPES.forEach((id, index) => {
    params[id] = index === talkShape ? open : 0;
  });
  return params;
}

/*
 * The library writes expressions and motions onto the model, then emits this event
 * immediately before Cubism evaluates the pose — so anything set here overrides the
 * current frame without fighting the animation that owns the next one.
 */
function applyPatches() {
  const core = oml?.models?.model?.internalModel?.coreModel;
  if (!core || typeof core.setParameterValueById !== "function") return;
  const now = performance.now();
  patches = patches.filter((entry) => entry.until > now);
  const merged = state.asleep ? {} : { ...(talkParams(now) || {}) };
  /* A chomp or a wink outranks the talking shape; closed eyes outrank everything. */
  for (const entry of patches) Object.assign(merged, entry.params);
  if (eyesClosed) Object.assign(merged, PATCH.sleep);
  for (const [id, value] of Object.entries(merged)) core.setParameterValueById(id, value);
}

function bootIdleLoop() {
  clearInterval(idleTimer);
  if (reducedMotion) return;
  idleTimer = setInterval(() => {
    if (!oml?.models?.model || state.asleep || universeVisible) return;
    if (state.satiety < 25 || state.mood < 32) murmur();
    else if (Math.random() < 0.45) murmur();
  }, 26000);
}

function boot() {
  import(OML_URL)
    .then((mod) => {
      /* loadOml2d() synchronously fetches unpkg.com for an update notice. unpkg is flaky on
         mainland networks and the rejection is never handled, so answer that one request
         locally and hand fetch straight back — the options below never touch the network. */
      const realFetch = window.fetch;
      window.fetch = (input, init) =>
        String(typeof input === "string" ? input : input?.url || "").includes("unpkg.com/oh-my-live2d")
          ? Promise.resolve(new Response('{"version":"0.19.3"}', { headers: { "content-type": "application/json" } }))
          : realFetch(input, init);
      try {
        oml = mod.loadOml2d({
          dockedPosition: "right",
          mobileDisplay: true,
          primaryColor: ACCENT,
          transitionTime: 600,
          sayHello: false,
          /* No loading toast: the slide-in plus the greeting bubble are enough feedback, and
             the stock bar is white-on-blue vertical text pinned to the viewport edge. */
          statusBar: { disable: true },
          tips: {
            style: TIPS,
            mobileStyle: TIPS_MOBILE,
            messageLine: 3,
            /* Idle chatter is driven by bootIdleLoop, which can read her mood state. */
            idleTips: { wordTheDay: false, message: [], duration: 5200, interval: 1e4, priority: 1 },
            welcomeTips: { message: WELCOME, duration: 7e3, priority: 3 },
            copyTips: { message: [] },
          },
          /* SwitchModel is dropped on purpose: offering several swappable models turns this
             into an "Expandable Application" under Live2D's core licence. */
          menus: {
            style: MENU_BAR,
            mobileStyle: MENU_BAR,
            itemStyle: MENU_ITEM,
            mobileItemStyle: MENU_ITEM,
            items: [
              {
                id: "Rest",
                icon: "icon-rest",
                title: "休息 / 叫醒",
                onClick: () => run([state.asleep ? "wake" : "sleep"]),
              },
              {
                id: "Pet",
                icon: "icon-like",
                title: "摸摸她",
                onClick: () => run(["touch"]),
              },
              {
                id: "About",
                icon: "icon-about",
                title: "素材说明",
                onClick: () => say("形象是 Live2D 官方样本角色 Mao，素材版权归 Live2D Inc. 所有。", 8000),
              },
            ],
          },
          models: [
            {
              path: MAO_URL,
              scale: 0.05,
              stageStyle: STAGE,
              mobileStageStyle: STAGE_MOBILE,
            },
          ],
        });
      } finally {
        window.fetch = realFetch;
      }
      return waitUntil(() => stageEl && stageEl.style.width && stageEl.style.width !== "0px", 20000);
    })
    .then(() => {
      stageEl = document.getElementById("oml2d-stage");
      const model = oml.models.model;
      stageEl.setAttribute("aria-label", `桌宠 ${NAME}`);
      stageEl.querySelector("#oml2d-canvas")?.setAttribute("aria-hidden", "true");
      /* The bubble replaced the old role="status" paragraph in index.html. */
      const tipsEl = stageEl.querySelector("#oml2d-tips");
      if (tipsEl) {
        tipsEl.setAttribute("role", "status");
        tipsEl.setAttribute("aria-live", "polite");
      }
      model.internalModel.on("beforeModelUpdate", applyPatches);
      model.on("hit", () => {
        state.pets += 1;
        state.mood = clamp(state.mood + 6);
        saveState();
        react("pet");
      });
      /* Forced, not just relied upon: the library persists its own rest state, so without
         this a visitor who hid her last time would come back to an empty corner. The
         time-of-day welcome bubble fires from the slide-in event, so no murmur here. */
      oml.stageSlideIn();
      window.Pet.available = true;
      window.Pet.reason = "ready";
      syncVisibility();
      bootIdleLoop();
      setTimeout(() => react("greet"), 1400);
    })
    .catch((error) => {
      window.Pet.available = false;
      window.Pet.reason = error?.message || String(error);
    });
}

function waitUntil(check, timeout) {
  stageEl = document.getElementById("oml2d-stage");
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      stageEl = document.getElementById("oml2d-stage");
      if (check()) return resolve();
      if (Date.now() - started > timeout) return reject(new Error("Live2D 舞台没有起来"));
      return setTimeout(tick, 200);
    };
    tick();
  });
}

window.Pet = {
  available: false,
  reason: "loading",
  name: NAME,
  run,
  say,
  react,
  get state() {
    return { satiety: Math.round(state.satiety), mood: Math.round(state.mood), asleep: Boolean(state.asleep) };
  },
};

window.addEventListener("scroll", () => {
  if (!stageEl) return;
  if (!stageEl.classList.contains("is-scrolling")) stageEl.classList.add("is-scrolling");
  clearTimeout(scrollStopTimer);
  scrollStopTimer = setTimeout(() => stageEl.classList.remove("is-scrolling"), 240);
}, { passive: true });

document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearInterval(idleTimer);
  else bootIdleLoop();
});

if ("IntersectionObserver" in window) {
  const universe = document.getElementById("universe");
  const terminal = document.querySelector(".terminal");
  if (universe) {
    new IntersectionObserver((entries) => {
      universeVisible = entries.some((entry) => entry.isIntersecting);
      syncVisibility();
    }, { threshold: 0.12 }).observe(universe);
  }
  if (terminal) {
    new IntersectionObserver((entries) => {
      terminalVisible = entries.some((entry) => entry.isIntersecting);
      syncVisibility();
    }, { threshold: 0.35 }).observe(terminal);
  }
}

const schedule = () => (window.requestIdleCallback || ((cb) => setTimeout(cb, 400)))(boot, { timeout: 4000 });
if (document.readyState === "complete") schedule();
else window.addEventListener("load", schedule, { once: true });
