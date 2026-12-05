const YEAR = 2026;
const missions = [
  { day: 5, piece: "star", title: "The guiding star", blurb: "Hang the star above the stable.",
    done: "The star is shining over the stable.",
    qs: [
      {  q: "In which town was Jesus born?", o: ["Nazareth", "Bethlehem", "Jerusalem"], a: 1 },
      {  q: "What does the star remind us to do at Christmas", o: ["Sleep early", "Share our Gifts", "Follow the light of kindness"], a: 2 } ] },
  { day: 10, piece: "straw", title: "Soft straw for the manger", blurb: "Make a warm bed for the baby.",
    done: "Straw fills the manger",
    qs: [
      { q: "What is a manger?", o: ["A feeding trough for animals", "A kind of lantern", "A shepherd's staff"], a: 0 },
      { q: "The Straw teaches us to make room for ?", o: ["Only Friends", "Toys", "Everyone even strangers"], a: 2 } ] },
  { day:15, piece: "shepherds", title: "The faithful shepherd", blurb: "Call the shepherds from the fields.",
    done: "The shepherds have arrived with their sheep.",
    qs: [
      { q: "What were the shepherds doing when the angel appeared?", o: ["Sleeping at home", "Watching their flocks at night", "Selling wool at market"], a: 1 },
      { q: "What did the angel tell them first?", o: ["Do not be afraid", "Hurry home", "Stay very quiet"], a: 0 } ] },
  { day: 20, piece: "wise", title: "Gifts of the wise men", blurb: "Welcome the travellers.",
    done: "Three wise men bring their gifts.",
    qs: [
      { q: "Which three gifts did the wise men bring?", o: ["Gold, frankincense and myrrh", "Silver, silk and spices", "Bread, wine and oil"], a: 0 },
      { q: "The Best Gift we can give is ", o: ["The most expensive one", "Our time and love", "Nothing at all"], a: 1 } ] },
  { day: 24, piece: "angels", title: "Angels singing glory", blurb: "Fill the sky with angels.",
    done: "The angels are singing.",
    qs: [
      { q: "What did the angels sing?", o: ["Glory to God in the highest", "Happy birthday", "Rest in the valley"], a: 0 },
      { q: "The manger reminds us that greatness can come in ", o: ["Castles", "Humble beginnings", "Palaces"], a: 1 } ] }
];

const $ = id => document.getElementById(id);
const cards = $("cards"), panel = $("panel"), caption = $("sceneCaption"), celebrateBtn = $("celebrate");
const preview = new URLSearchParams(location.search).has("preview"); // add ?preview to the URL to unlock everything
let done = [], sel = -1, q = 0;
try { done = JSON.parse(localStorage.getItem("crib-done")) || []; } catch (e) {}
const save = () => { try { localStorage.setItem("crib-done", JSON.stringify(done)); } catch (e) {} };
const unlocked = m => preview || new Date() >= new Date(YEAR, 11, m.day);
const dayLabel = m => `${m.day} Dec`;

function renderCards() {
  cards.innerHTML = missions.map((m, i) => {
    const isDone = done.includes(i), open = unlocked(m);
    const cls = isDone ? "done" : open ? "ready" : "locked";
    const state = isDone ? "Completed" : open ? "Ready to play" : `Locked until ${dayLabel(m)}`;
    return `<li><button class="card ${cls} ${i === sel ? "selected" : ""}" data-i="${i}" ${open ? "" : 'aria-disabled="true"'}>
      <span class="tag">Day ${dayLabel(m)}</span><h3>${m.title}</h3><span>${m.blurb}</span><span class="state">${state}</span></button></li>`;
  }).join("");
  cards.querySelectorAll(".card").forEach(b => b.addEventListener("click", () => openMission(+b.dataset.i)));
}

function syncScene() {
  missions.forEach((m, i) => $(m.piece).classList.toggle("placed", done.includes(i)));
  celebrateBtn.hidden = done.length < missions.length;
  $("noteFooter").hidden = done.length < missions.length;
  panel.hidden = done.length === missions.length;
  caption.textContent = done.length === 0 ? "The manger is empty. Open the first mission to begin."
    : done.length === missions.length ? "The crib is complete. Press the button to celebrate."
    : missions[done[done.length - 1]].done;
}

