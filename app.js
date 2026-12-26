window.onerror = function(m, s, l) {
  var b = document.getElementById("jsErr");
  if (b) { b.style.display = "block"; b.textContent = "Błąd JS (L" + l + "): " + m; }
};
window.addEventListener("unhandledrejection", function(e) {
  var b = document.getElementById("jsErr");
  if (b) { b.style.display = "block"; b.textContent = "Błąd async: " + ((e.reason && e.reason.message) || e.reason); }
});

var $ = function(id) { return document.getElementById(id); };

(function initStars() {
  var w = $("bgStars");
  if (!w) return;
  var cols = ["#22d3ee", "#10b981", "#fbbf24", "#c084fc"];
  for (var i = 0; i < 22; i++) {
    var d = document.createElement("div");
    d.className = "star-dot";
    d.style.left = (Math.random() * 98) + "%";
    d.style.top = (Math.random() * 95) + "%";
    d.style.background = cols[i % 4];
    d.style.animationDelay = (Math.random() * 3.5).toFixed(2) + "s";
    w.appendChild(d);
  }
})();

function sparks(e) {
  if (!e || !e.currentTarget) return;
  var r = e.currentTarget.getBoundingClientRect();
  var x = e.clientX || (r.left + r.width / 2);
  var y = e.clientY || (r.top + r.height / 2);
  var cols = ["#22d3ee", "#fbbf24", "#10b981", "#fff"];
  for (var i = 0; i < 6; i++) {
    var s = document.createElement("div");
    s.className = "spark";
    s.style.left = x + "px"; s.style.top = y + "px";
    s.style.background = cols[i % 4];
    var a = (Math.PI * 2 * i) / 6;
    var d = 18 + Math.random() * 20;
    s.style.setProperty("--dx", (Math.cos(a) * d).toFixed(1) + "px");
    s.style.setProperty("--dy", (Math.sin(a) * d).toFixed(1) + "px");
    document.body.appendChild(s);
    (function(el) { setTimeout(function() { el.remove(); }, 550); })(s);
  }
}

var mem = {}, sOk = true;
try { localStorage.setItem("__iom_t", "1"); localStorage.removeItem("__iom_t"); }
catch (e) { sOk = false; }
function sv(k, v) { mem[k] = v; if (sOk) { try { localStorage.setItem(k, v); } catch (e) {} } }
function ld(k, d) {
  if (sOk) { try { var v = localStorage.getItem(k); if (v !== null) return v; } catch (e) {} }
  return mem[k] !== undefined ? mem[k] : d;
}
function sp(r, f) { try { return JSON.parse(r) || f; } catch (e) { return f; } }
function esc(s) {
  return String(s).replace(/[&<>"']/g, function(m) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m];
  });
}
function fn(n) {
  n = Number(n);
  if (!isFinite(n)) return "?";
  var a = Math.abs(n);
  if (a >= 1e12) return (n / 1e12).toFixed(2) + "t";
  if (a >= 1e9) return (n / 1e9).toFixed(2) + "b";
  if (a >= 1e6) return (n / 1e6).toFixed(2) + "m";
  if (a >= 1e3) return (n / 1e3).toFixed(1) + "k";
  return Math.round(n) + "";
}
function pNum(s) {
  var m = String(s || "").trim().toLowerCase().replace(",", ".").match(/^([\d.]+)\s*([kmbtq]?)$/);
  if (!m) return 0;
  return parseFloat(m[1]) * ({ "": 1, k: 1e3, m: 1e6, b: 1e9, t: 1e12, q: 1e15 }[m[2]] || 1);
}
var tT = null;
function tst(m) {
  var t = $("tst"); t.textContent = m; t.classList.add("show");
  clearTimeout(tT); tT = setTimeout(function() { t.classList.remove("show"); }, 2500);
}

function defPre() {
  var items = {};
  ART_DEFS.forEach(function(a) { items[a.id] = { lvl: a.dl, max: a.m, cost: a.dc }; });
  return { pp: "", pend: "", summon: { "1": 0, "2": 0, "3": 600000, "4": 0 }, items: items };
}

function defFuel() {
  return { genLvl: 14, coalAmt: 931, fuelAmt: 80, gems: 4827, up: [0, 0, 0, 0, 0], uc: [500, 750, 1000, 1500, 3000], dr: [
    { n: "Midas", g: 0, x: 200, m: 3000, s: 200, fx: "Gold Value When Ore Destroyed", v: "+120% → +138%" },
    { n: "Frogger", g: 0, x: 180, m: 3500, s: 180, fx: "Bombs Fired Without Using Charges", v: "5 → 6" },
    { n: "Bomb Bear", g: 0, x: 0, m: 2000, s: 240, fx: "Lootbug Spawn Rate", v: "+30% → +33%" },
    { n: "Chain", g: 0, x: 0, m: 2500, s: 220, fx: "Golden Floor Multiplier", v: "+50% → +60%" }] };
}

var st = {
  apiKey: ld("iom_api_key", ""),
  tavilyKey: ld("iom_tavily_key", ""),
  model: ld("iom_model", "gemini-4-hydrogen"),
  noFallback: ld("iom_no_fb", "0") === "1",
  useWeb: ld("iom_web_search", "1") === "1",
  lastJson: ld("iom_last_json", ""),
  prevSnap: sp(ld("iom_prev_snap", "null"), null),
  history: sp(ld("iom_history", "[]"), []),
  tracker: sp(ld("iom_tracker", "null"), { ws: D_WS, gems: D_GM }),
  prestige: sp(ld("iom_prestige", "null"), defPre()),
  cards: sp(ld("iom_cards", "{}"), {}),
  skillTree: sp(ld("iom_skill_tree", "null"), { sp: "", nodes: {} }),
  fuelState: sp(ld("iom_fuel_state", "null"), defFuel()),
  tavUse: Object.assign({ month: "", count: 0 }, sp(ld("iom_tavily_use", "{}"), {})),
  runGoal: sp(ld("iom_run_goal", "null"), { ob: -1, title: "", reward: "", steps: [], done: [], custom: false })
};
if (!st.fuelState.dr) st.fuelState = defFuel();
if (!Array.isArray(st.history)) st.history = [];
if (!st.prestige || !st.prestige.items) st.prestige = defPre();
if (!st.prestige.summon) st.prestige.summon = { "1": 0, "2": 0, "3": 600000, "4": 0 };
ART_DEFS.forEach(function(a) { if (!st.prestige.items[a.id]) st.prestige.items[a.id] = { lvl: 0, max: a.m, cost: 0 }; });
if (!st.cards || typeof st.cards !== "object") st.cards = {};
if (!st.skillTree || !st.skillTree.nodes) st.skillTree = { sp: "", nodes: {} };
var cm = new Date().toISOString().slice(0, 7);
if (st.tavUse.month !== cm) { st.tavUse = { month: cm, count: 0 }; sv("iom_tavily_use", JSON.stringify(st.tavUse)); }
if (!sOk) $("stN").textContent = "Uwaga: podgląd pliku blokuje zapis lokalny. Używaj na GitHub Pages.";

var SYS = [
  "Jesteś ekspertem gry mobilnej Idle Obelisk Miner (v2.2.66+).",
  "ZASADY FORMATOWANIA: Odpowiadaj po polsku, krótko, konkretnie i w punktach.",
  "NIGDY nie używaj LaTeX ($, $$, \\text, \\times, \\mathbf). Pisz zwykły tekst i znak ×.",
  "ZASADY GRY:",
  "1. Drony i bomby NIE zadają obrażeń obeliskom i są wyłączone podczas walki — obelisk bije wyłącznie kilof + itemy + redukcja pancerza.",
  "2. Zero zewnętrznych autoclickerów (AFK: Auto-Bomber Cherry -> Battery -> Gem Bomb).",
  "3. Zakładaj, że wcześniejsze zalecenia zostały wykonane, chyba że JSON/screen/trackery mówią inaczej.",
  "4. Nie zgaduj cen. Jeśli jest sekcja AKTUALNE DANE Z INTERNETU, oprzyj na niej odpowiedź.",
  "5. OB 18=Fuel (najpierw Coal/Fuel Generator, potem otwórz Gifts). OB 19=Tier 4/World 2/Veins/Construct. OB 23=Stargazing. OB 26=3. dron (40 SP).",
  "Pety: [0]=Crab, [1]=Dwarf, [2]=Duck, [3]=Rabbit. Gem Upg: [0]=Pickaxe 1.20x, [1]=Bomb Dmg/Cap.",
  "Drony: [0]=Bomb Bear, [1]=Chain, [2]=Midas, [3]=Frogger.",
].join("\n");

var mImgs = [], pImgs = [], cImgs = [], sImgsArr = [];
var lRep = "", activeCardCat = "Ores", selectedSkillId = null;

