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

function defFuel() {
  return {
    genLvl: 14, coalAmt: 931, fuelAmt: 80, gems: 4827,
    up: [0, 0, 0, 0, 0],
    uc: [500, 750, 1000, 1500, 3000],
    dr: [
      { n: "Midas", g: 0, x: 200, m: 3000, s: 200, fx: "Gold Value When Ore Destroyed", v: "+120% → +138%" },
      { n: "Frogger", g: 0, x: 180, m: 3500, s: 180, fx: "Bombs Fired Without Using Charges", v: "5 → 6" },
      { n: "Bomb Bear", g: 0, x: 0, m: 2000, s: 240, fx: "Lootbug Spawn Rate", v: "+30% → +33%" },
      { n: "Chain", g: 0, x: 0, m: 2500, s: 220, fx: "Golden Floor Multiplier", v: "+50% → +60%" }
    ]
  };
}

function defSim() {
  return {
    buffs: { meat: true, cake: true, coffee: true, apple: true, pike: true, plums: true, burger: false, cow: false },
    hp: "",
    ob: ""
  };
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
  skillTree: sp(ld("iom_skill_tree", "null"), { sp: "", nodes: {} }),
  fuelState: sp(ld("iom_fuel_state", "null"), defFuel()),
  tavUse: Object.assign({ month: "", count: 0 }, sp(ld("iom_tavily_use", "{}"), {})),
  runGoal: sp(ld("iom_run_goal", "null"), { ob: -1, title: "", reward: "", steps: [], done: [], custom: false }),
  simState: sp(ld("iom_sim_state", "null"), defSim()),
  codesUsed: sp(ld("iom_codes_used", "{}"), {}),
  codesList: sp(ld("iom_codes_list", "null"), DEFAULT_CODES.slice()),
  stars: sp(ld("iom_stars", "{}"), {})
};
if (!st.fuelState || !Array.isArray(st.fuelState.dr)) st.fuelState = defFuel();
if (!Array.isArray(st.history)) st.history = [];
if (!st.skillTree || !st.skillTree.nodes) st.skillTree = { sp: "", nodes: {} };
if (!st.simState || !st.simState.buffs) st.simState = defSim();
if (!st.codesUsed || typeof st.codesUsed !== "object") st.codesUsed = {};
if (!Array.isArray(st.codesList) || !st.codesList.length) st.codesList = DEFAULT_CODES.slice();
if (!st.stars || typeof st.stars !== "object") st.stars = {};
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
  "Drony: [0]=Bomb Bear, [1]=Chain, [2]=Midas, [3]=Frogger."
].join("\n");