function openMission(i) {
  const m = missions[i];
  if (!unlocked(m)) { sel = -1; panel.innerHTML = `<h2>Not yet</h2><p class="hint">This mission opens on ${dayLabel(m)}. Come back then.</p>`; renderCards(); return; }
  sel = i; q = 0; renderCards();
  if (done.includes(i)) { panel.innerHTML = `<h2>${m.title}</h2><p class="hint">${m.done}</p>`; return; }
  renderQuestion();
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderQuestion() {
  const m = missions[sel], item = m.qs[q];
  panel.innerHTML = `<h2>${m.title}</h2><p class="hint">Question ${q + 1} of ${m.qs.length}</p>
    <p class="q">${item.q}</p>
    <div class="opts">${item.o.map((t, i) => `<button class="opt" data-i="${i}">${t}</button>`).join("")}</div>
    <p class="feedback" id="fb"></p>`;
  panel.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => answer(b, item)));
}

function answer(btn, item) {
  if (+btn.dataset.i !== item.a) { btn.classList.add("wrong"); $("fb").textContent = "Not quite. Try another answer."; return; }
  btn.classList.add("right");
  panel.querySelectorAll(".opt").forEach(b => b.disabled = true);
  q++;
  setTimeout(() => q < missions[sel].qs.length ? renderQuestion() : finish(), 700);
}

function finish() {
  const m = missions[sel];
  done.push(sel); save();
  panel.innerHTML = `<h2>Mission complete</h2><p class="hint">${m.done}</p>`;
  sel = -1; renderCards(); syncScene();
  scrollTo({ top: 0, behavior: "smooth" });
}

$("reset").addEventListener("click", () => {
  if (!confirm("Reset all progress and start again?")) return;
  done = []; sel = -1; save(); renderCards(); syncScene();
  panel.innerHTML = `<p class="hint">Progress cleared. Pick a mission to start.</p>`;
});

/* Snow */
const sc = $("snow"), sx = sc.getContext("2d");
let flakes = [];
function size() { [sc, cv].forEach(c => { c.width = innerWidth; c.height = innerHeight; }); }
const cv = $("fx"), ctx = cv.getContext("2d");
addEventListener("resize", size); size();
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  flakes = Array.from({ length: 110 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: 1 + Math.random() * 3, s: .4 + Math.random() * 1.1, p: Math.random() * 6 }));
  (function snow() {
    sx.clearRect(0, 0, sc.width, sc.height); sx.fillStyle = "rgba(255,255,255,.85)";
    flakes.forEach(f => {
      f.y += f.s; f.p += .01; f.x += Math.sin(f.p) * .5;
      if (f.y > sc.height + 5) { f.y = -5; f.x = Math.random() * sc.width; }
      sx.beginPath(); sx.arc(f.x, f.y, f.r, 0, 7); sx.fill();
    });
    requestAnimationFrame(snow);
  })();
}

/* Celebration */
let bits = [], running = false;
celebrateBtn.addEventListener("click", () => {
  caption.textContent = "Merry Christmas, Charlotte! Glory to God in the highest.";
  document.querySelector(".scene").scrollIntoView({ behavior: "smooth" });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#ffe27a", "#fbeedd", "#d6404f", "#e8b84a", "#7fc6a4"];
  for (let i = 0; i < 180; i++) bits.push({ x: Math.random() * cv.width, y: cv.height + Math.random() * 200,
    vy: -2 - Math.random() * 4, vx: (Math.random() - .5) * 1.5, r: 1.5 + Math.random() * 3.5, c: colors[i % 5], life: 0 });
  if (!running) { running = true; requestAnimationFrame(tick); }
});
function tick() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  bits.forEach(b => { b.x += b.vx; b.y += b.vy; b.vy += .02; b.life++;
    ctx.globalAlpha = Math.max(0, 1 - b.life / 260); ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); });
  bits = bits.filter(b => b.life < 260);
  if (bits.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, cv.width, cv.height); }
}

renderCards(); syncScene();
panel.innerHTML = `<p class="hint">Pick an unlocked mission above to begin.</p>`;