function goT(id) {
  document.querySelectorAll(".tab").forEach(function(e) { e.classList.remove("active"); });
  document.querySelectorAll(".nb").forEach(function(b) { b.classList.remove("active"); });
  $(id).classList.add("active");
  var a = document.querySelector('.nb[data-t="' + id + '"]');
  if (a) a.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll(".nb").forEach(function(b) { b.onclick = function(e) { sparks(e); goT(b.dataset.t); }; });
$("bGoSet").onclick = function() { goT("t-set"); };
$("bOpenG").onclick = function() { goT("t-upg"); };


function refH() {
  $("hdrModel").textContent = $("modS").value;
  $("hdrWeb").textContent = $("uWeb").checked ? "🌐 Live Web" : "⚡ Offline";
  $("keyAl").style.display = $("apiK").value.trim() ? "none" : "block";
  $("tavU").textContent = st.tavUse.count + "/1000";
}

function extJ(r) {
  if (!r) return "";
  var c = [], d = 0, s = -1, iS = false, es = false;
  for (var i = 0; i < r.length; i++) {
    var ch = r[i];
    if (es) { es = false; continue; }
    if (ch === "\\") { if (iS) es = true; continue; }
    if (ch === '"') { iS = !iS; continue; }
    if (iS) continue;
    if (ch === "{") { if (!d) s = i; d++; }
    else if (ch === "}" && d > 0) { d--; if (!d && s !== -1) { c.push(r.slice(s, i + 1)); s = -1; } }
  }
  for (var j = c.length - 1; j >= 0; j--) { try { JSON.parse(c[j]); return c[j]; } catch (e) {} }
  var a = r.indexOf("{"), b = r.lastIndexOf("}");
  return (a !== -1 && b > a) ? r.slice(a, b + 1) : r.trim();
}

function parsJ(r) {
  var cl = extJ(r); if (!cl) return null;
  try {
    var d = JSON.parse(cl), s = d.stats || d, p = s.pet_array || [], gu = s.gem_upgrades_array || [];
    var eq = [];
    if (s.is_drone_basic_equipped) eq.push("Basic");
    if (s.is_drone_bear_equipped) eq.push("Bomb Bear");
    if (s.is_drone_chain_equipped) eq.push("Chain");
    if (s.is_drone_midas_equipped) eq.push("Midas");
    if (s.is_drone_frogger_equipped) eq.push("Frogger");
    if (s.is_drone_elixir_equipped) eq.push("Elixir");
    if (s.is_drone_veinseeker_equipped) eq.push("Veinseeker");
    var hasF = (s.coal_generation_seconds || 90) < 90 || Object.keys(s).some(function(k) { return k.indexOf("_fuel_grade") !== -1 && s[k] > 0; });
    return {
      ver: d.version || "?", ob: Number(s.obelisk_level || 0), cap: Number(s.xp_level_cap || 0), fl: Number(s.current_floor || 0), w: Number(s.worlds_unlocked || 1),
      dmg: Number(s.pickaxe_damage || 0), spd: Number(s.pickaxe_attack_speed_per_second || 1),
      cc: Number(s.pickaxe_crit_chance || 0), cd: Number(s.pickaxe_crit_damage || 2),
      sc: Number(s.pickaxe_super_crit_chance || 0), sd: Number(s.pickaxe_super_crit_damage || 2),
      uc: Number(s.pickaxe_ultra_crit_chance || 0), ud: Number(s.pickaxe_ultra_crit_damage || 3),
      ar: Number(s.obelisk_armor_reduction !== undefined ? s.obelisk_armor_reduction : 1), tm: Number(s.obelisk_timer_add || 0),
      bCap: Number(s.bomb_capacity || 0), bRe: Number(s.bomb_recharge_speed || 1), bSC: Number(s.bomb_super_crit_chance || 0),
      bat: Number(s.bomb_battery_cap_increases || 0), ch3: Number(s.bomb_cherry3x_chance || 0),
      fG: Number(s.freebie_gems_bonus || 0), fS: Number(s.freebie_cooldown_seconds || 0), fC: Number(s.freebie_bank_cap || 0),
      st: Number(s.stonks_chance || 0), ppx: Number(s.prestige_point_multi || 1), xpx: Number(s.experience_multi || 1),
      dD: Number(s.drone_damage_percent || 0), dR: Number(s.drone_rapid_fire_chance || 0), dT: Number(s.drone_triple_damage_chance || 0),
      eq: eq, pets: { Crab: Number(p[0] || 0), Dwarf: Number(p[1] || 0), Duck: Number(p[2] || 0), Rabbit: Number(p[3] || 0) },
      gem: { pk: Number(gu[0] || 0), bm: Number(gu[1] || 0) },
      ch: (s.challenge_upgrades_array || []).filter(function(x) { return x > 0; }).length,
      skArr: Array.isArray(s.skill_tree_nodes_array) ? s.skill_tree_nodes_array : [],
      sk: (s.skill_tree_nodes_array || []).filter(function(x) { return x > 0; }).length,
      fu: s.coal_generation_seconds === undefined ? null : { t: d.time, sec: s.coal_generation_seconds, dur: s.coal_fuel_duration_multi || 1, cap: s.coal_capacity_multi || 1, save: s.coal_fuel_save_chance || 0, xp: s.coal_drone_exp_multi || 1, g: ["midas", "frogger", "bear", "chain"].map(function(n) { return Number(s[n + "_fuel_grade"] || 0); }) }, hasF: hasF, coal: Number(s.coal_generation_seconds || 90), vInc: Number(s.vein_income_multi || 1),
      hasV: s.worlds_unlocked >= 2 || s.vein_income_multi > 1.05 || s.vein_researched_array > 0,
      hasSt: Object.keys(s).some(function(k) { return k.indexOf("statue_") === 0 && s[k] > 0; }),
      hasSr: (s.star_spawn_rate || 1) > 1 || (s.star_auto_catch_chance || 0) > 0,
      hasFi: (s.fishing_upgrades_array || []).some(function(x) { return x > 0; }),
      fiPw: Number(s.fishing_rod_power || 10), starSp: Number(s.star_spawn_rate || 1)
    };
  } catch (e) { return { error: true }; }
}

function tile(ic, lb, vl, dl) {
  return '<div class="stile"><div class="sico">' + ic + '</div><div class="si"><span>' + esc(lb) + '</span><strong>' + esc(vl) + (dl || "") + '</strong></div></div>';
}
function dTag(c, p, pct) {
  if (p === undefined || p === null || c === p) return "";
  if (pct) { var d = Math.round((c - p) * 100); return d ? '<span class="dlt' + (d < 0 ? " n" : "") + '">' + (d > 0 ? "+" : "") + d + '%</span>' : ""; }
  var f = c - p; return '<span class="dlt' + (f < 0 ? " n" : "") + '">' + (f > 0 ? "↑+" : "↓") + fn(f) + '</span>';
}

// ---------- PALIWO & WĘGIEL (OB 18+) ----------

// ---------- DRZEWKO UMIEJĘTNOŚCI + PODŚWIETLENIE PRIORYTETÓW ----------
function syncSkillFromJson(p) {
  if (!p || p.error || !p.skArr || !p.skArr.length) return false;
  SKILL_NODES.forEach(function(n) {
    if (p.skArr[n.id] !== undefined) st.skillTree.nodes[n.id] = p.skArr[n.id] > 0 ? 1 : 0;
  });
  sv("iom_skill_tree", JSON.stringify(st.skillTree));
  return true;
}

var skOB = 0;
function isSkillAvail(n) {
  if (st.skillTree.nodes[n.id] || (n.lv && skOB < n.lv)) return false;
  if (!n.p.length) return true;
  return n.p.some(function(pid) { return !!st.skillTree.nodes[pid]; });
}

function getSkillRecommendations() {
  skOB = (parsJ(st.lastJson || "") || {}).ob || 0;
  var byId = {};
  SKILL_NODES.forEach(function(n) { byId[n.id] = n; });
  var recIds = [];
  function addRec(id) {
    if (id !== undefined && !st.skillTree.nodes[id] && recIds.indexOf(id) === -1) recIds.push(id);
  }
  for (var i = 0; i < SKILL_ORDER.length && recIds.length < 5; i++) {
    var targetId = SKILL_ORDER[i];
    if (st.skillTree.nodes[targetId]) continue;
    var targetNode = byId[targetId];
    if (!targetNode) continue;
    if (isSkillAvail(targetNode)) {
      addRec(targetId);
      continue;
    }
    var queue = [], visited = {}, parentOf = {};
    SKILL_NODES.forEach(function(n) {
      if (isSkillAvail(n)) { queue.push(n.id); visited[n.id] = true; parentOf[n.id] = null; }
    });
    var found = false;
    while (queue.length && !found) {
      var cur = queue.shift();
      if (cur === targetId) { found = true; break; }
      SKILL_NODES.forEach(function(cand) {
        if (!st.skillTree.nodes[cand.id] && !visited[cand.id] && cand.p.indexOf(cur) !== -1) {
          visited[cand.id] = true;
          parentOf[cand.id] = cur;
          queue.push(cand.id);
        }
      });
    }
    if (found) {
      var path = [], step = targetId;
      while (step !== null && step !== undefined) { path.unshift(step); step = parentOf[step]; }
      path.forEach(function(pid) { if (recIds.length < 5) addRec(pid); });
    }
  }
  return recIds.map(function(id) { return byId[id]; }).filter(Boolean);
}

function renderSkillDetail(n) {
  if (!n) return;
  selectedSkillId = n.id;
  var unl = !!st.skillTree.nodes[n.id];
  $("skDetTitle").textContent = n.n + (unl ? " ✅" : (isSkillAvail(n) ? " (Dostępny)" : " (Zablokowany)"));
  $("skDetCost").textContent = n.lv ? "OB " + n.lv : n.c + " SP";
  $("skDetDesc").textContent = n.d;
  var bt = $("bSkToggle");
  bt.style.display = !unl && n.lv > skOB ? "none" : "inline-flex";
  bt.textContent = unl ? "Odznacz (cofnij)" : (n.c ? "Odblokuj (" + n.c + " SP)" : "Zaznacz jako odblokowany");
  bt.className = unl ? "rd cmp" : "grn cmp";
  bt.onclick = function() {
    st.skillTree.nodes[n.id] = unl ? 0 : 1;
    sv("iom_skill_tree", JSON.stringify(st.skillTree));
    renderSkillTree();
    renderSkillDetail(n);
  };
}

function renderSkillTree() {
  $("skSP").value = st.skillTree.sp || "";
  var recs = getSkillRecommendations();
  var recMap = {};
  recs.forEach(function(r, idx) { recMap[r.id] = idx + 1; });

  var recListEl = $("skRecList");
  if (!recs.length) {
    $("skRecNext").textContent = "MAX";
    $("skRecDesc").textContent = "Wszystkie węzły z listy zostały odblokowane!";
    recListEl.innerHTML = "";
  } else {
    var top = recs[0];
    var spNow = Number(st.skillTree.sp || 0);
    $("skRecNext").textContent = "#1 " + top.n + " (" + top.c + " SP)";
    $("skRecDesc").textContent = spNow >= top.c
      ? ("Masz " + spNow + " SP — stać Cię teraz na #1 (" + top.n + ")!")
      : ("Do #1 (" + top.n + ") potrzeba " + top.c + " SP" + (spNow > 0 ? (" — brakuje " + (top.c - spNow) + " SP.") : "."));
    recListEl.innerHTML = "";
    recs.forEach(function(r, idx) {
      var av = isSkillAvail(r);
      var item = document.createElement("button");
      item.type = "button";
      item.className = "sk-rec-item" + (idx === 0 ? " top" : "");
      item.innerHTML = '<span><b style="color:' + (idx === 0 ? "var(--em)" : "var(--cy)") + '">#' + (idx + 1) + "</b> " + esc(r.n) +
        (av ? "" : ' <small style="color:var(--mut)">(po wcześniejszym)</small>') +
        '</span><span class="bdg">' + r.c + ' SP</span>';
      item.onclick = function() { renderSkillDetail(r); renderSkillTree(); };
      recListEl.appendChild(item);
    });
  }

  var wrap = $("skCanvasWrap"), svg = $("skLines"), nodesEl = $("skNodes");
  var H = Math.max.apply(null, SKILL_NODES.map(function(n) { return n.y; })) + 50;
  wrap.style.height = H + "px";
  svg.setAttribute("viewBox", "0 0 100 " + H);
  svg.setAttribute("preserveAspectRatio", "none");

  var byId = {}; SKILL_NODES.forEach(function(n) { byId[n.id] = n; });
  var linesHtml = "", unlCount = 0;

  SKILL_NODES.forEach(function(n) {
    var u = !!st.skillTree.nodes[n.id];
    if (u) unlCount++;
    n.p.forEach(function(pid) {
      var par = byId[pid]; if (!par) return;
      var pu = !!st.skillTree.nodes[pid];
      var col = (u && pu) ? "#fbbf24" : (recMap[n.id] === 1 && pu) ? "#10b981" : (pu ? "#a855f7" : "#2b354f");
      linesHtml += '<polyline points="' + par.x + ',' + par.y + ' ' + n.x + ',' + par.y + ' ' + n.x + ',' + n.y + '" fill="none" stroke="' + col + '" stroke-width="2.5" vector-effect="non-scaling-stroke"/>';
    });
  });
  svg.innerHTML = linesHtml;

  nodesEl.innerHTML = "";
  SKILL_NODES.forEach(function(n) {
    var u = !!st.skillTree.nodes[n.id], av = isSkillAvail(n), rk = recMap[n.id];
    var cls = "sk-node" + (u ? " unlocked" : (rk === 1 ? " rec1" : rk === 2 ? " rec2" : rk === 3 ? " rec3" : av ? " avail" : "")) + (selectedSkillId === n.id ? " sel" : "");
    var b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.style.left = n.x + "%";
    b.style.top = n.y + "px";
    var badgeHtml = (rk && rk <= 3) ? ('<span class="sk-badge b' + rk + '">#' + rk + '</span>') : "";
    b.innerHTML = badgeHtml + (AI[n.ic] || "🔒") + '<span style="max-width:52px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(n.n) + '</span><span class="sk-cost">' + (u ? "MAX" : n.lv ? "OB " + n.lv : n.c + "SP") + '</span>';
    b.onclick = function() { renderSkillDetail(n); renderSkillTree(); };
    nodesEl.appendChild(b);
  });
  $("skTot").textContent = unlCount + "/" + SKILL_NODES.length;
}

function skillText() {
  var unl = [], recs = getSkillRecommendations();
  SKILL_NODES.forEach(function(n) { if (st.skillTree.nodes[n.id]) unl.push(n.n); });
  return "DRZEWKO (SP=" + (st.skillTree.sp || "?") + "): Odblokowane (" + unl.length + "): " + (unl.join(", ") || "brak") +
    " | Polecana kolejność: " + (recs.map(function(r, i) { return "#" + (i + 1) + " " + r.n + "(" + r.c + "SP)"; }).join(", ") || "MAX");
}

// ---------- KARTY ----------
var RAR_LABELS = ["Brak", "Zwykła", "Złota", "Polychrome", "Infernal"];
function renderCards() {
  var tabsEl = $("crdCatTabs"), gridEl = $("crdGrid");
  tabsEl.innerHTML = "";
  var counts = [0, 0, 0, 0, 0], totalOwned = 0;
  CARD_DEFS.forEach(function(c) {
    var r = Number(st.cards[c.id] || 0);
    counts[r]++; if (r > 0) totalOwned++;
  });
  $("cTot").textContent = totalOwned + "/" + CARD_DEFS.length;
  $("crdStatsLine").textContent = "Zwykłe: " + counts[1] + " | Złote: " + counts[2] + " | Poly: " + counts[3] + " | Infernal: " + counts[4];

  CARD_CATS.forEach(function(cat) {
    var inCat = CARD_DEFS.filter(function(c) { return c.cat === cat; });
    var ownCat = inCat.filter(function(c) { return (st.cards[c.id] || 0) > 0; }).length;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "ctab" + (activeCardCat === cat ? " active" : "");
    b.textContent = cat + " (" + ownCat + "/" + inCat.length + ")";
    b.onclick = function() { activeCardCat = cat; renderCards(); };
    tabsEl.appendChild(b);
  });

  gridEl.innerHTML = "";
  CARD_DEFS.filter(function(c) { return c.cat === activeCardCat; }).forEach(function(c) {
    var r = Number(st.cards[c.id] || 0);
    var tileBtn = document.createElement("button");
    tileBtn.type = "button";
    tileBtn.className = "crd-tile r" + r;
    tileBtn.innerHTML = AI[c.ic] + '<div class="crd-nm">' + esc(c.n) + '</div><div class="crd-st">' + RAR_LABELS[r] + '</div>';
    tileBtn.onclick = function() {
      st.cards[c.id] = (r + 1) % 5;
      sv("iom_cards", JSON.stringify(st.cards));
      renderCards();
    };
    gridEl.appendChild(tileBtn);
  });
}

function cardsText() {
  var c = [0, 0, 0, 0, 0], hi = [];
  CARD_DEFS.forEach(function(d) {
    var r = Number(st.cards[d.id] || 0); c[r]++;
    if (r >= 2) hi.push(d.n + " [" + RAR_LABELS[r] + "]");
  });
  return "KARTY: Zwykłe=" + c[1] + ", Złote=" + c[2] + ", Poly=" + c[3] + ", Infernal=" + c[4] + (hi.length ? (" | Ulepszone: " + hi.slice(0, 25).join(", ")) : "");
}

// ---------- PRESTIGE + KALKULATOR ZAKUPÓW PP ----------
function renderPre() {
  $("prPP").value = st.prestige.pp || ""; $("prPend").value = st.prestige.pend || "";
  var box = $("preTiers"); box.innerHTML = ""; var totU = 0;
  var tiers = [{ t: 1, lb: "TIER 1 (Podstawowy)", c: "t1" }, { t: 2, lb: "TIER 2 (OB 8)", c: "t2" }, { t: 3, lb: "TIER 3 (OB 14)", c: "t3" }, { t: 4, lb: "TIER 4 (OB 19)", c: "t4" }];
  tiers.forEach(function(td) {
    var list = ART_DEFS.filter(function(a) { return a.t === td.t; }), unl = 0, lvS = 0, mxS = 0;
    list.forEach(function(a) { var x = st.prestige.items[a.id]; if (x.lvl > 0) unl++; lvS += Number(x.lvl || 0); mxS += Number(x.max || a.m); });
    totU += unl;
    var sc = Number(st.prestige.summon[td.t] || 0);
    var card = document.createElement("div"); card.className = "card " + td.c;
    card.innerHTML = '<div class="ch"><h2 class="ct px">' + td.lb + '</h2><span class="bdg">' + unl + '/' + list.length + ' • ' + lvS + '/' + mxS + '</span></div>';

    if (unl < list.length) {
      var sumRow = document.createElement("div");
      sumRow.className = "ainp";
      sumRow.style.marginBottom = "6px";
      sumRow.innerHTML = '<small style="color:var(--gd);font-weight:700">Summon Artifact (PP):</small><input class="co" type="number" min="0" placeholder="koszt losowania" value="' + (sc || "") + '"/>';
      var sumIn = sumRow.querySelector("input");
      sumIn.onchange = function() {
        st.prestige.summon[td.t] = Math.max(0, Number(sumIn.value || 0));
        sv("iom_prestige", JSON.stringify(st.prestige));
      };
      card.appendChild(sumRow);
    }

    list.forEach(function(a) {
      var x = st.prestige.items[a.id], isMx = x.lvl >= x.max && x.max > 0, isLk = !x.lvl;
      var bonVal = Math.round(a.b * x.lvl * 100) / 100, bonTxt = (bonVal > 0 ? "+" : "") + bonVal + a.u;
      var row = document.createElement("div"); row.className = "arow" + (isMx ? " mx" : isLk ? " lk" : "");
      row.innerHTML = '<div class="aico">' + AI[a.ic] + '</div><div class="amid"><div class="aname"><span>' + esc(a.n) + '</span><span class="abon">' + esc(bonTxt) + '</span></div><div class="pb"><div style="width:' + Math.min(100, x.max ? x.lvl / x.max * 100 : 0) + '%"></div></div><div class="ainp"><small>lvl</small><input class="lv" type="number" min="0" value="' + x.lvl + '"/><small>/</small><input class="mx" type="number" min="1" value="' + x.max + '"/><small>PP</small><input class="co" type="number" min="0" placeholder="cena" value="' + (x.cost || "") + '"/></div></div>';
      var ins = row.querySelectorAll("input");
      ins[0].onchange = function() { x.lvl = Math.max(0, Number(ins[0].value || 0)); sv("iom_prestige", JSON.stringify(st.prestige)); renderPre(); };
      ins[1].onchange = function() { x.max = Math.max(1, Number(ins[1].value || a.m)); sv("iom_prestige", JSON.stringify(st.prestige)); renderPre(); };
      ins[2].onchange = function() { x.cost = Math.max(0, Number(ins[2].value || 0)); sv("iom_prestige", JSON.stringify(st.prestige)); updRoi(); };
      card.appendChild(row);
    });
    box.appendChild(card);
  });
  $("prTot").textContent = totU + "/25";
  updRoi();
}

function updRoi() {
  var best = null, lines = [];
  [["t1_pick", 10, 1], ["t2_pick", 25, 2], ["t3_pick", 60, 3]].forEach(function(e) {
    var x = st.prestige.items[e[0]];
    if (x && x.lvl > 0 && x.lvl < x.max && x.cost > 0) {
      var gain = (1 + (x.lvl + 1) * e[1] / 100) / (1 + x.lvl * e[1] / 100) - 1;
      var roi = (gain * 100) / (x.cost / 1000);
      lines.push("T" + e[2] + ": +" + roi.toFixed(3) + "%/1kPP");
      if (!best || roi > best.roi) best = { t: e[2], roi: roi, cost: x.cost };
    }
  });
  $("roiBox").textContent = best ? ("🏆 Najlepszy zwrot Pickaxe Dmg: Tier " + best.t + " (" + fn(best.cost) + " PP) • " + lines.join(" | ")) : "Wpisz ceny PP przy T2/T3 Pickaxe (lub zeskanuj screen), żeby zobaczyć ROI.";
}

function preText() {
  var out = ["PRESTIGE: PP=" + (st.prestige.pp || "?") + " (+" + (st.prestige.pend || "?") + ")"];
  [1, 2, 3, 4].forEach(function(t) {
    var sc = Number(st.prestige.summon[t] || 0);
    if (sc > 0) out.push("Summon T" + t + "=" + sc);
  });
  ART_DEFS.forEach(function(a) { var x = st.prestige.items[a.id]; if (x.lvl > 0 || x.cost > 0) out.push("T" + a.t + " " + a.n + ": " + x.lvl + "/" + x.max + (x.cost ? " (cena " + x.cost + ")" : "")); });
  return out.join(" | ");
}

function calcPrePlan() {
  var rawBud = $("prBudget").value.trim() || st.prestige.pp || "";
  var budget = pNum(rawBud);
  if (!budget || budget <= 0) {
    $("prePlanOut").innerHTML = "Wpisz powyżej ile masz <b>PP</b> do wydania (np. <code>1.8m</code>) lub użyj przycisków <b>Użyj Wolne PP</b>.";
    return;
  }
  var mode = $("prMode").value;
  var sim = {}, missingPrices = [];
  ART_DEFS.forEach(function(a) {
    var x = st.prestige.items[a.id];
    sim[a.id] = { lvl: Number(x.lvl || 0), max: Number(x.max || a.m), cost: Number(x.cost || 0), def: a };
    if (x.lvl > 0 && x.lvl < x.max && (!x.cost || x.cost <= 0)) missingPrices.push("T" + a.t + " " + a.n);
  });

  var W = {
    bal:  { t1_pick:1.0, t2_pick:1.0, t3_pick:1.0, t4_pick:1.0, t3_arm:1.35, t2_sc:0.9, t4_oc:1.0, t2_pp:1.15, t2_fl:0.9, t1_exp:0.55, t1_bomb:0.35, t2_bomb:0.45, t3_bomb:0.5, t3_bcap:0.65, t3_bsc:0.35, t1_tri:0.25, t1_free:0.2, t1_ore:0.25, t1_dur:0.35, t1_cd:0.35, t1_rad:0.2, t1_pcost:0.2, t4_bomb:0.4, t4_bar:0.6, t4_vein:0.7 },
    ob:   { t1_pick:1.25, t2_pick:1.25, t3_pick:1.25, t4_pick:1.25, t3_arm:1.7, t2_sc:1.15, t4_oc:1.25, t2_pp:0.35, t2_fl:0.25, t1_exp:0.2, t1_bomb:0.15, t2_bomb:0.2, t3_bomb:0.2, t3_bcap:0.25, t3_bsc:0.15, t1_dur:0.55, t1_cd:0.5, t1_tri:0.1, t1_free:0.1, t1_ore:0.1, t1_rad:0.1, t1_pcost:0.1, t4_bomb:0.15, t4_bar:0.25, t4_vein:0.25 },
    pp:   { t1_pick:0.55, t2_pick:0.55, t3_pick:0.55, t4_pick:0.55, t3_arm:0.65, t2_sc:0.45, t4_oc:0.5, t2_pp:1.9, t2_fl:1.5, t1_exp:1.35, t1_bomb:0.6, t2_bomb:0.7, t3_bomb:0.7, t3_bcap:0.5, t3_bsc:0.3, t1_tri:0.4, t1_free:0.3, t1_ore:0.4, t1_dur:0.25, t1_cd:0.25, t1_rad:0.35, t1_pcost:0.3, t4_bomb:0.5, t4_bar:0.8, t4_vein:0.9 },
    bomb: { t1_pick:0.45, t2_pick:0.45, t3_pick:0.45, t4_pick:0.45, t3_arm:0.6, t2_sc:0.35, t4_oc:0.4, t2_pp:0.7, t2_fl:0.8, t1_exp:0.4, t1_bomb:1.5, t2_bomb:1.6, t3_bomb:1.6, t3_bcap:1.7, t3_bsc:1.35, t4_bomb:1.5, t1_dur:0.3, t1_cd:0.3, t1_tri:0.2, t1_free:0.2, t1_ore:0.2, t1_rad:0.3, t1_pcost:0.2, t4_bar:0.4, t4_vein:0.5 }
  }[mode];

  function marginalGain(id, s) {
    var a = s.def, l = s.lvl;
    if (id === "t1_pick" || id === "t2_pick" || id === "t3_pick" || id === "t4_pick") return ((1 + (l + 1) * a.b / 100) / (1 + l * a.b / 100) - 1) * 100;
    if (id === "t1_bomb" || id === "t2_bomb" || id === "t3_bomb" || id === "t4_bomb") return ((1 + (l + 1) * a.b / 100) / (1 + l * a.b / 100) - 1) * 100;
    if (id === "t3_arm") return ((1 - l * 0.02) / Math.max(0.1, 1 - (l + 1) * 0.02) - 1) * 100;
    if (id === "t2_pp") return ((1 + (l + 1) * 0.05) / (1 + l * 0.05) - 1) * 100;
    if (id === "t2_fl") return ((1 - l * 0.05) / Math.max(0.15, 1 - (l + 1) * 0.05) - 1) * 100;
    if (id === "t1_exp") return ((1 + (l + 1) * 0.1) / (1 + l * 0.1) - 1) * 100;
    if (id === "t2_sc" || id === "t4_oc") return 4.5 / (1 + l * 0.15);
    if (id === "t3_bcap") return 5.0 / (1 + l * 0.15);
    if (id === "t3_bsc") return 3.5 / (1 + l * 0.15);
    return 2.2 / (1 + l * 0.15);
  }

  var summonHints = [];
  [1, 2, 3, 4].forEach(function(t) {
    var sc = Number(st.prestige.summon[t] || 0);
    var tList = ART_DEFS.filter(function(a) { return a.t === t; });
    var unl = tList.filter(function(a) { return st.prestige.items[a.id].lvl > 0; }).length;
    if (unl < tList.length && sc > 0 && sc <= budget * 0.72) {
      summonHints.push("✨ <b>Tier " + t + " Summon Artifact (" + fn(sc) + " PP):</b> Stać Cię — warto odblokować nowy artefakt, zostanie jeszcze ~" + fn(budget - sc) + " PP na ulepszenia.");
    }
  });

  var rem = budget, buys = {}, order = [];
  for (var iter = 0; iter < 150; iter++) {
    var bestId = null, bestScore = -1;
    ART_DEFS.forEach(function(a) {
      var s = sim[a.id];
      if (s.lvl <= 0 || s.lvl >= s.max || s.cost <= 0 || s.cost > rem) return;
      var score = (marginalGain(a.id, s) * (W[a.id] || 0.3)) / (s.cost / 1000);
      if (score > bestScore) { bestScore = score; bestId = a.id; }
    });
    if (!bestId) break;
    var chosen = sim[bestId];
    if (!buys[bestId]) {
      buys[bestId] = { def: chosen.def, from: chosen.lvl, to: chosen.lvl, spent: 0 };
      order.push(bestId);
    }
    rem -= chosen.cost;
    buys[bestId].spent += chosen.cost;
    chosen.lvl += 1;
    buys[bestId].to = chosen.lvl;
    chosen.cost = Math.round(chosen.cost * 1.3);
  }

  var html = "";
  if (summonHints.length) html += "<div style='margin-bottom:6px'>" + summonHints.join("<br>") + "</div>";
  if (!order.length) {
    html += "Brak możliwych zakupów dla budżetu <b>" + fn(budget) + " PP</b> (sprawdź ceny kolejnych poziomów przy artefaktach).";
  } else {
    html += "<h3>Plan zakupów dla " + fn(budget) + " PP (wydano " + fn(budget - rem) + " PP):</h3><ul>";
    order.forEach(function(id) {
      var b = buys[id], a = b.def;
      var bf = Math.round(a.b * b.from * 100) / 100, af = Math.round(a.b * b.to * 100) / 100;
      html += "<li><b>T" + a.t + " " + esc(a.n) + ":</b> <code>" + b.from + " → " + b.to + "/" + sim[id].max + "</code> (" + (bf > 0 ? "+" : "") + bf + a.u + " → " + (af > 0 ? "+" : "") + af + a.u + ") — ok. <b>" + fn(b.spent) + " PP</b></li>";
    });
    html += "</ul><div class='ok'>Pozostanie w zapasie: <b>" + fn(rem) + " PP</b> (ceny po 1. symulowanym poziomie liczone wzorem ×1.3).</div>";
  }
  if (missingPrices.length) {
    html += "<div class='wr' style='margin-top:6px'>⚠️ Brak ceny PP dla: " + esc(missingPrices.slice(0, 6).join(", ")) + (missingPrices.length > 6 ? "..." : "") + " — nie zostały wliczone. Uzupełnij ceny lub zeskanuj screena.</div>";
  }
  $("prePlanOut").innerHTML = html;
}

// ---------- CELE RUNU ----------
function buildGoal(p) {
  var ob = p.ob, nx = ob + 1, ba = nx <= 60 ? Math.round(10 * Math.pow(2.8, nx - 1)) : 0, ra = ba * p.ar, md = p.dmg * 2;
  var ms = ra > 0 && md < ra ? fn(ra - md) : null;
  if (ob === 17) return { ob: ob, title: "Zbij OB 18 → odblokujesz Fuel i otworzysz Gifts", reward: "OB 18: 240 Gemów, 100x Fuel, 30x Blue Cow, Drone Fuel, Transmuter Bar Multi", steps: [ms ? ("Podbij kilof — z Primal Meat brakuje ~" + ms + " do pancerza " + fn(ra)) : "Masz przebicie z Primal Meat — atakuj OB 18!", p.pets.Dwarf < 3 ? ("Leveluj Dwarfa (Lvl " + p.pets.Dwarf + ") klikając 1. poz. Upgrades >25 lvl") : "Dwarf gotowy — rozwijaj Craba", p.st <= 0 ? "W Drzewku kieruj SP na Gem Bomb → Stonks" : "Zostawiaj Cherry w Auto-Bomberze na noc → Battery"], done: [false, false, false], custom: false };
  if (ob === 18) return { ob: ob, title: "Ulepsz Coal Generator (OB 18) i szykuj się na ścianę OB 19", reward: "OB 19: 250 Gemów, 1x Divine Chest, 1x Freebie Sticker, Construct (W2/Veins), Tier 4, Veinseeker Suit", steps: ["Najpierw ulepsz Coal / Fuel Generator (~16 lvl) i otwórz zachowane Gifts!", ms ? ("Podbij T3 Pickaxe / Armor — z Primal Meat brakuje ~" + ms + " pod OB 19") : "Atakuj OB 19 pełnym zestawem itemów", p.pets.Dwarf < 4 ? ("Dociągnij Dwarfa powyżej Lvl " + p.pets.Dwarf) : "Rób Challenges w dół do Obelisk Armor -12%"], done: [false, false, false], custom: false };
  if (ob === 19) return { ob: ob, title: "Rozbuduj World 2: Veins, Statues i pierwsze karty rud", reward: "OB 20: 275 Gemów, 20x Gifts, Ore Income 2x (4h)", steps: ["Odblokuj Veins (pet Duck!) i stawiaj pierwsze Statues", "Zbieraj i złóć (gild) najpierw Ore Cards, potem Bar Cards", "Zdobądź 1. artefakt Tier 4 i zbieraj DP pod Veinseeker Suit"], done: [false, false, false], custom: false };
  if (ob === 20) return { ob: ob, title: "Wzmacniaj Statues i Veins pod szybki OB 21", reward: "OB 21: 300 Gemów, 80x Relic Chests, Bar Output Multi 1.05x", steps: ["Wykorzystaj Ore Income 2x na pchnięcie Statues i Tier 4", "Rozwijaj dalej pet Duck (Veins) i Rabbit (Contracts)", ms ? ("Pod OB 21 brakuje ~" + ms + " dmg z Primal Meat") : "Domknij OB 21 po resecie"], done: [false, false, false], custom: false };
  if (ob >= 21 && ob < 23) return { ob: ob, title: "Ozłóć wszystkie Statues i szykuj wejście w Stargazing (OB 23)", reward: "OB 23 odblokowuje: Stargazing, Starburst / Elixir / Void Suits", steps: ["Priorytet: złocenie wszystkich Statues zanim wejdziesz mocno w gwiazdy", "Podbijaj Vein Spawn Rate w Tier 4 i na petach", ms ? ("Pod OB " + nx + " brakuje ~" + ms + " dmg z Primal Meat") : ("Atakuj OB " + nx + " z itemami")], done: [false, false, false], custom: false };
  if (ob >= 23 && ob < 26) return { ob: ob, title: "Dociągnij Stargazing i leć po 3. drona (OB 26)", reward: "OB 26 odblokowuje: Three's A Crowd w Drzewku (3. dron za 40 SP)", steps: ["Odblokuj gwiazdy w Stargazing i pilnuj buffów z Lootbugów", "Odkładaj SP pod Three's A Crowd (40 SP po OB 26)", ms ? ("Pod OB " + nx + " brakuje ~" + ms + " dmg z Primal Meat") : ("Pchaj OB " + nx + "!")], done: [false, false, false], custom: false };
  return { ob: ob, title: "Rozwijaj wszystkie menu równolegle i przebij OB " + nx, reward: ob < 30 ? "Nast. próg: OB 30 (Archaeology)" : (ob < 35 ? "Nast. próg: OB 35 (Platinized Statues)" : (ob < 37 ? "Nast. próg: OB 37 (Fishing)" : "Nast. próg: OB 42 (World 3 Monument)")), steps: [ms ? ("Pod OB " + nx + " brakuje ~" + ms + " dmg z Primal Meat") : ("Przebijasz OB " + nx + " z Primal Meat — bij z itemami!"), "Utrzymuj Auto-Bombera (Cherry → Battery / Gem) i paliwo dronów", "Rób kolejne Challenges i leveluj wszystkie odblokowane Pety"], done: [false, false, false], custom: false };
}

function ensG(p, f) { if (p && !p.error && (f || st.runGoal.ob !== p.ob || !st.runGoal.title)) { st.runGoal = buildGoal(p); sv("iom_run_goal", JSON.stringify(st.runGoal)); } }
function renG(p) {
  if (!p || p.error) { $("mGB").textContent = $("gSB").textContent = "OB ?"; $("mGT").textContent = "Wklej JSON z gry."; $("gStp").innerHTML = ""; return; }
  ensG(p, false); var g = st.runGoal, bt = "OB " + g.ob + " → " + (g.ob + 1) + (g.custom ? " (AI)" : "");
  $("mGB").textContent = $("gSB").textContent = bt; $("mGT").textContent = $("gTit").textContent = g.title; $("mGS").textContent = $("gRew").textContent = g.reward;
  var bx = $("gStp"); bx.innerHTML = "";
  g.steps.forEach(function(tx, i) {
    var dn = !!(g.done && g.done[i]), r = document.createElement("div"); r.className = "chk" + (dn ? " dn" : "");
    r.innerHTML = '<div class="cl"><input type="checkbox"' + (dn ? " checked" : "") + '/><span>' + esc(tx) + '</span></div>';
    r.querySelector("input").onchange = function(ev) { g.done[i] = ev.target.checked; sv("iom_run_goal", JSON.stringify(st.runGoal)); renG(p); };
    bx.appendChild(r);
  });
}

// ---------- PROFIL & KALKULATORY (W TYM MODUŁ PALIWA) ----------
function updFuelModule(p) {
  var f = st.fuelState, u = f.up, j = p && !p.error && p.fu;
  if (j && j.t !== f.jt) {
    [90 - j.sec, (j.dur - 1) * 100, (j.cap - 1) * 10, j.save < 1 ? j.save * 100 : j.save, (j.xp - 1) * 20].forEach(function(v, i) {
      v = Math.max(0, Math.min(20, Math.round(v)));
      if (v !== u[i]) { u[i] = v; f.uc[i] = 0; }
    });
    f.dr.forEach(function(d, i) { if (j.g[i] !== d.g) { d.g = j.g[i]; d.x = 0; d.m = 0; } });
    f.jt = j.t; sv("iom_fuel_state", JSON.stringify(f));
  }
  var lvl = Math.max(1, f.genLvl), xpm = 1 + 0.05 * u[4];
  var cap = Math.round(lvl * 1000 * (1 + 0.1 * u[2])), sec = (p && !p.error && p.coal) || (90 - u[0]);
  var craft = Math.floor(Math.min(f.coalAmt / 50, f.gems / 5));
  var inp = function(i, k, lb, v) { return '<div style="min-width:0"><label>' + lb + '</label><input type="number" min="0" data-i="' + i + '" data-k="' + k + '" value="' + Number(v) + '"/></div>'; };
  var box = '<div class="pc u" style="margin-bottom:6px">';
  $("fuelGenBadge").textContent = "Cap " + fn(cap);
  $("hFu").textContent = fn(f.fuelAmt);
  $("gridFuelStats").innerHTML = tile("🛢️", "Możesz stworzyć", craft + " fuel (" + craft * 5 + " 💎)") +
    tile("⏳", "Pełny węgiel za", f.coalAmt >= cap ? "PEŁNY ✅" : ((cap - f.coalAmt) * sec / (11 + lvl) / 3600).toFixed(1) + " h (szac.)");
  var need = f.dr.map(function(d) { return d.g >= 10 || !d.m ? 0 : Math.ceil(Math.max(0, d.m - d.x) / (d.s * xpm)); });
  var tot = need.reduce(function(a, b) { return a + b; }, 0);
  var min = Math.min.apply(null, need.filter(function(n) { return n > 0; }));
  $("fuelNeed").textContent = "Potrzeba " + tot + " / masz " + f.fuelAmt;
  $("gridFuelDrones").innerHTML = f.dr.map(function(d, i) {
    var t = Math.ceil(Math.max(0, d.m - d.x) / xpm);
    return box + '<b>' + (need[i] === min ? "⭐ " : "") + esc(d.n) + '</b> <span style="color:var(--cy)">Grade ' + d.g + '/10' + (p && p.eq && p.eq.indexOf(d.n) >= 0 ? " • w slocie" : "") + '</span><div class="st">' + esc(d.fx) + (d.g == 0 ? ": " + esc(d.v) : "") + '</div>' +
      (d.g >= 10 ? "<div>MAX</div>" : !d.m ? "<div>Nowy Grade: wpisz Cel, Exp i Sek/fuel z gry</div>" : '<div>Do G' + (d.g + 1) + ': <b>' + need[i] + ' fuel</b> (' + Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2) + ')</div>') +
      '<div class="row">' + inp(i, "g", "Grade", d.g) + inp(i, "x", "Exp", d.x) + inp(i, "m", "Cel", d.m) + inp(i, "s", "Sek/fuel", d.s) + '</div></div>';
  }).join("");
  var gain = [100 / (89 - u[0]), 100 / (100 + u[1]), 0, 100 / (99 - u[3]), 500 / (100 + 5 * u[4])];
  var val = gain.map(function(g, i) { return u[i] >= 20 || !f.uc[i] ? 0 : g / f.uc[i] * 1000; });
  var best = val.indexOf(Math.max.apply(null, val));
  var names = ["Coal Production (-1s)", "Fuel Duration (+1%)", "Coal Capacity (+10%)", "Fuel Save Chance (+1%)", "Drone XP Gain (+5%)"];
  $("gridCoalUp").innerHTML = names.map(function(n, i) {
    var info = u[i] >= 20 ? "MAX" : !f.uc[i] ? "wpisz aktualną cenę z gry" : (i === 2 ? "tylko magazyn" : "zysk " + val[i].toFixed(2) + "% / 1000 węgla") + (f.uc[i] && f.coalAmt >= f.uc[i] ? " • stać Cię ✅" : "");
    return box + '<b>' + (i === best && val[i] ? "⭐ " : "") + n + '</b><div class="st">' + info + '</div><div class="row">' + inp(i, "u", "Poziom /20", u[i]) + inp(i, "c", "Cena", f.uc[i]) + '</div></div>';
  }).join("") + '<div class="st">⭐ = największy przyrost za węgiel (uproszczenie). Kolejne ulepszenia: generator lvl 15, 22, 24. Poziomy i Grade uzupełnia JSON.</div>';
  document.querySelectorAll("#t-fuel [data-k]").forEach(function(el) {
    el.onchange = function() {
      var i = +el.dataset.i, k = el.dataset.k, v = Math.max(0, Number(el.value) || 0);
      if (k === "u") u[i] = Math.min(20, v); else if (k === "c") f.uc[i] = v; else f.dr[i][k] = (k === "s" || k === "m") ? v || 1 : v;
      sv("iom_fuel_state", JSON.stringify(f)); updFuelModule(parsJ($("rawJson").value));
    };
  });
}