var mImgs = [], sImgsArr = [];
var lRep = "", selectedSkillId = null, cdFilterNew = true;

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
$("bOpenG").onclick = function() { goT("t-prof"); };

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
    var hasVeinRes = Array.isArray(s.vein_researched_array)
      ? s.vein_researched_array.some(function(x) { return x > 0; })
      : Number(s.vein_researched_array || 0) > 0;
    return {
      ver: d.version || "?", ob: Number(s.obelisk_level || 0), cap: Number(s.xp_level_cap || 0), fl: Number(s.current_floor || 0), w: Number(s.worlds_unlocked || 1),
      dmg: Number(s.pickaxe_damage || 0), spd: Number(s.pickaxe_attack_speed_per_second || 1),
      cc: Number(s.pickaxe_crit_chance || 0), cd: Number(s.pickaxe_crit_damage || 2),
      sc: Number(s.pickaxe_super_crit_chance || 0), sd: Number(s.pickaxe_super_crit_damage || 2),
      uc: Number(s.pickaxe_ultra_crit_chance || 0), ud: Number(s.pickaxe_ultra_crit_damage || 3),
      oc: Number(s.pickaxe_omega_crit_chance || 0), od: Number(s.pickaxe_omega_crit_damage || 2),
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
      fu: s.coal_generation_seconds === undefined ? null : {
        t: d.time, sec: s.coal_generation_seconds,
        dur: s.coal_fuel_duration_multi || 1,
        cap: s.coal_capacity_multi || 1,
        save: s.coal_fuel_save_chance || 0,
        xp: s.coal_drone_exp_multi || 1,
        g: ["midas", "frogger", "bear", "chain"].map(function(n) { return Number(s[n + "_fuel_grade"] || 0); })
      },
      hasF: hasF, coal: Number(s.coal_generation_seconds || 90), vInc: Number(s.vein_income_multi || 1),
      hasV: Number(s.worlds_unlocked || 1) >= 2 || Number(s.vein_income_multi || 1) > 1.05 || hasVeinRes,
      hasSt: Object.keys(s).some(function(k) { return k.indexOf("statue_") === 0 && s[k] > 0; }),
      hasSr: (s.star_spawn_rate || 1) > 1 || (s.star_auto_catch_chance || 0) > 0,
      hasFi: (s.fishing_upgrades_array || []).some(function(x) { return x > 0; }),
      fiPw: Number(s.fishing_rod_power || 10),
      starSp: Number(s.star_spawn_rate || 1),
      starAC: Number(s.star_auto_catch_chance || 0)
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

// ---------- AKTYWNE KODY (OD NAJNOWSZEGO) ----------
function renCodes() {
  var list = st.codesList || [];
  var usedCount = 0;
  list.forEach(function(it) { if (st.codesUsed[it.c]) usedCount++; });
  $("cdCnt").textContent = usedCount + "/" + list.length + " użyte";
  $("bCdNew").className = "sec cmp" + (cdFilterNew ? " act" : "");
  $("bCdAll").className = "sec cmp" + (!cdFilterNew ? " act" : "");

  var wrap = $("cdList");
  wrap.innerHTML = "";
  var shown = list.filter(function(it) { return !cdFilterNew || !st.codesUsed[it.c]; });
  if (!shown.length) {
    wrap.innerHTML = '<div class="ok" style="text-align:center;padding:8px">Wszystkie znane kody masz już odhaczone! ✅</div>';
    return;
  }
  shown.forEach(function(it) {
    var used = !!st.codesUsed[it.c];
    var row = document.createElement("div");
    row.className = "cd-row" + (used ? " used" : "") + (it.isNew && !used ? " isnew" : "");
    row.innerHTML =
      '<input type="checkbox"' + (used ? " checked" : "") + '/>' +
      '<div class="cd-info">' +
        '<div class="cd-code"><span>' + esc(it.c) + '</span>' + (it.isNew && !used ? '<span class="cd-tag">NOWY</span>' : '') + '</div>' +
        '<div class="cd-rew">' + esc(it.r || "Darmowe nagrody") + '</div>' +
      '</div>' +
      '<button class="sec cmp" type="button">📋</button>';
    row.querySelector("input").onchange = function(ev) {
      st.codesUsed[it.c] = ev.target.checked ? 1 : 0;
      sv("iom_codes_used", JSON.stringify(st.codesUsed));
      renCodes();
    };
    row.querySelector("button").onclick = async function() {
      try { await navigator.clipboard.writeText(it.c); tst("📋 Skopiowano: " + it.c); }
      catch (e) { tst("Kod: " + it.c); }
    };
    wrap.appendChild(row);
  });
}

function addCode(codeStr, rewStr, toTop) {
  var c = String(codeStr || "").trim().toUpperCase().replace(/[^A-Z0-9_]/g, "");
  if (!c || c.length < 2) return false;
  var exists = st.codesList.some(function(x) { return x.c === c; });
  if (exists) return false;
  var obj = { c: c, r: rewStr || "Dodany ręcznie", isNew: true };
  if (toTop) st.codesList.unshift(obj); else st.codesList.push(obj);
  sv("iom_codes_list", JSON.stringify(st.codesList));
  return true;
}

async function fetchLiveCodes() {
  var btn = $("bCdFetch"), stEl = $("cdStatus");
  var k = $("apiK").value.trim();
  if (!k) { goT("t-set"); tst("⚠️ Do sprawdzania z sieci wklej klucz Gemini"); return; }
  btn.disabled = true; stEl.textContent = "Szukam najnowszych kodów...";
  try {
    var txt = "";
    try {
      var w = await wTav("Idle Obelisk Miner active codes December 2026 newest wiki", $("tavK").value);
      txt = w.t;
    } catch (e) {
      var wk = await wWiki("Codes");
      txt = wk.t;
    }
    var pr = 'Z poniższego tekstu wyciągnij AKTYWNE (nie wygasłe!) kody do gry Idle Obelisk Miner, ułożone OD NAJNOWSZEGO do najstarszego. Zwróć TYLKO czysty JSON tablicy obiektów: [{"c":"KOD","r":"nagroda"}]. Tekst:\n' + txt.slice(0, 5500);
    var res = await cFB({ contents: [{ role: "user", parts: [{ text: pr }] }] }, $("modS").value, k);
    var out = ((res.data.candidates && res.data.candidates[0] && res.data.candidates[0].content && res.data.candidates[0].content.parts) || []).map(function(x) { return x.text || ""; }).join("");
    var a = out.indexOf("["), b = out.lastIndexOf("]");
    if (a === -1 || b <= a) throw new Error("Nie znaleziono listy kodów w odpowiedzi AI");
    var arr = JSON.parse(out.slice(a, b + 1));
    var added = 0;
    for (var i = arr.length - 1; i >= 0; i--) {
      if (arr[i] && arr[i].c && addCode(arr[i].c, arr[i].r || "Z sieci", true)) added++;
    }
    renCodes();
    stEl.textContent = added > 0 ? ("✅ Dodano " + added + " nowych kodów na górę listy!") : "✅ Lista jest aktualna — brak nowszych kodów.";
    tst(added > 0 ? ("🎟️ +" + added + " nowych kodów!") : "✅ Brak nowych kodów");
  } catch (er) {
    stEl.textContent = "Błąd sprawdzania: " + er.message;
  } finally {
    btn.disabled = false;
  }
}

// ---------- TRACKER GWIAZD (STARGAZING OB 23+) ----------
function updStarTimer() {
  var el = $("stRotTimer");
  if (!el) return;
  var now = new Date();
  var secsInHalf = (now.getMinutes() % 30) * 60 + now.getSeconds();
  var left = Math.max(0, 1800 - secsInHalf);
  var m = Math.floor(left / 60), s = left % 60;
  el.textContent = "🔄 Rotacja pięter gwiazd (:00 / :30) za " + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}

function renStars(p) {
  var unlocked = 0, totalLvl = 0;
  STAR_DEFS.forEach(function(s) {
    var d = st.stars[s.id] || { u: 0, l: 0 };
    if (d.u) unlocked++;
    totalLvl += Number(d.l || 0);
  });
  var nextCost = unlocked === 0 ? "1 gem" : (fn(250 * (unlocked + 1)) + " gemów");
  $("stBadge").textContent = unlocked + "/" + STAR_DEFS.length + " odkryte";
  $("stStats").innerHTML =
    tile("✨", "Star Spawn Rate", p && !p.error ? (p.starSp.toFixed(2) + "×") : "-") +
    tile("🎯", "Auto-Catch %", p && !p.error ? (Math.round(p.starAC * (p.starAC <= 1 ? 100 : 1)) + "%") : "-") +
    tile("💎", "Nast. odkrycie", unlocked >= STAR_DEFS.length ? "MAX (12/12)" : nextCost) +
    tile("⭐", "Suma poziomów", totalLvl + " lvl");

  var grid = $("stGrid");
  grid.innerHTML = "";
  STAR_DEFS.forEach(function(s) {
    var d = st.stars[s.id] || { u: 0, l: 0 };
    var pct = Math.min(100, (Number(d.l || 0) / s.max) * 100);
    var card = document.createElement("div");
    card.className = "st-card" + (d.u ? " on" : " off");
    card.innerHTML =
      '<div class="st-top">' +
        '<label class="st-nm" style="margin:0"><input type="checkbox"' + (d.u ? " checked" : "") + '/><span>' + s.sym + " " + esc(s.n) + '</span></label>' +
        '<input type="number" min="0" max="99" class="st-lvl" value="' + Number(d.l || 0) + '"/>' +
      '</div>' +
      '<div class="st-perk">' + esc(s.perk) + ' (baz. max ' + s.max + ')</div>' +
      '<div class="pb"><div style="width:' + pct.toFixed(0) + '%"></div></div>';
    card.querySelector('input[type=checkbox]').onchange = function(ev) {
      var cur = st.stars[s.id] || { u: 0, l: 0 };
      cur.u = ev.target.checked ? 1 : 0;
      st.stars[s.id] = cur;
      sv("iom_stars", JSON.stringify(st.stars));
      renStars(parsJ($("rawJson").value));
    };
    card.querySelector('input[type=number]').onchange = function(ev) {
      var lv = Math.max(0, Math.min(99, parseInt(ev.target.value, 10) || 0));
      var cur = st.stars[s.id] || { u: 0, l: 0 };
      cur.l = lv;
      if (lv > 0) cur.u = 1;
      st.stars[s.id] = cur;
      sv("iom_stars", JSON.stringify(st.stars));
      renStars(parsJ($("rawJson").value));
    };
    grid.appendChild(card);
  });
}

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
  bt.style.display = (!unl && n.lv && n.lv > skOB) ? "none" : "inline-flex";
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
        (av ? "" : ' <small style="color:var(--mt)">(po wcześniejszym)</small>') +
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

function ensG(p, f) {
  if (p && !p.error && (f || st.runGoal.ob !== p.ob || !st.runGoal.title)) {
    st.runGoal = buildGoal(p);
    sv("iom_run_goal", JSON.stringify(st.runGoal));
  }
}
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

// ---------- PALIWO & WĘGIEL (OB 18+) ----------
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
  var posNeed = need.filter(function(n) { return n > 0; });
  var min = posNeed.length ? Math.min.apply(null, posNeed) : 0;
  $("fuelNeed").textContent = "Potrzeba " + tot + " / masz " + f.fuelAmt;
  $("gridFuelDrones").innerHTML = f.dr.map(function(d, i) {
    var t = Math.ceil(Math.max(0, d.m - d.x) / xpm);
    return box + '<b>' + (need[i] > 0 && need[i] === min ? "⭐ " : "") + esc(d.n) + '</b> <span style="color:var(--cy)">Grade ' + d.g + '/10' + (p && p.eq && p.eq.indexOf(d.n) >= 0 ? " • w slocie" : "") + '</span><div class="st">' + esc(d.fx) + (d.g === 0 ? ": " + esc(d.v) : "") + '</div>' +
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
      if (k === "u") u[i] = Math.min(20, v);
      else if (k === "c") f.uc[i] = v;
      else if (k === "g") f.dr[i].g = Math.min(10, v);
      else f.dr[i][k] = (k === "s" || k === "m") ? v || 1 : v;
      sv("iom_fuel_state", JSON.stringify(f)); updFuelModule(parsJ($("rawJson").value));
    };
  });
}

