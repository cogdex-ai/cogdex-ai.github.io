const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysUntil(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  const target = new Date(year, month - 1, day);
  return Math.round((target - startOfDay(new Date())) / 86400000);
}

function relativeLabel(iso) {
  const days = daysUntil(iso);
  if (days < 0) return "Expired";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 14) return `In ${days} days`;
  if (days < 45) {
    const weeks = Math.max(1, Math.round(days / 7));
    return weeks === 1 ? "In 1 week" : `In ${weeks} weeks`;
  }
  const months = Math.max(1, Math.round(days / 30.44));
  if (months < 24) return months === 1 ? "In 1 month" : `In ${months} months`;
  const years = Math.max(1, Math.round(days / 365.25));
  return years === 1 ? "In 1 year" : `In ${years} years`;
}

function aboutFromNow(iso) {
  const days = daysUntil(iso);
  if (days < 0) return "";
  if (days < 14) return `, ${relativeLabel(iso).toLowerCase()}`;
  if (days < 45) return `, about ${Math.max(1, Math.round(days / 7))} weeks from now`;
  const months = Math.max(1, Math.round(days / 30.44));
  if (months < 24) return months === 1 ? ", about 1 month from now" : `, about ${months} months from now`;
  const years = Math.max(1, Math.round(days / 365.25));
  return years === 1 ? ", about 1 year from now" : `, about ${years} years from now`;
}

function refreshExpiryBoards() {
  const soonLimit = 183;
  document.querySelectorAll("[data-expiry-board]").forEach((board) => {
    const soon = board.querySelector("[data-expiry-soon]");
    const later = board.querySelector("[data-expiry-later]");
    if (!soon || !later) return;
    const items = [...board.querySelectorAll("li[data-expires]")].sort(
      (a, b) => a.dataset.expires.localeCompare(b.dataset.expires),
    );
    let soonCount = 0;
    items.forEach((item) => {
      const days = daysUntil(item.dataset.expires);
      const tag = item.querySelector(".tag");
      if (tag) {
        tag.textContent = relativeLabel(item.dataset.expires);
        tag.classList.toggle("warn", days >= 0 && days <= soonLimit);
      }
      if (days <= soonLimit) {
        soon.append(item);
        if (days >= 0) soonCount += 1;
      } else {
        later.append(item);
      }
    });
    const count = document.querySelector("[data-expiry-count]");
    if (count) count.textContent = String(soonCount);
  });
  fillRelative(document);
  document.querySelectorAll("template").forEach((template) => fillRelative(template.content));
}

function fillRelative(root) {
  root.querySelectorAll("[data-relative]").forEach((node) => {
    node.textContent = aboutFromNow(node.dataset.relative);
  });
}

refreshExpiryBoards();

/* ---------- nav background once scrolled ---------- */

const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- reveal on scroll ---------- */

const revealer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("shown");
      revealer.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -8% 0px" },
);
document.querySelectorAll(".reveal").forEach((el, index) => {
  if (el.closest(".hero")) el.style.transitionDelay = `${index * 70}ms`;
  revealer.observe(el);
});

/* ---------- hero chat demo ---------- */

const chat = document.getElementById("chat");
const composer = document.querySelector(".composer");
const composerText = document.getElementById("composer-text");
const scenes = [...document.getElementById("scenes").content.children];
const expiryPop = document.getElementById("expiry-pop");
const demoBell = document.getElementById("demo-bell");

function setExpiryOpen(open) {
  if (!expiryPop || !demoBell) return;
  expiryPop.hidden = !open;
  demoBell.classList.toggle("open", open);
  demoBell.setAttribute("aria-expanded", open ? "true" : "false");
}

demoBell?.addEventListener("click", () => setExpiryOpen(expiryPop.hidden));
const PLACEHOLDER = composerText.textContent;
const MAX_MESSAGES = 8;

let onScreen = false;
new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting)).observe(chat);

async function whenWatched() {
  while (!onScreen || document.hidden) await sleep(400);
}

function add(className, html) {
  const node = document.createElement("div");
  node.className = `msg ${className} enter`;
  node.innerHTML = html;
  chat.append(node);
  while (chat.children.length > MAX_MESSAGES) chat.firstElementChild.remove();
  return node;
}

async function showExpiryPanel() {
  await whenWatched();
  if (!expiryPop || !demoBell) return;
  setExpiryOpen(true);
  await sleep(6400);
  setExpiryOpen(false);
  await sleep(500);
}

async function play(scene) {
  if (scene.dataset.panel === "expiry") {
    await showExpiryPanel();
    return;
  }

  const question = scene.dataset.q;
  await whenWatched();

  composer.classList.add("typing");
  composerText.textContent = "";
  for (const char of question) {
    composerText.textContent += char;
    await sleep(28 + Math.random() * 40);
  }
  await sleep(450);
  composer.classList.remove("typing");
  composerText.textContent = PLACEHOLDER;

  add("user", "");
  chat.lastElementChild.textContent = question;
  await sleep(350);

  const thinking = add("bot thinking", "<i></i><i></i><i></i>");
  await sleep(900 + Math.random() * 500);
  thinking.remove();
  add("bot", scene.innerHTML);
  fillRelative(chat.lastElementChild);

  await sleep(scene.querySelector("table") ? 5200 : 3400);
}

async function runDemo() {
  await sleep(2600);
  for (let i = 1; ; i = (i + 1) % scenes.length) {
    await play(scenes[i]);
  }
}

if (!reducedMotion) runDemo();