function updOC(p) {
  var g = $("gObC");
  if (!p || p.error) { g.innerHTML = '<div class="st">Wklej JSON w zakładce Plan.</div>'; $("cFRes").textContent = ""; return; }
  var nx = p.ob + 1, ba = nx <= 60 ? Math.round(10 * Math.pow(2.8, nx - 1)) : 0, ra = ba * p.ar, md = p.dmg * 2;
  $("cOB").textContent = "OB " + nx;
  $("gObC").innerHTML = tile("🛡️", "Pancerz OB " + nx, ba ? fn(ba) : "OB>60") + tile("🔻", "Po red. (" + Math.round((1 - p.ar) * 100) + "%)", ba ? fn(ra) : "-") + tile("⛏️", "Baza vs pancerz", ba ? (p.dmg > ra ? "+" + fn(p.dmg - ra) + " ✅" : "brak " + fn(ra - p.dmg)) : fn(p.dmg)) + tile("🍖", "Primal Meat", ba ? (md > ra ? "+" + fn(md - ra) + " ✅" : "brak " + fn(ra - md)) : fn(md));
  var hp = pNum($("hpIn").value), ef = p.dmg * 2.3 - ra;
  if (hp > 0 && ba > 0) {
    if (ef <= 0) $("cFRes").textContent = "Z Meat+Cake nie przebijasz " + fn(ra) + ".";
    else { var dp = ef * (1 + p.cc / 100 * (p.cd - 1)) * (1 + p.sc / 100 * (p.sd - 1)) * (1 + p.uc / 100 * (p.ud - 1)) * p.spd * (30 + p.tm); $("cFRes").textContent = "Szac.: ~" + fn(dp) + " HP/walkę → ok. " + Math.ceil(hp / Math.max(1, dp)) + " walk."; }
  } else $("cFRes").textContent = "Wpisz HP obelisku z gry, aby policzyć liczbę walk.";
}
function updCh() {
  var n = Math.max(0, +$("chN").value || 0), p = Math.max(0, Math.min(100, +$("ch3").value || 0)) / 100, ec = n * (1 + 2 * p);
  $("chRes").textContent = "Śr. " + ec.toFixed(1) + " ład. Cherry → ~" + (ec * 0.001).toFixed(2) + " stałego +1 Bomb Cap.";
}