// ---------- SYMULATOR WALKI Z OBELISKIEM ----------
var SIM_BUFFS = [
  { id: "meat",   lb: "🍖 Primal Meat",   fx: "+100% DMG", t1: true },
  { id: "cake",   lb: "🧁 Rock Cake",     fx: "+30% DMG",  t1: true },
  { id: "coffee", lb: "☕ Banana Coffee", fx: "×1.20 SPD", t1: true },
  { id: "apple",  lb: "🍎 Apple",         fx: "+10% Crit", t1: true },
  { id: "pike",   lb: "🐟 Pike",          fx: "+0.3x CD",  t1: true },
  { id: "plums",  lb: "🍇 Juicy Plums",   fx: "+25% C/CD", t1: true },
  { id: "burger", lb: "🍔 Hamburger T2",  fx: "×3.0 DMG",  t1: false },
  { id: "cow",    lb: "🐄 Blue Cow",      fx: "CD ÷ 2",    t1: false }
];

function svSim() {
  sv("iom_sim_state", JSON.stringify(st.simState));
}

function renSimBuffs() {
  var wrap = $("simBuffs");
  if (!wrap) return;
  wrap.innerHTML = "";
  SIM_BUFFS.forEach(function(b) {
    var on = !!st.simState.buffs[b.id];
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sim-buff" + (on ? " on" : "");
    btn.innerHTML = '<span>' + b.lb + '</span><small>' + b.fx + '</small>';
    btn.onclick = function() {
      st.simState.buffs[b.id] = !on;
      svSim();
      renSimBuffs();
      updOC(parsJ($("rawJson").value));
    };
    wrap.appendChild(btn);
  });
}