function renTrk(p) {
  var w = $("wsL"); w.innerHTML = ""; var dw = 0;
  st.tracker.ws.forEach(function(it, idx) {
    if (it.done) dw++;
    var r = document.createElement("div");
    r.className = "chk" + (it.done ? " dn" : "");
    var left = document.createElement("div"); left.className = "cl";
    var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!it.done;
    cb.onchange = function() { it.done = cb.checked; sv("iom_tracker", JSON.stringify(st.tracker)); renTrk(p); };
    var sp = document.createElement("span"); sp.textContent = it.name;
    left.appendChild(cb); left.appendChild(sp);
    var lv = document.createElement("input"); lv.type = "text"; lv.className = "clv"; lv.placeholder = "lvl"; lv.value = it.lvl || "";
    lv.oninput = function() { it.lvl = lv.value; sv("iom_tracker", JSON.stringify(st.tracker)); };
    r.appendChild(left); r.appendChild(lv);
    if (it.custom) {
      var dl = document.createElement("button"); dl.type = "button"; dl.className = "rd cmp"; dl.textContent = "×";
      dl.onclick = function() { st.tracker.ws.splice(idx, 1); sv("iom_tracker", JSON.stringify(st.tracker)); renTrk(p); };
      r.appendChild(dl);
    }
    w.appendChild(r);
  });
  $("wsB").textContent = dw + "/" + st.tracker.ws.length;
  var gm = $("gmL"); gm.innerHTML = "";
  $("gmInfo").textContent = p && !p.error ? ("JSON: Pickaxe 1.20x=" + p.gem.pk + "/10 | Bomb Dmg/Cap=" + p.gem.bm + "/10") : "Wklej JSON.";
  st.tracker.gems.forEach(function(it) {
    var r = document.createElement("div"); r.className = "chk" + (it.done ? " dn" : "");
    r.innerHTML = '<div class="cl"><input type="checkbox"' + (it.done ? " checked" : "") + '/><span>' + esc(it.name) + '</span></div>';
    r.querySelector("input").onchange = function(e) { it.done = e.target.checked; sv("iom_tracker", JSON.stringify(st.tracker)); renTrk(p); };
    gm.appendChild(r);
  });
  $("msL").innerHTML = [
    ["Pickaxe Gem 10/10", p && p.gem.pk >= 10],
    ["OB 18: Drone Fuel + otworzyć Gifts!", p && p.ob >= 18],
    ["OB 19: World 2, Construct, Tier 4, Veins", p && p.ob >= 19],
    ["Odblokować peta Duck (5+ total pet lvl)", p && p.pets.Duck > 0],
    ["Odblokować peta Rabbit (Contracts)", p && p.pets.Rabbit > 0],
    ["Odblokować Stonks w Drzewku", p && p.st > 0],
    ["OB 23: Stargazing & nowe skafandry", p && p.ob >= 23],
    ["OB 26: 3. dron (Three's A Crowd, 40 SP)", p && p.ob >= 26],
    ["OB 30: Archaeology", p && p.ob >= 30],
    ["OB 37: Fishing", p && p.ob >= 37],
    ["OB 42: World 3 Monument", p && p.ob >= 42]
  ].map(function(x) { return '<div class="chk' + (x[1] ? " dn" : "") + '">' + (x[1] ? "✅ " : "⬜ ") + esc(x[0]) + '</div>'; }).join("");
}

function renProf(raw) {
  var p = parsJ(raw);
  var bg = $("jBdg"), gp = $("gPk"), gb = $("gBm"), gt = $("gPt"), gn = $("gBn");
  if (!p) {
    bg.textContent = "Brak JSON";
    gp.innerHTML = '<div class="st">Wklej JSON w zakładce Plan.</div>';
    gb.innerHTML = ""; gt.innerHTML = ""; gn.innerHTML = ""; $("cDyn").classList.add("hid");
    $("hOb").textContent = $("hCap").textContent = $("hFl").textContent = "-";
    updOC(null); renTrk(null); renG(null); updFuelModule(null); return;
  }
  if (p.error) { bg.textContent = "Błędny JSON"; return; }
  var pv = st.prevSnap;
  bg.textContent = p.ver + " | OB " + p.ob; $("pVer").textContent = p.ver;
  $("hOb").textContent = "#" + p.ob; $("hCap").textContent = p.cap; $("hFl").textContent = "F" + p.fl;
  $("hD1").textContent = p.eq[0] || "Dron 1"; $("hD2").textContent = p.eq[1] || "Dron 2";
  $("ch3").value = Math.round(p.ch3 * 100); updCh(); updOC(p); renG(p); renTrk(p); updFuelModule(p);

  gp.innerHTML =
    tile("⛏️", "Pickaxe Dmg", fn(p.dmg), pv ? dTag(p.dmg, pv.dmg) : "") +
    tile("🛡️", "Red. Pancerza", Math.round((1 - p.ar) * 100) + "%", pv ? dTag(pv.ar, p.ar, true) : "") +
    tile("💥", "Super/Ultra", p.sc + "% / " + p.uc + "%") +
    tile("💎", "Gem/Speed", p.gem.pk + "/10 | " + p.spd + "/s");
  $("dSum").textContent = pv ? ("Porównano z poprzednim JSON (OB #" + pv.ob + ", F" + pv.fl + ").") : "Wklej kolejny JSON, aby zobaczyć delty przyrostu.";

  gb.innerHTML =
    tile("💣", "Bomb Cap", p.bCap, pv ? dTag(p.bCap, pv.cap) : "") +
    tile("🔋", "Battery+ Cap", "+" + p.bat, pv ? dTag(p.bat, pv.bat) : "") +
    tile("🍒", "3x Cherry", Math.round(p.ch3 * 100) + "%") +
    tile("⚡", "Rech/SC", p.bRe.toFixed(2) + "x | " + p.bSC + "%");

  var totPets = p.pets.Crab + p.pets.Dwarf + p.pets.Duck + p.pets.Rabbit;
  $("ptTot").textContent = totPets + " lvl";
  gt.innerHTML = [
    ["Crab", p.pets.Crab, "🦀", "Basic Bomb (1/5000)"],
    ["Dwarf", p.pets.Dwarf, "🧔", "1. poz. Upgrades >25"],
    ["Duck", p.pets.Duck, "🦆", "Veins (OB 19)"],
    ["Rabbit", p.pets.Rabbit, "🐇", "Contracts"]
  ].map(function(x) {
    return '<div class="pc ' + (x[1] > 0 ? "u" : "l") + '"><b>' + x[2] + " " + x[0] + '</b> <span style="color:var(--cy)">' + x[1] + '/10</span><div class="st">' + x[3] + '</div><div class="pb"><div style="width:' + Math.min(100, x[1] * 10) + '%"></div></div></div>';
  }).join("");

  gn.innerHTML =
    tile("⭐", "PPx/XPx", p.ppx.toFixed(1) + "x / " + p.xpx.toFixed(1) + "x") +
    tile("🎁", "Freebies", "+" + p.fG + "g " + p.fS + "s cap " + p.fC) +
    tile("🤖", "Drony", p.dD + "% / " + p.dR + "%R / " + p.dT + "%3x") +
    tile("🌳", "Drzewko/Ch", p.sk + " węz. | " + p.ch + " | St " + p.st + "%");

  var dy = [];
  if (p.hasF) dy.push(tile("⛽", "Fuel / Coal", p.coal + "s/węgiel"));
  if (p.hasV) dy.push(tile("💎", "Veins W" + p.w, "Multi " + p.vInc.toFixed(2) + "x"));
  if (p.hasSt) dy.push(tile("🗿", "Statues", "Aktywne!"));
  if (p.hasSr) dy.push(tile("🌟", "Stars", p.starSp.toFixed(2) + "x"));
  if (p.hasFi) dy.push(tile("🎣", "Fishing", "Moc " + p.fiPw));
  $("cDyn").classList.toggle("hid", !dy.length); $("gDyn").innerHTML = dy.join("");
}