function updOC(p) {
  var g = $("gObC"), stat = $("simStatus"), crit = $("simCrit"), res = $("cFRes");
  renSimBuffs();
  if (!p || p.error) {
    $("cOB").textContent = "OB ?";
    g.innerHTML = '<div class="st">Wklej JSON w zakładce Plan.</div>';
    stat.className = "sim-status"; stat.innerHTML = "";
    crit.className = "sim-crit"; crit.innerHTML = "";
    res.textContent = "";
    return;
  }

  var obRaw = parseInt($("simOb").value, 10);
  var nx = (obRaw >= 1 && obRaw <= 60) ? obRaw : (p.ob + 1);
  var ba = nx <= 60 ? Math.round(10 * Math.pow(2.8, nx - 1)) : 0;
  var ar = Math.max(0, p.ar);
  var ra = ba * ar;

  var bf = st.simState.buffs;
  var dmgAdd = 1 + (bf.cake ? 0.30 : 0) + (bf.meat ? 1.00 : 0);
  var dmgMul = bf.burger ? 3.0 : 1.0;
  var effDmg = p.dmg * dmgAdd * dmgMul;
  var effSpd = p.spd * (bf.coffee ? 1.20 : 1.0);
  var fightSec = 30 + (p.tm || 0);
  var hits = Math.max(1, effSpd * fightSec);

  var effCC = Math.min(100, Math.max(0, p.cc + (bf.apple ? 10 : 0) + (bf.plums ? 25 : 0)));
  var effCD = Math.max(1, p.cd + (bf.pike ? 0.30 : 0) + (bf.plums ? 0.25 : 0));
  var pC = effCC / 100;
  var pS = Math.min(1, Math.max(0, p.sc / 100));
  var pU = Math.min(1, Math.max(0, p.uc / 100));
  var pO = Math.min(1, Math.max(0, (p.oc || 0) / 100));
  var sd = Math.max(1, p.sd || 2), ud = Math.max(1, p.ud || 3), od = Math.max(1, p.od || 2);

  var critMult = 1
    + pC * (effCD - 1)
    + pC * pS * effCD * (sd - 1)
    + pC * pS * pU * effCD * sd * (ud - 1)
    + (pO > 0 ? pC * pS * pU * pO * effCD * sd * ud * (od - 1) : 0);

  var dmgOverArmor = effDmg - ra;
  var avgHit = dmgOverArmor > 0 ? dmgOverArmor * critMult : 0;
  var fightDmg = avgHit * hits;
  var hp = pNum($("hpIn").value);
  var cdMin = bf.cow ? 10 : 20;

  $("cOB").textContent = "OB " + nx + (nx !== p.ob + 1 ? " (test)" : "");
  g.innerHTML =
    tile("🛡️", "Pancerz OB " + nx + " (-" + Math.round((1 - ar) * 100) + "%)", ba ? fn(ra) : "OB>60") +
    tile("⛏️", "Twój DMG z buffami", fn(effDmg), p.dmg > 0 && effDmg > p.dmg ? '<span class="dlt">×' + (effDmg / p.dmg).toFixed(2) + '</span>' : "") +
    tile("⏱️", "Hity / walkę (" + fightSec + "s)", Math.round(hits) + " (" + effSpd.toFixed(2) + "/s)") +
    tile("💥", "Śr. DMG / walkę", dmgOverArmor > 0 ? fn(fightDmg) : "0 (ściana)");

  if (dmgOverArmor > 0) {
    var hCrit = dmgOverArmor * effCD;
    var hSup = hCrit * sd;
    var hUlt = hSup * ud;
    crit.className = "sim-crit show";
    crit.innerHTML = 'Śr. mnożnik kryt.: <b>×' + critMult.toFixed(2) + '</b> (' + Math.round(effCC) + '% Crit ×' + effCD.toFixed(2) + ') • ' +
      'Hit: <b>' + fn(dmgOverArmor) + '</b> | Crit: <b>' + fn(hCrit) + '</b> | Super: <b>' + fn(hSup) + '</b> | Ultra: <b>' + fn(hUlt) + '</b>';
  } else {
    crit.className = "sim-crit";
    crit.innerHTML = "";
  }

  if (ba > 0 && dmgOverArmor <= 0) {
    var needBase = Math.ceil((ra - effDmg) / (dmgAdd * dmgMul));
    stat.className = "sim-status wall show";
    stat.innerHTML = '<div class="st-top"><span>💀 ŚCIANA PANCERZA — 0 DMG</span><span style="color:#fecaca">-' + fn(ra - effDmg) + '</span></div>' +
      '<div class="st">Przy wybranych buffach brakuje <b>' + fn(ra - effDmg) + '</b> (czyli ok. <b>' + fn(needBase) + '</b> bazowego DMG kilofa), żeby przebić pancerz.</div>';
    var hint = (!bf.meat || !bf.cake) ? " Spróbuj włączyć Primal Meat i Rock Cake powyżej!" : "";
    res.textContent = "Krytyki nie działają poniżej pancerza." + hint;
    return;
  }

  if (hp > 0) {
    var pct = Math.min(100, (fightDmg / hp) * 100);
    var fights = Math.ceil(hp / Math.max(1, fightDmg));
    var totalMin = (fights - 1) * cdMin + Math.ceil((fights * fightSec) / 60);
    var hrs = Math.floor(totalMin / 60), mins = totalMin % 60;
    var tStr = hrs > 0 ? (hrs + " h " + mins + " min") : (mins + " min");

    stat.className = "sim-status " + (fights === 1 ? "win" : "multi") + " show";
    stat.innerHTML =
      '<div class="st-top"><span>' + (fights === 1 ? "🏆 1 WALKA (PEWNY WIN!)" : ("⚔️ POTRZEBA OK. " + fights + " WALK")) + '</span>' +
      '<span>' + pct.toFixed(1) + '% / walkę</span></div>' +
      '<div class="pb"><div style="width:' + pct.toFixed(1) + '%"></div></div>';

    if (fights === 1) {
      res.textContent = "Zapas obrażeń: +" + fn(fightDmg - hp) + " ponad HP obelisku (" + fn(hp) + ").";
    } else {
      var needPerHit = (hp / hits) / critMult + ra;
      res.textContent = "Szac. łączny czas (z cooldownem " + cdMin + " min): ok. " + tStr + ". Pod 1 walkę potrzebujesz ~" + fn(needPerHit) + " DMG z buffami.";
    }
  } else {
    stat.className = "sim-status win show";
    stat.innerHTML = '<div class="st-top"><span>✅ PRZEBIJASZ PANCERZ!</span><span>+' + fn(dmgOverArmor) + ' / hit</span></div>' +
      '<div class="st">Wpisz HP obelisku powyżej, aby policzyć liczbę walk i % paska HP.</div>';
    res.textContent = "1 walka zadaje średnio ~" + fn(fightDmg) + " obrażeń (cooldown bazy: " + cdMin + " min).";
  }
}