function appJ(raw, noti) {
  var cl = extJ(raw); if (!cl) { sv("iom_last_json", ""); st.lastJson = ""; renProf(""); return false; }
  var p = parsJ(cl);
  if (p && !p.error) {
    var o = parsJ(st.lastJson), beat = o && !o.error && p.ob > o.ob;
    if (o && !o.error && (o.dmg !== p.dmg || o.fl !== p.fl || o.ob !== p.ob)) {
      st.prevSnap = { ob: o.ob, fl: o.fl, dmg: o.dmg, cap: o.bCap, bat: o.bat, ar: o.ar };
      sv("iom_prev_snap", JSON.stringify(st.prevSnap));
    }
    st.lastJson = cl; $("rawJson").value = cl; sv("iom_last_json", cl);
    if (beat) ensG(p, true);
    syncSkillFromJson(p);
    renderSkillTree();
    renProf(cl);
    ["pOb", "pCap", "pFl"].forEach(function(id) { var e = $(id); e.classList.remove("fl"); void e.offsetWidth; e.classList.add("fl"); setTimeout(function() { e.classList.remove("fl"); }, 600); });
    if (noti) tst(beat ? ("🏆 Nowy cel runu OB #" + p.ob + "!") : ("✅ OB #" + p.ob + " | F" + p.fl + " | " + fn(p.dmg)));
    return true;
  }
  if (noti) tst("❌ Błędny JSON"); return false;
}

// ---------- MULTI-ZDJĘCIA ----------
function pImg(f) {
  return new Promise(function(r) {
    var fr = new FileReader();
    fr.onload = function() {
      var u = fr.result;
      if (f.size <= 2e6) { r({ b: u.split(",")[1], m: f.type || "image/jpeg", u: u }); return; }
      var im = new Image();
      im.onload = function() {
        var w = im.width, h = im.height, k = Math.min(1, 1920 / Math.max(w, h));
        w = Math.round(w * k); h = Math.round(h * k);
        var c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h);
        var d = c.toDataURL("image/jpeg", 0.9); r({ b: d.split(",")[1], m: "image/jpeg", u: d });
      };
      im.onerror = function() { r({ b: u.split(",")[1], m: f.type || "image/jpeg", u: u }); };
      im.src = u;
    };
    fr.readAsDataURL(f);
  });
}

function sImgs(pb, cb, inE, gr, cn, get, set) {
  function rn() {
    var l = get(); $(cn).textContent = l.length; $(cb).style.display = l.length ? "inline-flex" : "none"; $(gr).innerHTML = "";
    l.forEach(function(it, i) {
      var bx = document.createElement("div"); bx.className = "tbox"; bx.innerHTML = '<img src="' + it.u + '"/>';
      var dl = document.createElement("button"); dl.type = "button"; dl.className = "tdel"; dl.textContent = "×";
      dl.onclick = function() { set(get().filter(function(_, j) { return j !== i; })); rn(); };
      bx.appendChild(dl); $(gr).appendChild(bx);
    });
  }
  $(pb).onclick = function() { $(inE).click(); };
  $(inE).onchange = async function() {
    var fs = Array.prototype.slice.call($(inE).files || []), cur = get().slice(), sp = 6 - cur.length;
    if (!fs.length || sp <= 0) { $(inE).value = ""; return; }
    for (var i = 0; i < Math.min(sp, fs.length); i++) cur.push(await pImg(fs[i]));
    set(cur); rn(); $(inE).value = ""; tst("📷 " + cur.length + "/6");
  };
  $(cb).onclick = function() { set([]); $(inE).value = ""; rn(); };
}
sImgs("bPkM", "bClM", "inM", "grM", "cM", function() { return mImgs; }, function(v) { mImgs = v; });
sImgs("bPkP", "bClP", "inP", "grP", "cP", function() { return pImgs; }, function(v) { pImgs = v; });
sImgs("bPkC", "bClC", "inC", "grC", "cC", function() { return cImgs; }, function(v) { cImgs = v; });
sImgs("bPkS", "bClS", "inS", "grS", "cS", function() { return sImgsArr; }, function(v) { sImgsArr = v; });

// ---------- SILNIK AI + LIVE WEB ----------
function fmtMd(md) {
  var s = String(md).replace(/\$\$([\s\S]*?)\$\$/g, "$1").replace(/\$([^$]+)\$/g, "$1").replace(/\\text\{([^}]*)\}/g, "$1").replace(/\\mathbf\{([^}]*)\}/g, "$1").replace(/\\times/g, "×").replace(/\\cdot/g, "·").replace(/\\approx/g, "≈").replace(/\\leq/g, "≤").replace(/\\geq/g, "≥");
  return esc(s).replace(/^###? (.*)$/gm, "<h3>$1</h3>").replace(/\*\*(.*?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/^[*-] (.*)$/gm, "<li>$1</li>").replace(/(<li>.*<\/li>\n?)+/g, function(m) { return "<ul>" + m + "</ul>"; }).replace(/\n/g, "<br>");
}

async function cGem(b, m, k) {
  var r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(m) + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": k }, body: JSON.stringify(b) });
  return { ok: r.ok, status: r.status, data: await r.json() };
}
async function cFB(b, pm, k) {
  var ord = $("noFB").checked ? [pm] : [pm, "gemini-4-hydrogen", "gemini-helium", "gemini-3.8-flash", "gemini-3.6-flash"].filter(function(v, i, a) { return v && a.indexOf(v) === i; });
  var le = "", ns = [];
  for (var i = 0; i < ord.length; i++) {
    var r = await cGem(b, ord[i], k);
    if (r.ok) return { data: r.data, used: ord[i], fb: ns.join(",") };
    le = (r.data && r.data.error && r.data.error.message) || ("HTTP " + r.status);
    ns.push(ord[i] + ":" + r.status);
    if (r.status === 401 || r.status === 403) break;
  }
  throw new Error(le);
}

function buildSearchQuery(q, p, isEv) {
  var ver = (p && p.ver) || "v2.2.66", ob = (p && p.ob) || 17;
  if (isEv) return "Idle Obelisk Miner Christmas Event 2.0 December 2026 Boons Training Refinery";
  var ql = (q || "").toLowerCase(), terms = ["Idle Obelisk Miner"];
  [
    [/aktualiz|patch|wersj|v2\./, "patch notes " + ver],
    [/obelisk|pancerz|armor|przebi/, "obelisk " + (ob + 1) + " armor rewards"],
    [/pet|crab|dwarf|duck|rabbit/, "pets wiki.gg"],
    [/dron|paliw|fuel|skafand/, "drones fuel suits"],
    [/drzewk|skill/, "skill tree guide"],
    [/artefakt|presti|pp/, "prestige artifacts tier"],
    [/bomb|cherry|battery|auto/, "bombs cherry battery"],
    [/wyzwani|challeng/, "challenges wiki.gg"],
    [/workshop/, "workshop wiki.gg"],
    [/kart|card/, "cards wiki.gg"],
    [/relikt|relic/, "relics wiki.gg"],
    [/kod|code/, "codes wiki.gg"]
  ].forEach(function(pr) { if (pr[0].test(ql)) terms.push(pr[1]); });
  if (terms.length === 1) terms.push("obelisk " + ob + " " + ver + " wiki.gg");
  return terms.join(" ").slice(0, 280);
}

async function wTav(q, tk) {
  tk = (tk || "").replace(/\s+/g, ""); var hd = { "Content-Type": "application/json" };
  if (tk.indexOf("tvly-") === 0) hd.Authorization = "Bearer " + tk; else hd["X-Tavily-Access-Mode"] = "keyless";
  var cq = String(q || "Idle Obelisk Miner wiki").trim().slice(0, 350);
  var r = await fetch("https://api.tavily.com/search", { method: "POST", headers: hd, body: JSON.stringify({ query: cq.length >= 5 ? cq : "Idle Obelisk Miner wiki", search_depth: "basic", max_results: 5 }) });
  var d = await r.json().catch(function() { return {}; });
  if (!r.ok) throw new Error("Tavily " + r.status + ": " + ((d.detail && d.detail.error) || d.error || d.message || "err"));
  st.tavUse.count++; sv("iom_tavily_use", JSON.stringify(st.tavUse)); refH();
  var rs = d.results || [];
  return { t: rs.map(function(x) { return "[" + x.title + "] (" + x.url + ")\n" + x.content; }).join("\n\n"), u: rs.map(function(x) { return x.title; }) };
}

async function wWiki(q) {
  var cq = q.replace(/Idle Obelisk Miner|wiki\.gg|v\d+\.\d+\.\d+/gi, "").trim() || "Obelisk";
  var r = await fetch("https://idleobeliskminer.wiki.gg/api.php?action=query&list=search&srsearch=" + encodeURIComponent(cq) + "&srlimit=3&format=json&origin=*");
  if (!r.ok) throw new Error("Wiki " + r.status);
  var d = await r.json(), h = (d.query && d.query.search) || [];
  return { t: h.map(function(x) { return "[Wiki: " + x.title + "]\n" + x.snippet.replace(/<[^>]+>/g, ""); }).join("\n\n"), u: h.map(function(x) { return "Wiki: " + x.title; }) };
}

// ---------- SKANERY ZE ZDJĘĆ ----------
$("bScanP").onclick = async function(e) {
  sparks(e);
  var k = $("apiK").value.trim(); if (!k) { goT("t-set"); tst("⚠️ Wklej klucz Gemini"); return; }
  if (!pImgs.length) { tst("⚠️ Dodaj screeny z Prestige!"); return; }
  $("bScanP").disabled = true; $("lP").classList.add("act"); $("stP").textContent = "Skanuję Prestige...";
  try {
    var ids = ART_DEFS.map(function(a) { return a.id + "=T" + a.t + " " + a.n; }).join(", ");
    var pr = 'Odczytaj ze screenów zakładki Prestige w Idle Obelisk Miner wszystkie widoczne artefakty, ich lvl/max i cenę PP następnego poziomu oraz górne PP (+czekające) i ceny Summon. Zwróć TYLKO czysty JSON: {"pp":"1.16m","pend":"677k","summon":{"1":0,"2":0,"3":600000,"4":0},"items":{"id":{"lvl":12,"max":25,"cost":116000}}}. ID: ' + ids;
    var pts = [{ text: pr }]; pImgs.forEach(function(im) { pts.push({ inline_data: { mime_type: im.m, data: im.b } }); });
    var res = await cFB({ contents: [{ role: "user", parts: pts }] }, $("modS").value, k);
    var txt = ((res.data.candidates && res.data.candidates[0] && res.data.candidates[0].content && res.data.candidates[0].content.parts) || []).map(function(x) { return x.text || ""; }).join("");
    var j = JSON.parse(extJ(txt)), cnt = 0;
    if (j.pp) st.prestige.pp = String(j.pp); if (j.pend) st.prestige.pend = String(j.pend);
    if (j.summon) Object.keys(j.summon).forEach(function(t) { if (j.summon[t] >= 0) st.prestige.summon[t] = +j.summon[t]; });
    if (j.items) Object.keys(j.items).forEach(function(id) { if (st.prestige.items[id]) { var v = j.items[id]; if (v.lvl !== undefined) st.prestige.items[id].lvl = +v.lvl; if (v.max) st.prestige.items[id].max = +v.max; if (v.cost !== undefined) st.prestige.items[id].cost = +v.cost; cnt++; } });
    sv("iom_prestige", JSON.stringify(st.prestige)); renderPre();
    $("stP").textContent = "✅ Zaktualizowano " + cnt + " artefaktów (" + res.used + ")!"; tst("✅ Prestige zaktualizowany (" + cnt + ")");
  } catch (er) { $("stP").textContent = "Błąd skanowania: " + er.message; }
  finally { $("bScanP").disabled = false; $("lP").classList.remove("act"); }
};

$("bScanC").onclick = async function(e) {
  sparks(e);
  var k = $("apiK").value.trim(); if (!k) { goT("t-set"); tst("⚠️ Wklej klucz Gemini"); return; }
  if (!cImgs.length) { tst("⚠️ Dodaj screeny Kart!"); return; }
  $("bScanC").disabled = true; $("lC").classList.add("act"); $("stC").textContent = "Skanuję Karty...";
  try {
    var ids = CARD_DEFS.map(function(c) { return c.id + "=" + c.n; }).join(", ");
    var pr = 'Odczytaj ze screenów zakładki Cards w Idle Obelisk Miner wszystkie widoczne posiadane karty i ich rzadkość: 0=brak/szara, 1=zwykła/Standard, 2=złota/Gilded, 3=tęczowa/Polychrome, 4=czerwona/Infernal. Zwróć TYLKO czysty JSON: {"cards":{"id":2,...}}. Dopasuj wyłącznie do ID: ' + ids;
    var pts = [{ text: pr }]; cImgs.forEach(function(im) { pts.push({ inline_data: { mime_type: im.m, data: im.b } }); });
    var res = await cFB({ contents: [{ role: "user", parts: pts }] }, $("modS").value, k);
    var txt = ((res.data.candidates && res.data.candidates[0] && res.data.candidates[0].content && res.data.candidates[0].content.parts) || []).map(function(x) { return x.text || ""; }).join("");
    var j = JSON.parse(extJ(txt)), cnt = 0, src = j.cards || j;
    Object.keys(src).forEach(function(id) {
      var val = Number(src[id]);
      if (CARD_DEFS.some(function(c) { return c.id === id; }) && val >= 0 && val <= 4) { st.cards[id] = val; cnt++; }
    });
    sv("iom_cards", JSON.stringify(st.cards)); renderCards();
    $("stC").textContent = "✅ Zaktualizowano " + cnt + " kart (" + res.used + ")!"; tst("🃏 Karty zaktualizowane (" + cnt + ")");
  } catch (er) { $("stC").textContent = "Błąd skanowania: " + er.message; }
  finally { $("bScanC").disabled = false; $("lC").classList.remove("act"); }
};

$("bScanS").onclick = async function(e) {
  sparks(e);
  var k = $("apiK").value.trim(); if (!k) { goT("t-set"); tst("⚠️ Wklej klucz Gemini"); return; }
  if (!sImgsArr.length) { tst("⚠️ Dodaj screeny z Drzewka!"); return; }
  $("bScanS").disabled = true; $("lS").classList.add("act"); $("stS").textContent = "Skanuję Drzewko...";
  try {
    var ids = SKILL_NODES.map(function(n) { return n.id + "=" + n.n; }).join(", ");
    var pr = 'Odczytaj ze screenów Skill Tree w Idle Obelisk Miner widoczne węzły (złota ramka = odblokowany 1, fioletowe kolce/ciemny = zablokowany 0) oraz aktualną liczbę Skill Points (SP). Zwróć TYLKO czysty JSON: {"sp":"5","nodes":{"0":1,"1":1,"7":0}}. Lista ID: ' + ids;
    var pts = [{ text: pr }]; sImgsArr.forEach(function(im) { pts.push({ inline_data: { mime_type: im.m, data: im.b } }); });
    var res = await cFB({ contents: [{ role: "user", parts: pts }] }, $("modS").value, k);
    var txt = ((res.data.candidates && res.data.candidates[0] && res.data.candidates[0].content && res.data.candidates[0].content.parts) || []).map(function(x) { return x.text || ""; }).join("");
    var j = JSON.parse(extJ(txt)), cnt = 0;
    if (j.sp !== undefined && j.sp !== "") st.skillTree.sp = String(j.sp);
    if (j.nodes) Object.keys(j.nodes).forEach(function(id) { st.skillTree.nodes[id] = j.nodes[id] ? 1 : 0; cnt++; });
    sv("iom_skill_tree", JSON.stringify(st.skillTree)); renderSkillTree();
    $("stS").textContent = "✅ Zaktualizowano " + cnt + " węzłów (" + res.used + ")!"; tst("🌳 Drzewko zaktualizowane (" + cnt + ")");
  } catch (er) { $("stS").textContent = "Błąd skanowania: " + er.message; }
  finally { $("bScanS").disabled = false; $("lS").classList.remove("act"); }
};

function renHE() {
  $("hCnt").textContent = st.history.length + " tur";
  var e = $("hEd");
  if (!st.history.length) { e.innerHTML = '<div class="st">Brak zapisanych tur.</div>'; return; }
  e.innerHTML = "";
  st.history.forEach(function(t, i) {
    var d = document.createElement("div"); d.className = "hi";
    d.innerHTML = '<div class="hh"><span>#' + (i + 1) + " " + esc(String(t.user || "").slice(0, 34)) + '</span><button class="rd cmp" type="button">Usuń</button></div><div class="hb">' + esc(String(t.model || "").slice(0, 120)) + '</div>';
    d.querySelector("button").onclick = function() { st.history.splice(i, 1); sv("iom_history", JSON.stringify(st.history)); renHE(); tst("🗑️ Usunięto turę #" + (i + 1)); };
    e.appendChild(d);
  });
}

async function runA(ev) {
  var k = $("apiK").value.trim(); if (!k) { goT("t-set"); tst("⚠️ Wklej klucz Gemini"); return; }
  var p = parsJ($("rawJson").value), btn = $("bAsk"), ld = $("lM"), lt = $("ltM"), stE = $("stM"), out = $("outM"), ims = mImgs;
  var q = ($("uPr").value.trim() || "Co mam teraz zrobić krok po kroku?");
  btn.disabled = true; ld.classList.add("act"); var wc = "", wu = [];
  try {
    if ($("uWeb").checked) {
      var sq = buildSearchQuery(q, p, ev); lt.textContent = "Szukam: " + sq.slice(0, 38) + "...";
      try { var w = await wTav(sq, $("tavK").value); wc = w.t; wu = w.u; $("apiS").textContent = "🌐 Szukanie OK (" + wu.length + " źródeł)"; }
      catch (we) { $("apiS").textContent = "❌ " + we.message; lt.textContent = "Sprawdzam wiki.gg..."; try { var wk = await wWiki(sq); wc = wk.t; wu = wk.u; } catch (wke) {} }
    }
    var fuelText = "PALIWO: Gen Lvl=" + $("inGenLvl").value + ", Węgiel=" + $("inCoalAmt").value + ", Kanistry=" + $("inFuelAmt").value + ", drony: " + st.fuelState.dr.map(function(d) { return d.n + " G" + d.g + " " + d.x + "/" + d.m; }).join(", ") + ", coal upg (prod/dur/cap/save/xp): " + st.fuelState.up.join("/");
    var ut = "PYTANIE: " + q + "\n" +
      (st.runGoal && st.runGoal.title ? ("AKTUALNY CEL RUNU: " + st.runGoal.title + "\n") : "") +
      preText() + "\n" +
      skillText() + "\n" +
      cardsText() + "\n" +
      fuelText + "\n" +
      "WORKSHOP: " + (st.tracker.ws.filter(function(x) { return x.done; }).map(function(x) { return x.name + (x.lvl ? "(" + x.lvl + ")" : ""); }).join(", ") || "brak") + "\n" +
      "GEM UNLOCKS: " + (st.tracker.gems.filter(function(x) { return x.done; }).map(function(x) { return x.name; }).join(", ") || "brak") + "\n" +
      (ims.length ? ("DOŁĄCZONO SCREENÓW: " + ims.length + "\n") : "") +
      ($("walIn").value ? ("PORTFEL: " + $("walIn").value + "\n") : "") +
      (p && !p.error ? ("STATS: " + JSON.stringify(p) + "\n") : "") +
      (wc ? ("AKTUALNE DANE Z INTERNETU:\n" + wc.slice(0, 6000)) : "");
    var cts = []; st.history.slice(-6).forEach(function(t) { cts.push({ role: "user", parts: [{ text: t.user }] }); cts.push({ role: "model", parts: [{ text: t.model }] }); });
    var cp = [{ text: ut }]; ims.forEach(function(im) { cp.push({ inline_data: { mime_type: im.m, data: im.b } }); }); cts.push({ role: "user", parts: cp });
    lt.textContent = ims.length ? ("Wysyłam " + ims.length + " zdj....") : "Wykuwam plan...";
    var res = await cFB({ system_instruction: { parts: [{ text: SYS }] }, contents: cts }, $("modS").value, k);
    var rep = ((res.data.candidates && res.data.candidates[0] && res.data.candidates[0].content && res.data.candidates[0].content.parts) || []).map(function(x) { return x.text || ""; }).join("\n").trim() || "Brak odpowiedzi.";
    lRep = rep;
    out.innerHTML = fmtMd(rep) + (wu.length ? '<div class="srcs">🌐 ' + wu.map(esc).join(" • ") + '</div>' : "");
    stE.textContent = "Gotowe (" + res.used + (wu.length ? " + Web" : "") + (ims.length ? ", " + ims.length + " zdj." : "") + (res.fb ? " | fb: " + res.fb : "") + ")";
    st.history.push({ user: q + (p && !p.error ? " | OB:" + p.ob : ""), model: rep });
    if (st.history.length > 12) st.history = st.history.slice(-12);
    sv("iom_history", JSON.stringify(st.history)); renHE(); tst("✅ Gotowe!");
  } catch (e) { out.textContent = "Błąd: " + e.message; }
  finally { btn.disabled = false; ld.classList.remove("act"); }
}

// Init & Bindings
$("apiK").value = st.apiKey; $("tavK").value = st.tavilyKey; $("modS").value = st.model; $("noFB").checked = st.noFallback; $("uWeb").checked = st.useWeb; $("rawJson").value = st.lastJson;
$("inGenLvl").value = st.fuelState.genLvl; $("inCoalAmt").value = st.fuelState.coalAmt; $("inFuelAmt").value = st.fuelState.fuelAmt; $("inGems").value = st.fuelState.gems;

function svFuel() {
  var f = st.fuelState;
  f.genLvl = Number($("inGenLvl").value || 1); f.coalAmt = Number($("inCoalAmt").value || 0);
  f.fuelAmt = Number($("inFuelAmt").value || 0); f.gems = Number($("inGems").value || 0);
  sv("iom_fuel_state", JSON.stringify(f)); updFuelModule(parsJ($("rawJson").value));
}
["inGenLvl", "inCoalAmt", "inFuelAmt", "inGems"].forEach(function(i) { $(i).oninput = $(i).onchange = svFuel; });