function updCh() {
  var n = Math.max(0, +$("chN").value || 0), p = Math.max(0, Math.min(100, +$("ch3").value || 0)) / 100, ec = n * (1 + 2 * p);
  $("chRes").textContent = "Śr. " + ec.toFixed(1) + " ład. Cherry → ~" + (ec * 0.001).toFixed(2) + " stałego +1 Bomb Cap.";
}

function renTrk(p) {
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
    updOC(null); renStars(null); renTrk(null); renG(null); updFuelModule(null); return;
  }
  if (p.error) { bg.textContent = "Błędny JSON"; return; }
  var pv = st.prevSnap;
  bg.textContent = p.ver + " | OB " + p.ob; $("pVer").textContent = p.ver;
  $("hOb").textContent = "#" + p.ob; $("hCap").textContent = p.cap; $("hFl").textContent = "F" + p.fl;
  $("hD1").textContent = p.eq[0] || "Dron 1"; $("hD2").textContent = p.eq[1] || "Dron 2";
  $("ch3").value = Math.round(p.ch3 * 100); updCh(); updOC(p); renStars(p); renG(p); renTrk(p); updFuelModule(p);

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
    var fs = Array.prototype.slice.call($(inE).files || []), cur = get().slice(), left = 6 - cur.length;
    if (!fs.length || left <= 0) { $(inE).value = ""; return; }
    for (var i = 0; i < Math.min(left, fs.length); i++) cur.push(await pImg(fs[i]));
    set(cur); rn(); $(inE).value = ""; tst("📷 " + cur.length + "/6");
  };
  $(cb).onclick = function() { set([]); $(inE).value = ""; rn(); };
}
sImgs("bPkM", "bClM", "inM", "grM", "cM", function() { return mImgs; }, function(v) { mImgs = v; });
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