$("apiK").oninput = function() { sv("iom_api_key", $("apiK").value.trim()); refH(); };
$("tavK").oninput = function() { sv("iom_tavily_key", $("tavK").value.replace(/\s+/g, "")); };
$("modS").onchange = function() { sv("iom_model", $("modS").value); refH(); };
$("noFB").onchange = function() { sv("iom_no_fb", $("noFB").checked ? "1" : "0"); };
$("uWeb").onchange = function() { sv("iom_web_search", $("uWeb").checked ? "1" : "0"); refH(); };
$("prPP").oninput = function() { st.prestige.pp = $("prPP").value; sv("iom_prestige", JSON.stringify(st.prestige)); };
$("prPend").oninput = function() { st.prestige.pend = $("prPend").value; sv("iom_prestige", JSON.stringify(st.prestige)); };
$("bUseFreePP").onclick = function(e) { sparks(e); $("prBudget").value = $("prPP").value || st.prestige.pp || ""; calcPrePlan(); };
$("bUseAllPP").onclick = function(e) {
  sparks(e);
  var sum = pNum($("prPP").value || st.prestige.pp) + pNum($("prPend").value || st.prestige.pend);
  $("prBudget").value = sum > 0 ? fn(sum) : "";
  calcPrePlan();
};
$("bPlanPreLocal").onclick = function(e) { sparks(e); calcPrePlan(); };
$("bPlanPreAi").onclick = async function(e) {
  sparks(e);
  var k = $("apiK").value.trim(); if (!k) { goT("t-set"); tst("⚠️ Wklej klucz Gemini"); return; }
  var bud = $("prBudget").value.trim() || st.prestige.pp || "";
  if (!bud) { tst("⚠️ Wpisz najpierw ile masz PP"); return; }
  var modeLabel = $("prMode").options[$("prMode").selectedIndex].text;
  var p = parsJ($("rawJson").value);
  $("bPlanPreAi").disabled = true; $("lPrePlan").classList.add("act");
  try {
    var ask = "Zrób dokładny, optymalny plan wydania dokładnie " + bud + " PP w zakładce Prestige.\nPriorytet gracza: " + modeLabel + "\n" +
      preText() + "\n" + skillText() + "\n" + cardsText() + "\n" +
      (p && !p.error ? ("STATS: OB=" + p.ob + ", PickaxeDmg=" + fn(p.dmg) + ", ArmorMult=" + p.ar + ", PPx=" + p.ppx) : "");
    var res = await cFB({ system_instruction: { parts: [{ text: SYS }] }, contents: [{ role: "user", parts: [{ text: ask }] }] }, $("modS").value, k);
    var rep = ((res.data.candidates && res.data.candidates[0] && res.data.candidates[0].content && res.data.candidates[0].content.parts) || []).map(function(x) { return x.text || ""; }).join("\n").trim() || "Brak odpowiedzi.";
    $("prePlanOut").innerHTML = fmtMd(rep) + '<div class="st" style="margin-top:6px">Wygenerowano: ' + esc(res.used) + "</div>";
    tst("🤖 Plan PP gotowy!");
  } catch (er) { $("prePlanOut").textContent = "Błąd AI: " + er.message; }
  finally { $("bPlanPreAi").disabled = false; $("lPrePlan").classList.remove("act"); }
};

$("skSP").oninput = function() { st.skillTree.sp = $("skSP").value; sv("iom_skill_tree", JSON.stringify(st.skillTree)); renderSkillTree(); };
$("bSyncSkJ").onclick = function(e) { sparks(e); var p = parsJ($("rawJson").value); if (syncSkillFromJson(p)) { renderSkillTree(); tst("🔄 Zsynchronizowano Drzewko z JSON"); } else tst("⚠️ Wklej najpierw JSON"); };
$("hpIn").oninput = function() { updOC(parsJ($("rawJson").value)); };
$("chN").oninput = $("ch3").oninput = updCh;
document.querySelectorAll(".chip:not(.ev-chip)").forEach(function(b) { b.onclick = function(e) { sparks(e); $("uPr").value = b.dataset.q; tst("Wybrano pytanie"); }; });
$("bPaste").onclick = async function(e) { sparks(e); try { var c = await navigator.clipboard.readText(); if (c) appJ(c, true); else tst("Pusty schowek"); } catch (er) { tst("Przytrzymaj i Wklej"); } };
// Android/PWA: importuj eksport JSON gry przez systemowy selektor plikow.
$("bLoadGameFile").onclick = function(e) { sparks(e); $("gameSaveFile").click(); };
$("gameSaveFile").addEventListener("change", async function() {
  var f = this.files && this.files[0]; if (!f) return;
  try {
    if (f.size > 10 * 1024 * 1024) throw new Error("Plik jest większy niż 10 MB");
    var raw = await f.text();
    if (!parsJ(raw) || parsJ(raw).error) throw new Error("To nie wygląda na eksport JSON z Idle Obelisk Miner");
    if (appJ(raw, true)) tst("📂 Wczytano zapis gry: " + f.name);
  } catch (err) { tst("❌ Import: " + err.message); }
  finally { this.value = ""; }
});
$("bParse").onclick = function(e) { sparks(e); appJ($("rawJson").value, true); };
$("bClrJ").onclick = function(e) { sparks(e); $("rawJson").value = ""; appJ("", true); };
$("rawJson").addEventListener("paste", function(e) { var t = e.clipboardData && e.clipboardData.getData("text"); if (t && t.indexOf("{") !== -1) { e.preventDefault(); appJ(t, true); } });
var rT = null; $("rawJson").addEventListener("input", function() { clearTimeout(rT); rT = setTimeout(function() { var v = $("rawJson").value.trim(); if (!v) { appJ("", false); return; } var t = parsJ(extJ(v)); if (t && !t.error) appJ(v, true); }, 300); });
$("bAddWs").onclick = function() { var n = $("nWs").value.trim(); if (!n) return; st.tracker.ws.push({ id: "c" + Date.now(), name: n, done: true, lvl: "", custom: true }); $("nWs").value = ""; sv("iom_tracker", JSON.stringify(st.tracker)); renTrk(parsJ($("rawJson").value)); tst("✅ Dodano"); };
$("bCpM").onclick = async function() { if (lRep) try { await navigator.clipboard.writeText(lRep); tst("📋 Skopiowano plan!"); } catch (e) {} };
$("bAsk").onclick = function(e) { sparks(e); runA(false); };
$("bRstG").onclick = function() { var p = parsJ($("rawJson").value); if (p && !p.error) { ensG(p, true); renG(p); tst("↺ Auto-cel"); } };
$("bGenG").onclick = async function() {
  var k = $("apiK").value.trim(), p = parsJ($("rawJson").value); if (!k || !p || p.error) return tst("Wklej klucz i JSON");
  $("gAiS").textContent = "Tworzę cel...";
  try {
    var r = await cFB({ system_instruction: { parts: [{ text: SYS }] }, contents: [{ role: "user", parts: [{ text: 'Zwróć TYLKO JSON {"title":"...","reward":"...","steps":["1","2","3"]}. ' + preText() + " " + skillText() + " " + cardsText() + " " + JSON.stringify(p) }] }] }, $("modS").value, k);
    var tx = ((r.data.candidates[0].content.parts) || []).map(function(x) { return x.text || ""; }).join(""), j = JSON.parse(extJ(tx));
    if (j.title && Array.isArray(j.steps)) { st.runGoal = { ob: p.ob, title: j.title, reward: j.reward || "", steps: j.steps.slice(0, 4), done: [false, false, false], custom: true }; sv("iom_run_goal", JSON.stringify(st.runGoal)); renG(p); $("gAiS").textContent = "✅ Gotowe!"; }
  } catch (e) { $("gAiS").textContent = "Błąd: " + e.message; }
};
$("bTW").onclick = async function() { try { var r = await wTav("Idle Obelisk Miner v2.2.66", $("tavK").value); $("apiS").textContent = "✅ OK (" + r.u.length + " wyników)"; } catch (e) { $("apiS").textContent = "❌ " + e.message; } };
$("bFMod").onclick = async function() {
  var k = $("apiK").value.trim(); if (!k) return;
  try {
    var r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?key=" + encodeURIComponent(k)), d = await r.json();
    var ms = (d.models || []).filter(function(m) { return (m.supportedGenerationMethods || []).indexOf("generateContent") !== -1 && m.name.indexOf("gemini") !== -1; }).map(function(m) { return m.name.replace("models/", ""); });
    if (ms.length) { $("modS").innerHTML = ""; ms.forEach(function(id) { var o = document.createElement("option"); o.value = id; o.textContent = id; $("modS").appendChild(o); }); $("modS").value = ms.indexOf("gemini-4-hydrogen") !== -1 ? "gemini-4-hydrogen" : ms[0]; sv("iom_model", $("modS").value); refH(); $("apiS").textContent = "Załadowano " + ms.length; }
  } catch (e) { $("apiS").textContent = "Błąd: " + e.message; }
};

var mm = "in";
$("bExM").onclick = async function() {
  var o = { history: st.history, tracker: st.tracker, prevSnap: st.prevSnap, runGoal: st.runGoal, prestige: st.prestige, cards: st.cards, skillTree: st.skillTree, fuelState: st.fuelState };
  if ($("exJ").checked) o.lastJson = $("rawJson").value;
  var d = JSON.stringify(o);
  try { await navigator.clipboard.writeText(d); tst("💾 Skopiowano (" + (Math.round(d.length / 1024 * 10) / 10) + " KB)"); }
  catch (e) { mm = "ex"; $("mTi").textContent = "Eksport"; $("mTx").value = d; $("mOk").style.display = "none"; $("mM").classList.add("open"); }
};
$("bImM").onclick = function() { mm = "in"; $("mTi").textContent = "Wgraj pamięć"; $("mTx").value = ""; $("mOk").style.display = "inline-flex"; $("mM").classList.add("open"); };
$("mNo").onclick = function() { $("mM").classList.remove("open"); };
$("mOk").onclick = function() {
  if (mm !== "in") return;
  try {
    var p = JSON.parse($("mTx").value.trim());
    if (Array.isArray(p.history)) { st.history = p.history; sv("iom_history", JSON.stringify(st.history)); renHE(); }
    if (p.tracker) { st.tracker = p.tracker; sv("iom_tracker", JSON.stringify(st.tracker)); }
    if (p.prestige) { st.prestige = p.prestige; sv("iom_prestige", JSON.stringify(st.prestige)); renderPre(); }
    if (p.cards) { st.cards = p.cards; sv("iom_cards", JSON.stringify(st.cards)); renderCards(); }
    if (p.skillTree) { st.skillTree = p.skillTree; sv("iom_skill_tree", JSON.stringify(st.skillTree)); renderSkillTree(); }
    if (p.runGoal) { st.runGoal = p.runGoal; sv("iom_run_goal", JSON.stringify(st.runGoal)); }
    if (p.prevSnap) { st.prevSnap = p.prevSnap; sv("iom_prev_snap", JSON.stringify(st.prevSnap)); }
    if (p.fuelState && p.fuelState.dr) { st.fuelState = p.fuelState; sv("iom_fuel_state", JSON.stringify(st.fuelState)); $("inGenLvl").value = st.fuelState.genLvl; $("inCoalAmt").value = st.fuelState.coalAmt; $("inFuelAmt").value = st.fuelState.fuelAmt; }
    if (p.lastJson) appJ(p.lastJson, false);
    renProf(st.lastJson); $("mM").classList.remove("open"); tst("📥 Wgrano!");
  } catch (e) { tst("❌ Błędny JSON"); }
};
$("bClM2").onclick = function() { if (confirm("Wyczyścić pamięć rozmów?")) { st.history = []; sv("iom_history", "[]"); renHE(); } };

if (st.lastJson) syncSkillFromJson(parsJ(st.lastJson));
refH(); renderPre(); renderCards(); renderSkillTree(); renProf(st.lastJson); renHE(); updCh();
if ("serviceWorker" in navigator) window.addEventListener("load", function() { navigator.serviceWorker.register("./sw.js").catch(function() {}); });