function buildSearchQuery(q, p) {
  var ver = (p && p.ver) || "v2.2.66", ob = (p && p.ob) || 17;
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

async function runA() {
  var k = $("apiK").value.trim(); if (!k) { goT("t-set"); tst("⚠️ Wklej klucz Gemini"); return; }
  var p = parsJ($("rawJson").value), btn = $("bAsk"), ld = $("lM"), lt = $("ltM"), stE = $("stM"), out = $("outM"), ims = mImgs;
  var q = ($("uPr").value.trim() || "Co mam teraz zrobić krok po kroku?");
  btn.disabled = true; ld.classList.add("act"); var wc = "", wu = [];
  try {
    if ($("uWeb").checked) {
      var sq = buildSearchQuery(q, p); lt.textContent = "Szukam: " + sq.slice(0, 38) + "...";
      try { var w = await wTav(sq, $("tavK").value); wc = w.t; wu = w.u; $("apiS").textContent = "🌐 Szukanie OK (" + wu.length + " źródeł)"; }
      catch (we) { $("apiS").textContent = "❌ " + we.message; lt.textContent = "Sprawdzam wiki.gg..."; try { var wk = await wWiki(sq); wc = wk.t; wu = wk.u; } catch (wke) {} }
    }
    var fuelText = "PALIWO: Gen Lvl=" + $("inGenLvl").value + ", Węgiel=" + $("inCoalAmt").value + ", Kanistry=" + $("inFuelAmt").value + ", drony: " + st.fuelState.dr.map(function(d) { return d.n + " G" + d.g + " " + d.x + "/" + d.m; }).join(", ") + ", coal upg (prod/dur/cap/save/xp): " + st.fuelState.up.join("/");
    var ut = "PYTANIE: " + q + "\n" +
      (st.runGoal && st.runGoal.title ? ("AKTUALNY CEL RUNU: " + st.runGoal.title + "\n") : "") +
      skillText() + "\n" +
      fuelText + "\n" +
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

$("bCdNew").onclick = function() { cdFilterNew = true; renCodes(); };
$("bCdAll").onclick = function() { cdFilterNew = false; renCodes(); };
$("bCdFetch").onclick = function(e) { sparks(e); fetchLiveCodes(); };
$("bCdAdd").onclick = function(e) {
  sparks(e);
  var v = $("cdAddIn").value;
  if (addCode(v, "Dodany ręcznie", true)) { $("cdAddIn").value = ""; renCodes(); tst("➕ Dodano kod!"); }
  else tst("⚠️ Kod już istnieje lub jest za krótki");
};

$("skSP").oninput = function() { st.skillTree.sp = $("skSP").value; sv("iom_skill_tree", JSON.stringify(st.skillTree)); renderSkillTree(); };
$("bSyncSkJ").onclick = function(e) { sparks(e); var p = parsJ($("rawJson").value); if (syncSkillFromJson(p)) { renderSkillTree(); tst("🔄 Zsynchronizowano Drzewko z JSON"); } else tst("⚠️ Wklej najpierw JSON"); };

$("hpIn").value = st.simState.hp || "";
$("simOb").value = st.simState.ob || "";
$("hpIn").oninput = function() { st.simState.hp = $("hpIn").value; svSim(); updOC(parsJ($("rawJson").value)); };
$("simOb").oninput = function() { st.simState.ob = $("simOb").value; svSim(); updOC(parsJ($("rawJson").value)); };
$("bSimAll").onclick = function(e) {
  sparks(e);
  SIM_BUFFS.forEach(function(b) { if (b.t1) st.simState.buffs[b.id] = true; });
  svSim(); updOC(parsJ($("rawJson").value));
};
$("bSimClr").onclick = function(e) {
  sparks(e);
  SIM_BUFFS.forEach(function(b) { st.simState.buffs[b.id] = false; });
  svSim(); updOC(parsJ($("rawJson").value));
};

$("chN").oninput = $("ch3").oninput = updCh;
document.querySelectorAll(".chip").forEach(function(b) { b.onclick = function(e) { sparks(e); $("uPr").value = b.dataset.q; tst("Wybrano pytanie"); }; });
$("bPaste").onclick = async function(e) { sparks(e); try { var c = await navigator.clipboard.readText(); if (c) appJ(c, true); else tst("Pusty schowek"); } catch (er) { tst("Przytrzymaj i Wklej"); } };
$("bLoadGameFile").onclick = function(e) { sparks(e); $("gameSaveFile").click(); };
$("gameSaveFile").addEventListener("change", async function() {
  var f = this.files && this.files[0]; if (!f) return;
  try {
    if (f.size > 10 * 1024 * 1024) throw new Error("Plik jest większy niż 10 MB");
    var raw = await f.text();
    var parsed = parsJ(raw);
    if (!parsed || parsed.error) throw new Error("To nie wygląda na eksport JSON z Idle Obelisk Miner");
    if (appJ(raw, true)) tst("📂 Wczytano zapis gry: " + f.name);
  } catch (err) { tst("❌ Import: " + err.message); }
  finally { this.value = ""; }
});
$("bParse").onclick = function(e) { sparks(e); appJ($("rawJson").value, true); };
$("bClrJ").onclick = function(e) { sparks(e); $("rawJson").value = ""; appJ("", true); };
$("rawJson").addEventListener("paste", function(e) { var t = e.clipboardData && e.clipboardData.getData("text"); if (t && t.indexOf("{") !== -1) { e.preventDefault(); appJ(t, true); } });
var rT = null; $("rawJson").addEventListener("input", function() { clearTimeout(rT); rT = setTimeout(function() { var v = $("rawJson").value.trim(); if (!v) { appJ("", false); return; } var t = parsJ(v); if (t && !t.error) appJ(v, true); }, 300); });
$("bCpM").onclick = async function() { if (lRep) try { await navigator.clipboard.writeText(lRep); tst("📋 Skopiowano plan!"); } catch (e) {} };
$("bAsk").onclick = function(e) { sparks(e); runA(); };
$("bRstG").onclick = function() { var p = parsJ($("rawJson").value); if (p && !p.error) { ensG(p, true); renG(p); tst("↺ Auto-cel"); } };
$("bGenG").onclick = async function() {
  var k = $("apiK").value.trim(), p = parsJ($("rawJson").value); if (!k || !p || p.error) return tst("Wklej klucz i JSON");
  $("gAiS").textContent = "Tworzę cel...";
  try {
    var r = await cFB({ system_instruction: { parts: [{ text: SYS }] }, contents: [{ role: "user", parts: [{ text: 'Zwróć TYLKO JSON {"title":"...","reward":"...","steps":["1","2","3"]}. ' + skillText() + " " + JSON.stringify(p) }] }] }, $("modS").value, k);
    var tx = ((r.data.candidates[0].content.parts) || []).map(function(x) { return x.text || ""; }).join(""), j = JSON.parse(extJ(tx));
    if (j.title && Array.isArray(j.steps)) {
      var steps = j.steps.slice(0, 4);
      st.runGoal = { ob: p.ob, title: j.title, reward: j.reward || "", steps: steps, done: steps.map(function() { return false; }), custom: true };
      sv("iom_run_goal", JSON.stringify(st.runGoal)); renG(p); $("gAiS").textContent = "✅ Gotowe!";
    }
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
  var o = {
    history: st.history, prevSnap: st.prevSnap, runGoal: st.runGoal,
    skillTree: st.skillTree, fuelState: st.fuelState, simState: st.simState,
    codesUsed: st.codesUsed, codesList: st.codesList, stars: st.stars
  };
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
    if (p.skillTree) { st.skillTree = p.skillTree; sv("iom_skill_tree", JSON.stringify(st.skillTree)); renderSkillTree(); }
    if (p.runGoal) { st.runGoal = p.runGoal; sv("iom_run_goal", JSON.stringify(st.runGoal)); }
    if (p.prevSnap) { st.prevSnap = p.prevSnap; sv("iom_prev_snap", JSON.stringify(st.prevSnap)); }
    if (p.fuelState && Array.isArray(p.fuelState.dr)) {
      st.fuelState = p.fuelState;
      sv("iom_fuel_state", JSON.stringify(st.fuelState));
      $("inGenLvl").value = st.fuelState.genLvl;
      $("inCoalAmt").value = st.fuelState.coalAmt;
      $("inFuelAmt").value = st.fuelState.fuelAmt;
      $("inGems").value = st.fuelState.gems;
    }
    if (p.simState && p.simState.buffs) {
      st.simState = p.simState;
      svSim();
      $("hpIn").value = st.simState.hp || "";
      $("simOb").value = st.simState.ob || "";
    }
    if (p.codesUsed && typeof p.codesUsed === "object") { st.codesUsed = p.codesUsed; sv("iom_codes_used", JSON.stringify(st.codesUsed)); }
    if (Array.isArray(p.codesList) && p.codesList.length) { st.codesList = p.codesList; sv("iom_codes_list", JSON.stringify(st.codesList)); }
    if (p.stars && typeof p.stars === "object") { st.stars = p.stars; sv("iom_stars", JSON.stringify(st.stars)); }
    if (p.lastJson) appJ(p.lastJson, false);
    renCodes(); renProf(st.lastJson); $("mM").classList.remove("open"); tst("📥 Wgrano!");
  } catch (e) { tst("❌ Błędny JSON"); }
};
$("bClM2").onclick = function() { if (confirm("Wyczyścić pamięć rozmów?")) { st.history = []; sv("iom_history", "[]"); renHE(); } };

if (st.lastJson) syncSkillFromJson(parsJ(st.lastJson));
refH(); renCodes(); renderSkillTree(); renProf(st.lastJson); renHE(); updCh();
updStarTimer(); setInterval(updStarTimer, 1000);
if ("serviceWorker" in navigator) window.addEventListener("load", function() { navigator.serviceWorker.register("./sw.js").catch(function() {}); });