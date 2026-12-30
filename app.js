window.onerror = function(m, s, l, c, error) {
  var b = document.getElementById("jsErr");
  if (!b) return false;
  var message = String(m || "Nieznany błąd JavaScript");
  var source = s ? String(s).split("/").pop().split("?")[0] : "";
  var location = source ? source + ":" + (l || 0) + ":" + (c || 0) : "skrypt zewnętrzny / przeglądarka";
  if (message === "Script error." && (!s || !l)) {
    message = "Błąd skryptu zewnętrznego (szczegóły ukryte przez przeglądarkę).";
  }
  b.style.display = "block";
  b.textContent = "Błąd JS (" + location + "): " + message;
  if (error && error.stack) console.error("IOM JavaScript error:", error.stack);
  return false;
};
window.addEventListener("unhandledrejection", function(e) {
  var b = document.getElementById("jsErr");
  if (b) { b.style.display = "block"; b.textContent = "Błąd async: " + ((e.reason && e.reason.message) || e.reason); }
});

var $ = function(id) { return document.getElementById(id); };

// Niezależne, delegowane zdarzenia czatu — działają nawet jeśli późniejsza
// inicjalizacja pozostałych modułów aplikacji zgłosi błąd.
document.addEventListener("click", function(event) {
  var sendButton = event.target.closest && event.target.closest("#aiChatSend");
  var clearButton = event.target.closest && event.target.closest("#aiChatClear");
  if (sendButton) {
    event.preventDefault();
    if (typeof sendIomChat === "function") sendIomChat();
  }
  if (clearButton) {
    event.preventDefault();
    if (typeof iomChatHistory !== "undefined") iomChatHistory = [];
    if (typeof saveIomChat === "function") saveIomChat();
    if (typeof renderIomChat === "function") renderIomChat();
    var chatStatus = $("aiChatStatus");
    if (chatStatus) {
      chatStatus.textContent = "Historia czatu została wyczyszczona.";
      chatStatus.classList.remove("error");
    }
  }
});
document.addEventListener("keydown", function(event) {
  if (event.target && event.target.id === "aiChatInput" && event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    if (typeof sendIomChat === "function") sendIomChat();
  }
});

(function initStars() {
  var w = $("bgStars");
  if (!w) return;
  var cols = ["#22d3ee", "#10b981", "#fbbf24", "#c084fc"];
  for (var i = 0, count = window.matchMedia && window.matchMedia("(max-width: 700px)").matches ? 8 : 14; i < count; i++) {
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
try { localStorage.removeItem("iom_api_key"); } catch (e) {}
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
var tT = null;
function tst(m) {
  var t = $("tst"); t.textContent = m; t.classList.add("show");
  clearTimeout(tT); tT = setTimeout(function() { t.classList.remove("show"); }, 2500);
}

function defSim() {
  return {
    buffs: { meat: true, cake: true, coffee: true, apple: true, pike: true, plums: true, burger: false, cow: false }
  };
}

var st = {
  tavilyKey: ld("iom_tavily_key", ""),
  model: ld("iom_model", "gemini-3.8-flash"),
  noFallback: ld("iom_no_fb", "0") === "1",
  useWeb: ld("iom_web_search", "1") === "1",
  lastJson: ld("iom_last_json", ""),
  prevSnap: sp(ld("iom_prev_snap", "null"), null),
  history: sp(ld("iom_history", "[]"), []),
  skillTree: sp(ld("iom_skill_tree", "null"), { sp: "", nodes: {} }),
  tavUse: Object.assign({ month: "", count: 0 }, sp(ld("iom_tavily_use", "{}"), {})),
  runGoal: sp(ld("iom_run_goal", "null"), { ob: -1, title: "", reward: "", steps: [], done: [], custom: false }),
  simState: sp(ld("iom_sim_state", "null"), defSim()),
};
if (st.model !== "gemini-3.8-flash") { st.model = "gemini-3.8-flash"; sv("iom_model", st.model); }
if (!Array.isArray(st.history)) st.history = [];
if (!st.skillTree || !st.skillTree.nodes) st.skillTree = { sp: "", nodes: {} };
if (!st.simState || !st.simState.buffs) st.simState = defSim();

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
  "4. Nie zgaduj cen. Jeśli jest sekcja DANE Z SIECI, oprzyj na niej odpowiedź.",
  "5. OB 18=Fuel (najpierw Coal/Fuel Generator, potem otwórz Gifts). OB 19=Tier 4/World 2/Veins/Construct. OB 23=Stargazing. OB 26=3. dron (40 SP).",
  "Pety: [0]=Crab, [1]=Dwarf, [2]=Duck, [3]=Rabbit. Gem Upg: [0]=Pickaxe 1.20x, [1]=Bomb Dmg/Cap.",
  "Drony: [0]=Bomb Bear, [1]=Chain, [2]=Midas, [3]=Frogger."
].join("\n");

var lRep = "", selectedSkillId = null;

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
  $("keyAl").style.display = aiReady() ? "none" : "block";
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
    var hasF = s.coal_generation_seconds !== undefined && (s.coal_generation_seconds < 90 || Object.keys(s).some(function(k) { return k.indexOf("_fuel_grade") !== -1 && s[k] > 0; }));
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
        sec: Number(s.coal_generation_seconds || 90),
        dur: Number(s.coal_fuel_duration_multi || 1),
        cap: Number(s.coal_capacity_multi || 1),
        save: Number(s.coal_fuel_save_chance || 0),
        xp: Number(s.coal_drone_exp_multi || 1),
        g: [
          { n: "Midas",     g: Number(s.midas_fuel_grade || 0),   fx: "Gold Value When Ore Destroyed" },
          { n: "Frogger",   g: Number(s.frogger_fuel_grade || 0), fx: "Bombs Fired Without Using Charges" },
          { n: "Bomb Bear", g: Number(s.bear_fuel_grade || 0),    fx: "Lootbug Spawn Rate" },
          { n: "Chain",     g: Number(s.chain_fuel_grade || 0),   fx: "Golden Floor Multiplier" }
        ]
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

// ---------- ŁADNA KARTA STATUSU ZAPISU ----------
function renJsonCard(p, raw) {
  var box = $("jPretty");
  if (!box) return;
  if (!p) {
    box.className = "j-pretty empty";
    box.innerHTML =
      '<div class="j-ico">📦</div>' +
      '<div class="j-meta">' +
        '<div class="j-title">Brak wczytanego zapisu</div>' +
        '<div class="j-sub">W grze: Stats → Export, potem kliknij <b>Wklej ze schowka</b>.</div>' +
      '</div>';
    return;
  }
  if (p.error) {
    box.className = "j-pretty empty";
    box.innerHTML =
      '<div class="j-ico">⚠️</div>' +
      '<div class="j-meta">' +
        '<div class="j-title" style="color:#fecaca">Nieprawidłowy format zapisu</div>' +
        '<div class="j-sub">Skopiuj ponownie w grze: Stats → Export.</div>' +
      '</div>';
    return;
  }
  var kb = (String(raw || "").length / 1024).toFixed(1);
  box.className = "j-pretty loaded";
  box.innerHTML =
    '<div class="j-ico">✅</div>' +
    '<div class="j-meta">' +
      '<div class="j-title">Zapis załadowany (' + esc(p.ver) + ')</div>' +
      '<div class="j-sub">OB <b>#' + p.ob + '</b> • Piętro <b>F' + p.fl + '</b> • DMG <b>' + fn(p.dmg) + '</b> • ' + kb + ' KB</div>' +
    '</div>';
}

// ---------- STARGAZING (100% AUTO Z JSON + LIVE TIMER) ----------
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
  var ok = p && !p.error;
  var unlockedOb = ok && p.ob >= 23;
  $("stBadge").textContent = !ok ? "Brak zapisu" : (unlockedOb ? "Odblokowane ✅" : ("OB " + p.ob + " / 23"));
  $("stStats").innerHTML =
    tile("✨", "Star Spawn Rate", ok ? (p.starSp.toFixed(2) + "×") : "-") +
    tile("🎯", "Auto-Catch %", ok ? (Math.round(p.starAC * (p.starAC <= 1 ? 100 : 1)) + "%") : "-");

  $("stGrid").innerHTML = STAR_DEFS.map(function(s) {
    return '<div class="st-card ' + (unlockedOb ? "on" : "off") + '">' +
      '<div class="st-top"><span class="st-nm">' + s.sym + " " + esc(s.n) + '</span><span class="bdg">max ' + s.max + '</span></div>' +
      '<div class="st-perk">' + esc(s.perk) + '</div>' +
    '</div>';
  }).join("");
}

// ---------- DRZEWKO UMIEJĘTNOŚCI (100% AUTO Z JSON) ----------
function syncSkillFromJson(p) {
  if (!p || p.error || !p.skArr || !p.skArr.length) return false;
  SKILL_NODES.forEach(function(n) {
    st.skillTree.nodes[n.id] = Number(p.skArr[n.id] || 0) > 0 ? 1 : 0;
  });
  st.skillTree.sp = "";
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

}

function renderSkillTree() {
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
    $("skRecDesc").textContent = spNow > 0
      ? (spNow >= top.c ? ("Ze skanu masz " + spNow + " SP — stać Cię teraz na #1 (" + top.n + ")!") : ("Ze skanu masz " + spNow + " SP — do #1 (" + top.n + ") brakuje " + (top.c - spNow) + " SP."))
      : ("Następny cel: " + top.n + " (" + top.c + " SP).");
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
    " | Kolejne: " + (recs.slice(0, 3).map(function(r, i) { return "#" + (i + 1) + " " + r.n + "(" + r.c + "SP)"; }).join(", ") || "MAX");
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
  if (!p || p.error) { $("mGB").textContent = $("gSB").textContent = "OB ?"; $("mGT").textContent = "Wklej zapis z gry."; $("gStp").innerHTML = ""; return; }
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

// ---------- PALIWO & WĘGIEL (100% AUTO Z JSON) ----------
function updFuelModule(p) {
  if (!p || p.error || !p.fu) {
    $("fuelGenBadge").textContent = "Brak zapisu";
    $("hFu").textContent = "-";
    $("fuelNeed").textContent = "z JSON";
    $("gridFuelStats").innerHTML = '<div class="st">Wklej zapis z gry (OB 18+), aby zobaczyć statystyki generatora i paliwa.</div>';
    $("gridFuelDrones").innerHTML = '<div class="st">Brak danych dronów.</div>';
    $("gridCoalUp").innerHTML = '<div class="st">Brak danych Coal Upgrades.</div>';
    return;
  }
  var fu = p.fu;
  var savePct = fu.save < 1 ? Math.round(fu.save * 100) : Math.round(fu.save);
  var upLvls = [
    Math.max(0, Math.min(20, Math.round(90 - fu.sec))),
    Math.max(0, Math.min(20, Math.round((fu.dur - 1) * 100))),
    Math.max(0, Math.min(20, Math.round((fu.cap - 1) * 10))),
    Math.max(0, Math.min(20, Math.round(savePct))),
    Math.max(0, Math.min(20, Math.round((fu.xp - 1) * 20)))
  ];
  var totUp = upLvls.reduce(function(a, b) { return a + b; }, 0);

  $("fuelGenBadge").textContent = totUp + "/100 upg";
  $("hFu").textContent = fu.sec + "s";
  $("gridFuelStats").innerHTML =
    tile("⏱️", "Produkcja węgla", fu.sec + " s") +
    tile("🔥", "Czas paliwa", "×" + fu.dur.toFixed(2)) +
    tile("📦", "Pojemność", "×" + fu.cap.toFixed(2)) +
    tile("🍀", "Oszcz. / XP", savePct + "% | ×" + fu.xp.toFixed(2));

  var totGrade = fu.g.reduce(function(a, d) { return a + d.g; }, 0);
  $("fuelNeed").textContent = totGrade + "/40 Grade";
  $("gridFuelDrones").innerHTML = fu.g.map(function(d) {
    var eq = p.eq && p.eq.indexOf(d.n) >= 0;
    return '<div class="pc ' + (d.g > 0 ? "u" : "l") + '" style="margin-bottom:6px">' +
      '<b>' + esc(d.n) + '</b> <span style="color:var(--cy)">Grade ' + d.g + '/10' + (eq ? " • w slocie ✅" : "") + '</span>' +
      '<div class="st">' + esc(d.fx) + '</div>' +
      '<div class="pb"><div style="width:' + Math.min(100, d.g * 10) + '%"></div></div>' +
    '</div>';
  }).join("");

  var names = ["Coal Production (-1s)", "Fuel Duration (+1%)", "Coal Capacity (+10%)", "Fuel Save Chance (+1%)", "Drone XP Gain (+5%)"];
  $("gridCoalUp").innerHTML = names.map(function(n, i) {
    var lv = upLvls[i];
    return '<div class="pc ' + (lv > 0 ? "u" : "") + '" style="margin-bottom:6px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>' + n + '</b><span class="bdg' + (lv >= 20 ? " gr" : "") + '">' + lv + '/20' + (lv >= 20 ? " MAX" : "") + '</span></div>' +
      '<div class="pb"><div style="width:' + (lv * 5) + '%"></div></div>' +
    '</div>';
  }).join("");
}

// ---------- SYMULATOR WALKI (100% AUTO: OB + 1) ----------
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
    g.innerHTML = '<div class="st">Wklej zapis w zakładce Plan.</div>';
    stat.className = "sim-status"; stat.innerHTML = "";
    crit.className = "sim-crit"; crit.innerHTML = "";
    res.textContent = "";
    return;
  }

  var nx = p.ob + 1;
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
  var cdMin = bf.cow ? 10 : 20;

  $("cOB").textContent = "OB " + nx;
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
      '<div class="st">Brakuje <b>' + fn(ra - effDmg) + '</b> (ok. <b>' + fn(needBase) + '</b> bazowego DMG kilofa), żeby przebić pancerz OB ' + nx + '.</div>';
    var hint = (!bf.meat || !bf.cake) ? " Włącz Primal Meat i Rock Cake powyżej!" : "";
    res.textContent = "Krytyki nie działają poniżej pancerza." + hint;
    return;
  }

  stat.className = "sim-status win show";
  stat.innerHTML = '<div class="st-top"><span>✅ PRZEBIJASZ PANCERZ OB ' + nx + '!</span><span>+' + fn(dmgOverArmor) + ' / hit</span></div>' +
    '<div class="pb"><div style="width:100%"></div></div>';
  res.textContent = "1 walka zadaje średnio ~" + fn(fightDmg) + " obrażeń (cooldown bazy: " + cdMin + " min).";
}

function updCh(p) {
  if (!p || p.error) {
    $("chBdg").textContent = "Brak zapisu";
    $("chRes").textContent = "Wklej zapis, aby automatycznie policzyć konwersję Cherry → Battery.";
    return;
  }
  var pct = Math.round(p.ch3 * 100);
  var per100 = 100 * (1 + 2 * p.ch3);
  var perCap = Math.max(0, p.bCap) * (1 + 2 * p.ch3);
  $("chBdg").textContent = "3x: " + pct + "%";
  $("chRes").textContent = "Na 100 strzałów: śr. " + per100.toFixed(1) + " ład. Cherry → ~" + (per100 * 0.001).toFixed(2) + " stałego +1 Bomb Cap. " +
    (p.bCap > 0 ? ("Na pełny pasek (" + p.bCap + "): ~" + (perCap * 0.001).toFixed(2) + " Cap.") : "");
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


function iomLoadProgressHistory() {
  try {
    var rows = JSON.parse(localStorage.getItem("iom_progress_history") || "[]");
    return Array.isArray(rows) ? rows : [];
  } catch (e) { return []; }
}
function iomRecordProgress(p) {
  if (!p || p.error) return;
  var rows = iomLoadProgressHistory();
  var snap = { at: Date.now(), ob: p.ob, floor: p.fl, dmg: p.dmg, armor: p.ar, skills: p.sk, pets: p.pets.Crab+p.pets.Dwarf+p.pets.Duck+p.pets.Rabbit, gem: p.gem.pk };
  var last = rows[rows.length - 1];
  if (last && last.ob === snap.ob && last.floor === snap.floor && last.dmg === snap.dmg && last.skills === snap.skills && last.pets === snap.pets && last.gem === snap.gem) return;
  rows.push(snap);
  rows = rows.slice(-40);
  try { localStorage.setItem("iom_progress_history", JSON.stringify(rows)); } catch (e) {}
}
function renderIomInsights(p) {
  var stats = $("iomDashStats"), recHost = $("iomRecommendations"), histHost = $("iomProgressHistory");
  if (!stats || !recHost || !histHost) return;
  if (!p || p.error) {
    stats.innerHTML = '<div class="st">Wklej poprawny JSON z gry, aby zobaczyć analizę.</div>';
    recHost.innerHTML = '<div class="st">Brak danych do rekomendacji.</div>';
    histHost.innerHTML = '<div class="st">Historia zostanie utworzona automatycznie po imporcie zapisu.</div>';
    $("iomRecCount").textContent = "—";
    $("iomHistoryCount").textContent = "0 zapisów";
    return;
  }
  var petsTotal = p.pets.Crab + p.pets.Dwarf + p.pets.Duck + p.pets.Rabbit;
  stats.innerHTML =
    tile("🏛️","Obelisk","OB #"+p.ob) +
    tile("▦","Piętro","F"+p.fl+" · W"+p.w) +
    tile("⛏️","Obrażenia kilofa",fn(p.dmg)) +
    tile("🛡️","Redukcja pancerza",Math.round((1-p.ar)*100)+"%") +
    tile("🌳","Drzewko",p.sk+"/"+SKILL_NODES.length) +
    tile("🐾","Poziomy petów",petsTotal+"/40") +
    tile("💎","Gem Pickaxe",p.gem.pk+"/10") +
    tile("⚙️","Tempo ataku",p.spd.toFixed(2)+"/s");

  var recs = [];
  function add(priority,title,detail) { recs.push({priority:priority,title:title,detail:detail}); }
  if (p.gem.pk < 10) add("WYSOKI","Dokończ ulepszenie Gem Pickaxe","Aktualnie "+p.gem.pk+"/10. To bezpośredni, mierzalny brak w danych zapisu.");
  if (p.ob < 18) add("CEL ODBLOKOWANIA","Przygotuj się do OB 18","Ten próg odblokowuje Generator Paliwa. Aktualny postęp: OB "+p.ob+".");
  else if (p.fu) {
    var grades = p.fu.g.reduce(function(sum,x){return sum+x.g;},0);
    if (grades < 40) add("ROZWÓJ SYSTEMU","Rozwijaj poziomy paliwa dronów","Łącznie "+grades+"/40 poziomów Grade odczytanych z JSON-a.");
    add("ROZWÓJ SYSTEMU","Kontroluj Generator Węgla","Czas generowania: "+p.fu.sec+" s; mnożnik czasu paliwa ×"+p.fu.dur.toFixed(2)+".");
  }
  if (p.ob >= 19 && !p.hasV) add("DO SPRAWDZENIA","Sprawdź odblokowanie Veins","Zapis nie wykazuje odblokowanego systemu Veins.");
  if (p.ob >= 19 && !p.hasSt) add("DO SPRAWDZENIA","Sprawdź rozwój Statues","W aktualnym JSON-ie nie wykryto aktywnych poziomów posągów.");
  if (p.ob < 23) add("CEL ODBLOKOWANIA","Kolejny ważny próg: OB 23","Odblokowuje Stargazing. Aktualnie brakuje "+(23-p.ob)+" poziomów OB.");
  else add("ROZWÓJ SYSTEMU","Wykorzystuj Stargazing","Spawn Rate ×"+p.starSp.toFixed(2)+"; Auto-Catch "+Math.round(p.starAC*(p.starAC<=1?100:1))+"%.");
  if (p.sk < SKILL_NODES.length) {
    var nextSkills = getSkillRecommendations();
    if (nextSkills.length) add("DRZEWKO","Następne węzły umiejętności",nextSkills.slice(0,3).map(function(n){return n.n;}).join(" → "));
  }
  if (p.pets.Duck === 0 && p.ob >= 19) add("DO SPRAWDZENIA","Zweryfikuj rozwój Ducka","JSON wskazuje poziom 0; Duck jest powiązany z systemem Veins.");
  if (p.pets.Rabbit === 0 && p.ob >= 19) add("DO SPRAWDZENIA","Zweryfikuj rozwój Rabbita","JSON wskazuje poziom 0; Rabbit jest powiązany z Contracts.");
  if (!recs.length) add("DOBRY POSTĘP","Brak oczywistego braku w podstawowych kontrolach","Podstawowe progi i statystyki odczytane z tego JSON-a wyglądają na uzupełnione. AI może przeprowadzić głębszą analizę.");
  $("iomRecCount").textContent = recs.length+" wskazówek";
  recHost.innerHTML = recs.slice(0,6).map(function(r,i) {
    return '<article class="iom-rec-row"><span class="iom-rec-index">'+(i+1)+'</span><div class="iom-rec-copy"><span class="iom-rec-priority">'+esc(r.priority)+'</span><b>'+esc(r.title)+'</b><p>'+esc(r.detail)+'</p></div></article>';
  }).join("");

  var rows = iomLoadProgressHistory();
  $("iomHistoryCount").textContent = rows.length+" zapisów";
  if (!rows.length) { histHost.innerHTML = '<div class="st">Brak historii — importuj zapis ponownie, aby rozpocząć śledzenie.</div>'; return; }
  histHost.innerHTML = rows.slice(-5).reverse().map(function(x) {
    return '<div class="iom-history-row"><span>OB #'+x.ob+' · F'+x.floor+'</span><b>'+fn(x.dmg)+' DMG</b><small>'+x.skills+' um. · '+x.pets+' poziomów petów</small><time>'+new Date(x.at).toLocaleString("pl-PL",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+'</time></div>';
  }).join("");
}

function renProf(raw) {
  var p = parsJ(raw);
  renJsonCard(p, raw);
  var bg = $("jBdg"), gp = $("gPk"), gb = $("gBm"), gt = $("gPt"), gn = $("gBn");
  if (!p) {
    bg.textContent = "Brak zapisu";
    gp.innerHTML = '<div class="st">Wklej zapis w zakładce Plan.</div>';
    gb.innerHTML = ""; gt.innerHTML = ""; gn.innerHTML = ""; $("cDyn").classList.add("hid");
    $("hOb").textContent = $("hCap").textContent = $("hFl").textContent = "-";
    renderIomInsights(null);
    updOC(null); updCh(null); renStars(null); renTrk(null); renG(null); updFuelModule(null); return;
  }
  if (p.error) { bg.textContent = "Błąd zapisu"; renderIomInsights(null); return; }
  iomRecordProgress(p); renderIomInsights(p);
  var pv = st.prevSnap;
  bg.textContent = p.ver + " | OB " + p.ob; $("pVer").textContent = p.ver;
  $("hOb").textContent = "#" + p.ob; $("hCap").textContent = p.cap; $("hFl").textContent = "F" + p.fl;
  $("hD1").textContent = p.eq[0] || "Dron 1"; $("hD2").textContent = p.eq[1] || "Dron 2";
  updCh(p); updOC(p); renStars(p); renG(p); renTrk(p); updFuelModule(p);

  gp.innerHTML =
    tile("⛏️", "Pickaxe Dmg", fn(p.dmg), pv ? dTag(p.dmg, pv.dmg) : "") +
    tile("🛡️", "Red. Pancerza", Math.round((1 - p.ar) * 100) + "%", pv ? dTag(pv.ar, p.ar, true) : "") +
    tile("💥", "Super/Ultra", p.sc + "% / " + p.uc + "%") +
    tile("💎", "Gem/Speed", p.gem.pk + "/10 | " + p.spd + "/s");
  $("dSum").textContent = pv ? ("Porównano z poprzednim zapisem (OB #" + pv.ob + ", F" + pv.fl + ").") : "Wklej kolejny zapis, aby zobaczyć delty przyrostu.";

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


// Duży zapis gry przechowujemy również w IndexedDB (większy limit niż localStorage).
var IOM_GAME_DB = "iom2-local-data";
function withGameStore(mode, callback) {
  return new Promise(function(resolve, reject) {
    if (!window.indexedDB) return reject(new Error("IndexedDB niedostępne"));
    var request = window.indexedDB.open(IOM_GAME_DB, 1);
    request.onupgradeneeded = function() {
      var db = request.result;
      if (!db.objectStoreNames.contains("saves")) db.createObjectStore("saves");
    };
    request.onerror = function() { reject(request.error || new Error("Nie można otworzyć lokalnej pamięci")); };
    request.onsuccess = function() {
      var db = request.result, tx;
      try {
        tx = db.transaction("saves", mode);
        callback(tx.objectStore("saves"), resolve, reject);
        tx.oncomplete = function() { db.close(); resolve(); };
        tx.onerror = function() { db.close(); reject(tx.error || new Error("Błąd zapisu lokalnego")); };
        tx.onabort = function() { db.close(); reject(tx.error || new Error("Zapis lokalny przerwany")); };
      } catch (e) { db.close(); reject(e); }
    };
  });
}
function savePersistentGameJson(raw) {
  if (!raw) return clearPersistentGameJson();
  withGameStore("readwrite", function(store) { store.put(raw, "lastGameJson"); }).catch(function() {
    // localStorage pozostaje kopią zgodności dla starszych wersji aplikacji.
  });
}
function clearPersistentGameJson() {
  withGameStore("readwrite", function(store) { store.delete("lastGameJson"); }).catch(function() {});
}
function restorePersistentGameJson() {
  return withGameStore("readonly", function(store, resolve, reject) {
    var req = store.get("lastGameJson");
    req.onsuccess = function() { resolve(req.result || ""); };
    req.onerror = function() { reject(req.error || new Error("Nie można odczytać zapisu")); };
  }).catch(function() { return ""; });
}

function appJ(raw, noti) {
  var cl = extJ(raw); if (!cl) {
    sv("iom_last_json", ""); st.lastJson = "";
    clearPersistentGameJson();
    renProf(""); return false;
  }
  var p = parsJ(cl);
  if (p && !p.error) {
    var o = parsJ(st.lastJson), beat = o && !o.error && p.ob > o.ob;
    if (o && !o.error && (o.dmg !== p.dmg || o.fl !== p.fl || o.ob !== p.ob)) {
      st.prevSnap = { ob: o.ob, fl: o.fl, dmg: o.dmg, cap: o.bCap, bat: o.bat, ar: o.ar };
      sv("iom_prev_snap", JSON.stringify(st.prevSnap));
    }
    st.lastJson = cl; $("rawJson").value = cl; sv("iom_last_json", cl); savePersistentGameJson(cl);
    if (beat) ensG(p, true);
    syncSkillFromJson(p);
    renderSkillTree();
    renProf(cl);
    var mw = $("jManualWrap"); if (mw) mw.classList.add("hid");
    ["pOb", "pCap", "pFl"].forEach(function(id) { var e = $(id); e.classList.remove("fl"); void e.offsetWidth; e.classList.add("fl"); setTimeout(function() { e.classList.remove("fl"); }, 600); });
    if (noti) tst(beat ? ("🏆 Nowy cel runu OB #" + p.ob + "!") : ("✅ OB #" + p.ob + " | F" + p.fl + " | " + fn(p.dmg)));
    return true;
  }
  if (noti) tst("❌ Błędny zapis"); return false;
}

// ---------- SILNIK AI + LIVE WEB (Z TIMEOUTAMI) ----------
function fmtMd(md) {
  var s = String(md).replace(/\$\$([\s\S]*?)\$\$/g, "$1").replace(/\$([^$]+)\$/g, "$1").replace(/\\text\{([^}]*)\}/g, "$1").replace(/\\mathbf\{([^}]*)\}/g, "$1").replace(/\\times/g, "×").replace(/\\cdot/g, "·").replace(/\\approx/g, "≈").replace(/\\leq/g, "≤").replace(/\\geq/g, "≥");
  return esc(s).replace(/^###? (.*)$/gm, "<h3>$1</h3>").replace(/\*\*(.*?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/^[*-] (.*)$/gm, "<li>$1</li>").replace(/(<li>.*<\/li>\n?)+/g, function(m) { return "<ul>" + m + "</ul>"; }).replace(/\n/g, "<br>");
}

async function fetchTO(url, opts, ms) {
  var ctrl = new AbortController();
  var t = setTimeout(function() { ctrl.abort(); }, ms);
  try {
    var o = Object.assign({}, opts, { signal: ctrl.signal });
    return await fetch(url, o);
  } catch (error) {
    if (ctrl.signal.aborted) {
      throw new Error("Przekroczono limit czasu połączenia (" + Math.round(ms / 1000) + " s). Spróbuj ponownie za chwilę.");
    }
    throw error;
  } finally {
    clearTimeout(t);
  }
}

function getAIEndpoint() {
  return String(localStorage.getItem("iom_ai_endpoint") || "https://iom-ai.iom2.workers.dev").trim().replace(/\/$/, "");
}
function aiReady() { return !!getAIEndpoint(); }
var iomTurnstileWidgetId = null;
var iomTurnstilePending = null;
var iomTurnstileScriptPromise = null;
var IOM_TURNSTILE_SITEKEY = "0x4AAAAAAHDvpQhnTR2X7QLf";

function loadIomTurnstile() {
  if (window.turnstile) return Promise.resolve();
  if (!iomTurnstileScriptPromise) {
    iomTurnstileScriptPromise = new Promise(function(resolve, reject) {
      var script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = resolve;
      script.onerror = function() { iomTurnstileScriptPromise = null; reject(new Error("Nie udało się załadować Cloudflare Turnstile.")); };
      document.head.appendChild(script);
    });
  }
  return iomTurnstileScriptPromise;
}

async function getIomTurnstileToken() {
  await loadIomTurnstile();
  var target = $("iomTurnstileWidget");
  if (!target) throw new Error("Brak kontenera weryfikacji Turnstile.");
  var tokenPromise = new Promise(function(resolve, reject) {
    iomTurnstilePending = { resolve: resolve, reject: reject };
  });
  var options = {
    sitekey: IOM_TURNSTILE_SITEKEY,
    action: "iom_ai_chat",
    size: "invisible",
    callback: function(token) {
      if (iomTurnstilePending) {
        var pending = iomTurnstilePending;
        iomTurnstilePending = null;
        pending.resolve(token);
      }
    },
    "expired-callback": function() {
      if (iomTurnstilePending) {
        var pending = iomTurnstilePending;
        iomTurnstilePending = null;
        pending.reject(new Error("Token Turnstile wygasł. Spróbuj ponownie."));
      }
    },
    "error-callback": function() {
      if (iomTurnstilePending) {
        var pending = iomTurnstilePending;
        iomTurnstilePending = null;
        pending.reject(new Error("Weryfikacja Turnstile nie powiodła się."));
      }
    }
  };
  if (iomTurnstileWidgetId === null) {
    iomTurnstileWidgetId = window.turnstile.render(target, options);
  } else {
    window.turnstile.reset(iomTurnstileWidgetId);
  }
  window.turnstile.execute(iomTurnstileWidgetId);
  return tokenPromise;
}

function resetIomTurnstile() {
  if (window.turnstile && iomTurnstileWidgetId !== null) {
    try { window.turnstile.reset(iomTurnstileWidgetId); } catch (e) {}
  }
}

async function cFB(b, pm, _unusedKey, onStatus) {
  var endpoint = getAIEndpoint();
  if (!endpoint) throw new Error("Najpierw skonfiguruj adres backendu AI w Opcjach.");
  var system = b.system_instruction && b.system_instruction.parts
    ? b.system_instruction.parts.map(function(x) { return x.text || ""; }).join("\n") : "";
  var messages = (b.contents || []).map(function(msg) {
    var content = (msg.parts || []).map(function(part) {
      if (part.text) return { type: "input_text", text: part.text };
      if (part.inline_data && part.inline_data.data) {
        return { type: "input_image", image_url: "data:" + part.inline_data.mime_type + ";base64," + part.inline_data.data };
      }
      return null;
    }).filter(Boolean);
    return { role: msg.role === "model" ? "assistant" : "user", content: content };
  });
  if (onStatus) onStatus("Potwierdź weryfikację bezpieczeństwa…");
  var turnstileToken = await getIomTurnstileToken();
  try {
    if (onStatus) onStatus("Łączenie z asystentem IOM AI…");
    var response = await fetchTO(endpoint + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: pm || "gemini-3.8-flash", instructions: system, input: messages, max_output_tokens: 1200, turnstileToken: turnstileToken })
    }, 110000);
    var data = await response.json().catch(function() { return {}; });
    if (!response.ok) throw new Error((data && data.error) || ("Backend AI HTTP " + response.status));
    var answer = data.output_text || "";
    if (!answer && Array.isArray(data.output)) {
      answer = data.output.reduce(function(all, item) {
        return all + (item.content || []).map(function(c) { return c.text || ""; }).join("");
      }, "");
    }
    if (!answer.trim()) throw new Error("Model zwrócił pustą odpowiedź.");
    return {
      data: { candidates: [{ content: { parts: [{ text: answer }] } }] },
      used: data.model || pm || "Google Gemini",
      fb: ""
    };
  } finally {
    resetIomTurnstile();
  }
}

function buildSearchQuery(q, p) {
  var ob = (p && p.ob) || 17;
  var cleanQ = String(q || "").replace(/[^\w\sąćęłńóśźżĄĆĘŁŃÓŚŹŻ-]/g, " ").trim();
  if (cleanQ && cleanQ.length <= 90) {
    return ("Idle Obelisk Miner " + cleanQ + " wiki").slice(0, 220);
  }
  return ("Idle Obelisk Miner obelisk " + ob + " wiki.gg").slice(0, 220);
}

async function wTav(q, tk) {
  tk = (tk || "").replace(/\s+/g, ""); var hd = { "Content-Type": "application/json" };
  if (tk.indexOf("tvly-") === 0) hd.Authorization = "Bearer " + tk; else hd["X-Tavily-Access-Mode"] = "keyless";
  var cq = String(q || "Idle Obelisk Miner wiki").trim().slice(0, 350);
  var r = await fetchTO("https://api.tavily.com/search", {
    method: "POST",
    headers: hd,
    body: JSON.stringify({ query: cq.length >= 5 ? cq : "Idle Obelisk Miner wiki", search_depth: "basic", max_results: 4 })
  }, 8000);
  var d = await r.json().catch(function() { return {}; });
  if (!r.ok) throw new Error("Tavily " + r.status + ": " + ((d.detail && d.detail.error) || d.error || d.message || "err"));
  st.tavUse.count++; sv("iom_tavily_use", JSON.stringify(st.tavUse)); refH();
  var rs = d.results || [];
  return { t: rs.map(function(x) { return "[" + x.title + "] (" + x.url + ")\n" + x.content; }).join("\n\n"), u: rs.map(function(x) { return x.title; }) };
}

async function wWiki(q) {
  var cq = q.replace(/Idle Obelisk Miner|wiki\.gg|wiki|v\d+\.\d+\.\d+/gi, "").trim() || "Obelisk";
  var r = await fetchTO(IOM_WIKI_API + "?action=query&list=search&srsearch=" + encodeURIComponent(cq) + "&srlimit=3&format=json&origin=*", {}, 7000);
  if (!r.ok) throw new Error("Wiki " + r.status);
  var d = await r.json(), h = (d.query && d.query.search) || [];
  return { t: h.map(function(x) { return "[Wiki: " + x.title + "]\n" + x.snippet.replace(/<[^>]+>/g, ""); }).join("\n\n"), u: h.map(function(x) { return "Wiki: " + x.title; }) };
}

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
  var k = ""; if (!aiReady()) { goT("t-set"); tst("⚠️ Skonfiguruj backend AI"); return; }
  var p = parsJ($("rawJson").value), btn = $("bAsk"), ld = $("lM"), lt = $("ltM"), stE = $("stM"), out = $("outM");
  var q = ($("uPr").value.trim() || "Co mam teraz zrobić krok po kroku?");
  btn.disabled = true; ld.classList.add("act"); var wc = "", wu = [], t0 = Date.now();
  try {
    if ($("uWeb").checked) {
      var sq = buildSearchQuery(q, p); lt.textContent = "Szukam: " + sq.slice(0, 34) + "...";
      try { var w = await wTav(sq, $("tavK").value); wc = w.t; wu = w.u; $("apiS").textContent = "🌐 Szukanie OK (" + wu.length + " źródeł)"; }
      catch (we) { $("apiS").textContent = "❌ " + we.message; lt.textContent = "Sprawdzam wiki.gg..."; try { var wk = await wWiki(sq); wc = wk.t; wu = wk.u; } catch (wke) {} }
    }
    var pSlim = null;
    if (p && !p.error) {
      pSlim = Object.assign({}, p);
      delete pSlim.skArr;
    }
    var fuelText = (p && !p.error && p.fu)
      ? ("PALIWO: coal=" + p.fu.sec + "s, dur=x" + p.fu.dur + ", cap=x" + p.fu.cap + ", save=" + p.fu.save + ", xp=x" + p.fu.xp + ", drony=" + p.fu.g.map(function(d) { return d.n + " G" + d.g; }).join(", "))
      : "";
    var ut = "PYTANIE: " + q + "\n" +
      (st.runGoal && st.runGoal.title ? ("CEL: " + st.runGoal.title + "\n") : "") +
      skillText() + "\n" +
      (fuelText ? (fuelText + "\n") : "") +
      (pSlim ? ("STATS: " + JSON.stringify(pSlim) + "\n") : "") +
      (wc ? ("DANE Z SIECI:\n" + wc.slice(0, 3200)) : "");

    var cts = [];
    st.history.slice(-2).forEach(function(t) {
      cts.push({ role: "user", parts: [{ text: t.user }] });
      cts.push({ role: "model", parts: [{ text: String(t.model || "").slice(0, 900) }] });
    });
    cts.push({ role: "user", parts: [{ text: ut }] });

    var res = await cFB(
      { system_instruction: { parts: [{ text: SYS }] }, contents: cts },
      $("modS").value,
      k,
      function(msg) { lt.textContent = msg; }
    );
    var rep = ((res.data.candidates && res.data.candidates[0] && res.data.candidates[0].content && res.data.candidates[0].content.parts) || []).map(function(x) { return x.text || ""; }).join("\n").trim() || "Brak odpowiedzi.";
    lRep = rep;
    var sec = ((Date.now() - t0) / 1000).toFixed(1);
    out.innerHTML = fmtMd(rep) + (wu.length ? '<div class="srcs">🌐 ' + wu.map(esc).join(" • ") + '</div>' : "");
    stE.textContent = "Gotowe w " + sec + "s (" + res.used + (wu.length ? " + Web" : "") + (res.fb ? " | fb: " + res.fb : "") + ")";
    st.history.push({ user: q + (p && !p.error ? " | OB:" + p.ob : ""), model: rep });
    if (st.history.length > 12) st.history = st.history.slice(-12);
    sv("iom_history", JSON.stringify(st.history)); renHE(); tst("✅ Gotowe (" + sec + "s)!");
  } catch (e) {
    out.textContent = "Błąd: " + e.message;
    stE.textContent = "❌ Przerwano po " + ((Date.now() - t0) / 1000).toFixed(1) + "s";
  } finally {
    btn.disabled = false; ld.classList.remove("act");
  }
}


/* Dedicated IOM AI chat */
var iomChatHistory = [];
try {
  var savedIomChat = JSON.parse(localStorage.getItem("iom_ai_chat_history") || "[]");
  if (Array.isArray(savedIomChat)) iomChatHistory = savedIomChat.slice(-24);
} catch (e) {}

function renderIomChat() {
  var host = $("aiChatMessages");
  if (!host) return;
  host.textContent = "";
  if (!iomChatHistory.length) {
    var empty = document.createElement("div");
    empty.className = "ai-chat-empty";
    empty.textContent = "Cześć! Jestem asystentem IOM. Zapytaj mnie o strategię lub swój kolejny krok.";
    host.appendChild(empty);
  }
  iomChatHistory.forEach(function(item) {
    var bubble = document.createElement("div");
    bubble.className = "ai-chat-message " + (item.role === "user" ? "user" : "assistant");
    var label = document.createElement("span");
    label.className = "ai-chat-message-label";
    label.textContent = item.role === "user" ? "Ty" : "Asystent IOM";
    var body = document.createElement("div");
    body.textContent = item.text || "";
    bubble.appendChild(label);
    bubble.appendChild(body);
    host.appendChild(bubble);
  });
  host.scrollTop = host.scrollHeight;
}

function saveIomChat() {
  try { localStorage.setItem("iom_ai_chat_history", JSON.stringify(iomChatHistory.slice(-24))); } catch (e) {}
}

async function sendIomChat() {
  var input = $("aiChatInput"), send = $("aiChatSend"), status = $("aiChatStatus");
  if (!input || !send || !status || send.disabled) return;
  var question = input.value.trim();
  if (!question) return;
  if (!aiReady()) {
    status.textContent = "Brak skonfigurowanego adresu backendu AI. Sprawdź zakładkę Opcje.";
    status.classList.add("error");
    return;
  }

  // Snapshot only completed conversation turns. A failed question is removed from
  // history so pressing Retry never sends the same user message twice.
  var previous = iomChatHistory.slice(-10);
  iomChatHistory.push({ role: "user", text: question });
  input.value = "";
  renderIomChat();
  saveIomChat();
  send.disabled = true;
  send.textContent = "Łączenie…";
  status.classList.remove("error");
  status.textContent = "Przygotowuję odpowiedź…";

  var p = parsJ($("rawJson").value);
  var context = "Jesteś asystentem IOM 2.0 dla gry Idle Obelisk Miner. Odpowiadaj po polsku, konkretnie i krok po kroku. Nie zmyślaj danych ani mechanik. Jeśli czegoś nie wiesz, powiedz to wprost.\\n\\n" +
    "KONTEKST GRACZA:\\n" +
    (p && !p.error ? ("ZAPIS GRY: " + JSON.stringify(Object.assign({}, p, { skArr: undefined })) + "\\n") : "Nie wczytano aktualnego JSON gry.\\n") +
    (st.runGoal && st.runGoal.title ? ("CEL RUNU: " + st.runGoal.title + "\\n") : "") +
    skillText();
  var contents = previous.map(function(item) {
    return { role: item.role === "assistant" ? "model" : "user", parts: [{ text: item.text }] };
  });
  contents.push({ role: "user", parts: [{ text: question }] });
  try {
    var result = await cFB({
      system_instruction: { parts: [{ text: SYS + "\\n\\n" + context }] },
      contents: contents
    }, $("modS").value, "", function(message) {
      status.textContent = message;
    });
    var answer = (((result.data || {}).candidates || [])[0] || {}).content;
    answer = answer && answer.parts ? answer.parts.map(function(part) { return part.text || ""; }).join("\\n").trim() : "";
    if (!answer) throw new Error("Asystent zwrócił pustą odpowiedź.");
    iomChatHistory.push({ role: "assistant", text: answer });
    status.textContent = "Odpowiedź gotowa · " + (result.used || "Gemini");
    saveIomChat();
    renderIomChat();
  } catch (error) {
    var failure = String(error && error.message || error || "Nieznany błąd");
    var overloaded = /429|high demand|overload|resource exhausted|currently experiencing|przeciążon/i.test(failure);
    // Keep the question in the input, not in history, so a retry is a clean retry.
    if (iomChatHistory.length && iomChatHistory[iomChatHistory.length - 1].role === "user" &&
        iomChatHistory[iomChatHistory.length - 1].text === question) {
      iomChatHistory.pop();
    }
    input.value = question;
    status.textContent = overloaded
      ? "Gemini jest chwilowo przeciążone. Odczekaj 30–60 sekund i ponów próbę."
      : "Nie udało się połączyć z AI. Twoje pytanie pozostało w polu — możesz ponowić próbę.";
    status.classList.add("error");
    saveIomChat();
    renderIomChat();
  } finally {
    send.disabled = false;
    send.textContent = "Wyślij wiadomość →";
    input.focus();
  }
}

// Otwórz asystenta z gotowym poleceniem opartym na aktualnym zapisie.
$("iomAskAi").onclick = function() {
  goT("t-ai");
  $("aiChatInput").value = "Przeanalizuj mój aktualny zapis JSON. Wskaż 3 najważniejsze wąskie gardła, najlepsze następne ulepszenia i uzasadnij kolejność działań. Nie zgaduj danych, których nie ma w zapisie.";
  $("aiChatInput").focus();
};


/* IOM WIKI MODULE — live MediaWiki API */
var iomWiki = { history: [], categories: [], ready: false, loading: false, lastSearch: "" };
var IOM_WIKI_API = "https://iom-ai.iom2.workers.dev/api/wiki";
var IOM_WIKI_TOPICS = [
  ["⛏️","Pickaxes","Pickaxe"],["🏛️","Obelisks","Obelisk"],
  ["🐾","Pets","Pets"],["🤖","Drones","Drones"],
  ["🌳","Skill Tree","Skill Tree"],["✨","Stargazing","Stargazing"],
  ["⛽","Fuel & Generator","Fuel"],["💣","Bombs","Bombs"],
  ["🗿","Statues","Statues"],["🎴","Cards","Cards"],
  ["🏆","Challenges","Challenges"],["💎","Gems & Ores","Ores"]
];

function wikiStatus(message, isError) {
  var el = $("wikiStatus");
  if (!el) return;
  el.textContent = message;
  el.classList.toggle("error", !!isError);
}
async function wikiApi(params, timeout) {
  var query = new URLSearchParams(Object.assign({ format:"json", formatversion:"2", origin:"*" }, params));
  var response = await fetchTO(IOM_WIKI_API + "?" + query.toString(), {}, timeout || 10000);
  var data = await response.json().catch(function(){ return {}; });
  if (!response.ok || data.error) throw new Error((data.error && data.error.info) || ("Wiki HTTP " + response.status));
  return data;
}
function wikiMakeCard(title, subtitle, icon, kind, value) {
  var button = document.createElement("button");
  button.type = "button";
  button.className = kind === "topic" ? "wiki-topic" : "wiki-result";
  button.dataset.wikiAction = kind === "category" ? "category" : "article";
  button.dataset.wikiValue = value || title;
  var ico = document.createElement("span");
  ico.className = kind === "topic" ? "wiki-topic-icon" : "wiki-result-icon";
  ico.textContent = icon || "📘";
  var copy = document.createElement("span");
  copy.className = kind === "topic" ? "" : "wiki-result-copy";
  var strong = document.createElement("b");
  strong.textContent = title;
  copy.appendChild(strong);
  if (subtitle) {
    var small = document.createElement("small");
    small.textContent = subtitle;
    copy.appendChild(small);
  }
  var arrow = document.createElement("i");
  arrow.className = kind === "topic" ? "" : "wiki-result-arrow";
  arrow.textContent = "›";
  button.append(ico, copy, arrow);
  return button;
}
function wikiRenderTopics() {
  var host = $("wikiTopics");
  if (!host) return;
  host.textContent = "";
  IOM_WIKI_TOPICS.forEach(function(item) {
    host.appendChild(wikiMakeCard(item[1], "Otwórz artykuły z tego obszaru", item[0], "topic", item[2]));
  });
  var count = $("wikiShortcutCount");
  if (count) count.textContent = IOM_WIKI_TOPICS.length + " skrótów";
}
function wikiRenderCategories(categories) {
  var host = $("wikiCategories");
  if (!host) return;
  host.textContent = "";
  categories.forEach(function(item) {
    var name = typeof item === "string" ? item : item.category;
    if (!name) return;
    host.appendChild(wikiMakeCard(name.replace(/_/g," "), "Zobacz artykuły w kategorii", "▦", "category", name));
  });
  var count = $("wikiCategoryCount");
  if (count) count.textContent = categories.length + " kategorii";
  if (!categories.length) host.textContent = "Wiki nie zwróciło kategorii.";
}
function wikiRenderFeatured(pages) {
  var host = $("wikiFeatured");
  if (!host) return;
  host.textContent = "";
  (pages || []).forEach(function(page) {
    host.appendChild(wikiMakeCard(page.title, "Artykuł z oficjalnej Wiki gry", "📖", "article", page.title));
  });
}
function wikiShowHome() {
  $("wikiHomeView").hidden = false;
  $("wikiResultsView").hidden = true;
  $("wikiArticleView").hidden = true;
  $("wikiBackBtn").disabled = iomWiki.history.length === 0;
  $("wikiResults").textContent = "";
}
function wikiShowResults(title, pages) {
  $("wikiHomeView").hidden = true;
  $("wikiResultsView").hidden = false;
  $("wikiArticleView").hidden = true;
  $("wikiResultsTitle").textContent = title;
  var host = $("wikiResults");
  host.textContent = "";
  if (!pages.length) {
    host.textContent = "Brak wyników. Spróbuj innej nazwy.";
  } else {
    pages.forEach(function(page) {
      host.appendChild(wikiMakeCard(page.title, (page.snippet || page.description || "Otwórz artykuł").replace(/<[^>]*>/g,""), "📘", "article", page.title));
    });
  }
  $("wikiBackBtn").disabled = iomWiki.history.length === 0;
}
async function wikiLoadHome(force) {
  if (iomWiki.loading || (iomWiki.ready && !force)) return;
  iomWiki.loading = true;
  wikiStatus("Pobieram kategorie i polecane artykuły z Wiki…");
  wikiRenderTopics();
  try {
    var results = await Promise.all([
      wikiApi({ action:"query", list:"allcategories", aclimit:"40", acdir:"ascending" }, 12000),
      wikiApi({ action:"query", list:"random", rnnamespace:"0", rnlimit:"5" }, 12000)
    ]);
    iomWiki.categories = (results[0].query && results[0].query.allcategories) || [];
    wikiRenderCategories(iomWiki.categories);
    wikiRenderFeatured((results[1].query && results[1].query.random) || []);
    iomWiki.ready = true;
    wikiStatus("Połączono z Wiki Idle Obelisk Miner. Wybierz kategorię, skrót lub wyszukaj artykuł.");
  } catch (error) {
    wikiStatus("Nie udało się pobrać danych Wiki: " + error.message + ". Dotknij Start, aby spróbować ponownie.", true);
    var cat = $("wikiCategories");
    if (cat && !cat.children.length) cat.textContent = "Kategorie są chwilowo niedostępne.";
    var featured = $("wikiFeatured");
    if (featured && !featured.children.length) featured.textContent = "Artykuły są chwilowo niedostępne.";
  } finally {
    iomWiki.loading = false;
  }
}
async function wikiSearch(query, addHistory) {
  query = String(query || "").trim();
  if (addHistory !== false) iomWiki.history.push({ view: $("wikiArticleView").hidden ? ($("wikiResultsView").hidden ? "home" : "results") : "article", title: $("wikiResultsTitle").textContent, query: iomWiki.lastSearch });
  if (!query) { wikiStatus("Wpisz nazwę artykułu lub kategorii."); return; }
  iomWiki.lastSearch = query;
  wikiStatus("Szukam w Wiki: " + query + "…");
  try {
    var data = await wikiApi({ action:"query", list:"search", srsearch:query, srlimit:"25", srnamespace:"0" }, 12000);
    var pages = (data.query && data.query.search) || [];
    wikiShowResults("Wyniki: " + query, pages);
    wikiStatus("Znaleziono " + pages.length + " wyników.");
    $("wikiSuggestions").hidden = true;
  } catch (error) {
    wikiStatus("Wyszukiwanie nie powiodło się: " + error.message, true);
  }
}
async function wikiOpenCategory(category, addHistory) {
  if (addHistory !== false) iomWiki.history.push({ view: $("wikiArticleView").hidden ? ($("wikiResultsView").hidden ? "home" : "results") : "article", title: $("wikiResultsTitle").textContent, query: iomWiki.lastSearch, category: category });
  $("wikiBackBtn").disabled = iomWiki.history.length === 0;
  wikiStatus("Wczytuję kategorię: " + category + "…");
  try {
    var data = await wikiApi({ action:"query", list:"categorymembers", cmtitle:"Category:" + category, cmlimit:"50", cmtype:"page|subcat" }, 12000);
    var pages = (data.query && data.query.categorymembers) || [];
    wikiShowResults("Kategoria: " + category, pages);
    wikiStatus("Wczytano " + pages.length + " elementów kategorii.");
  } catch (error) {
    // Nie każda wersja MediaWiki obsługuje cmtype z kilkoma wartościami.
    try {
      var fallback = await wikiApi({ action:"query", list:"categorymembers", cmtitle:"Category:" + category, cmlimit:"50" }, 12000);
      var items = (fallback.query && fallback.query.categorymembers) || [];
      wikiShowResults("Kategoria: " + category, items);
      wikiStatus("Wczytano " + items.length + " elementów kategorii.");
    } catch (secondError) {
      wikiStatus("Nie udało się otworzyć kategorii: " + secondError.message, true);
    }
  }
}
function wikiDecodePart(value) {
  try { return decodeURIComponent(String(value || "").split("+").join(" ")); }
  catch (_) { return String(value || "").split("_").join(" "); }
}
function wikiCleanArticle(html, currentTitle) {
  var parser = new DOMParser();
  var doc = parser.parseFromString(html || "", "text/html");
  doc.querySelectorAll("script,style,iframe,form,button,.mw-editsection,.navbox,.metadata,.reference,.reflist,.printfooter").forEach(function(node){ node.remove(); });
  var basePath = "/wiki/" + encodeURIComponent(String(currentTitle || "").replace(/ /g, "_"));
  var baseUrl = "https://shminer.miraheze.org" + basePath;
  doc.querySelectorAll("a").forEach(function(a) {
    var href = a.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#") return;
    a.dataset.wikiOriginalHref = href;
    try {
      var url = new URL(href, baseUrl);
      if (url.hostname === "shminer.miraheze.org") {
        var title = "";
        if (url.pathname.indexOf("/wiki/") === 0) title = wikiDecodePart(url.pathname.slice(6)).split("_").join(" ");
        if (!title && (url.pathname.endsWith("/w/index.php") || url.searchParams.has("title"))) title = url.searchParams.get("title") || "";
        if (title) {
          a.dataset.wikiTitle = title;
          if (url.hash) a.dataset.wikiSection = wikiDecodePart(url.hash.slice(1));
          a.setAttribute("href", "#wiki-internal-link");
          a.removeAttribute("target");
          a.removeAttribute("rel");
          return;
        }
        if (url.hash) {
          a.setAttribute("href", url.hash);
          return;
        }
      }
      if (url.protocol === "http:" || url.protocol === "https:") {
        a.setAttribute("href", url.href);
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
      } else {
        a.removeAttribute("href");
      }
    } catch (_) {
      a.removeAttribute("href");
    }
  });
  doc.querySelectorAll("img").forEach(function(img) {
    var src = img.getAttribute("src") || "";
    if (src.indexOf("//") === 0) img.setAttribute("src","https:" + src);
    else if (src.charAt(0) === "/") img.setAttribute("src","https://shminer.miraheze.org" + src);
    img.removeAttribute("srcset");
    img.style.maxWidth = "100%";
    img.style.height = "auto";
  });
  return doc.body.innerHTML;
}
function wikiScrollToSection(section) {
  if (!section) return false;
  var content = $("wikiArticleView").querySelector(".wiki-content");
  if (!content) return false;
  var wanted = wikiDecodePart(section).replace(/_/g, " ").toLowerCase();
  var nodes = content.querySelectorAll("[id],a[name]");
  var target = null;
  nodes.forEach(function(node) {
    if (target) return;
    var id = node.id || node.getAttribute("name") || "";
    var normalized = wikiDecodePart(id).replace(/_/g, " ").toLowerCase();
    if (normalized === wanted) target = node;
  });
  if (!target) {
    var headings = content.querySelectorAll("h1,h2,h3,h4,h5,h6");
    headings.forEach(function(node) {
      if (target) return;
      if ((node.textContent || "").trim().toLowerCase() === wanted) target = node;
    });
  }
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }
  return false;
}
async function wikiOpenArticle(title, addHistory, section) {
  title = String(title || "").trim();
  if (!title) return;
  var article = $("wikiArticleView");
  if (!article.hidden && article.dataset.title === title && section) {
    if (!wikiScrollToSection(section)) wikiStatus("Nie znaleziono sekcji: " + section);
    return;
  }
  if (addHistory !== false) {
    var current = article.hidden
      ? { view: $("wikiResultsView").hidden ? "home" : "results", title: $("wikiResultsTitle").textContent, query: iomWiki.lastSearch }
      : { view:"article", title: article.dataset.title, section: article.dataset.section || "" };
    iomWiki.history.push(current);
    if (iomWiki.history.length > 30) iomWiki.history.shift();
  }
  $("wikiHomeView").hidden = true;
  $("wikiResultsView").hidden = true;
  article.hidden = false;
  article.dataset.title = title;
  article.dataset.section = section || "";
  article.innerHTML = '<div class="wiki-status">Otwieram artykuł…</div>';
  $("wikiBackBtn").disabled = iomWiki.history.length === 0;
  wikiStatus("Otwieram artykuł: " + title + "…");
  try {
    var data = await wikiApi({ action:"parse", page:title, prop:"text|displaytitle", disableeditsection:"1" }, 15000);
    if (!data.parse) throw new Error("Wiki nie zwróciła treści artykułu.");
    var heading = document.createElement("h2");
    heading.className = "wiki-article-title";
    heading.textContent = data.parse.title || title;
    var content = document.createElement("div");
    content.className = "wiki-content";
    content.innerHTML = wikiCleanArticle(data.parse.text || "", data.parse.title || title);
    article.textContent = "";
    article.append(heading, content);
    if (section) {
      window.setTimeout(function() {
        if (!wikiScrollToSection(section)) wikiStatus("Artykuł otwarty, ale nie znaleziono sekcji: " + section);
      }, 80);
    }
    wikiStatus("Artykuł załadowany: " + (data.parse.title || title));
  } catch (error) {
    article.textContent = "";
    var msg = document.createElement("p");
    msg.textContent = "Nie udało się otworzyć artykułu: " + error.message;
    article.appendChild(msg);
    wikiStatus("Błąd artykułu: " + error.message, true);
  }
}
function wikiBack() {
  var previous = iomWiki.history.pop();
  if (!previous) { wikiShowHome(); return; }
  $("wikiBackBtn").disabled = iomWiki.history.length === 0;
  if (previous.view === "article") wikiOpenArticle(previous.title, false, previous.section);
  else if (previous.view === "results" && previous.category) {
    wikiOpenCategory(previous.category, false);
  } else if (previous.view === "results" && previous.query) {
    wikiSearch(previous.query, false);
  } else wikiShowHome();
}
function wikiInit() {
  if (!$("wikiTopics")) return;
  wikiRenderTopics();
  $("wikiHomeBtn").addEventListener("click", function(){ iomWiki.history = []; wikiShowHome(); wikiLoadHome(true); });
  $("wikiBackBtn").addEventListener("click", wikiBack);
  $("wikiResultsBack").addEventListener("click", function(){ wikiBack(); });
  $("wikiRandomBtn").addEventListener("click", async function(){
    wikiStatus("Losuję artykuł…");
    try {
      var data = await wikiApi({ action:"query", list:"random", rnnamespace:"0", rnlimit:"1" }, 10000);
      var page = data.query && data.query.random && data.query.random[0];
      if (page) wikiOpenArticle(page.title);
      else throw new Error("Brak losowego artykułu.");
    } catch(error) { wikiStatus("Nie udało się wylosować artykułu: " + error.message, true); }
  });
  $("wikiSearchBtn").addEventListener("click", function(){ wikiSearch($("wikiSearchInput").value); });
  $("wikiSearchInput").addEventListener("keydown", function(event){ if (event.key === "Enter") { event.preventDefault(); wikiSearch(this.value); } });
  $("wikiSearchInput").addEventListener("input", function(){
    var clear = $("wikiSearchClear");
    clear.hidden = !this.value;
  });
  $("wikiSearchClear").addEventListener("click", function(){
    $("wikiSearchInput").value = "";
    this.hidden = true;
    $("wikiSuggestions").hidden = true;
    $("wikiSearchInput").focus();
  });
  document.addEventListener("click", function(event) {
    var link = event.target.closest(".wiki-content a");
    if (link) {
      var title = link.dataset.wikiTitle || "";
      var section = link.dataset.wikiSection || "";
      if (!title) {
        var rawHref = link.dataset.wikiOriginalHref || link.getAttribute("href") || "";
        try {
          var currentTitle = $("wikiArticleView").dataset.title || "";
          var baseUrl = "https://shminer.miraheze.org/wiki/" + encodeURIComponent(currentTitle.replace(/ /g, "_"));
          var targetUrl = new URL(rawHref, baseUrl);
          if (targetUrl.hostname === "shminer.miraheze.org") {
            if (targetUrl.pathname.indexOf("/wiki/") === 0) title = wikiDecodePart(targetUrl.pathname.slice(6)).split("_").join(" ");
            if (!title && targetUrl.searchParams.has("title")) title = targetUrl.searchParams.get("title") || "";
            if (targetUrl.hash) section = wikiDecodePart(targetUrl.hash.slice(1));
          }
        } catch (_) {}
      }
      if (title) {
        event.preventDefault();
        event.stopPropagation();
        wikiOpenArticle(title, true, section);
        return;
      }
    }
    var item = event.target.closest("[data-wiki-action]");
    if (!item) return;
    var value = item.dataset.wikiValue;
    if (item.dataset.wikiAction === "category") wikiOpenCategory(value);
    else if (item.dataset.wikiAction === "article") wikiOpenArticle(value, true);
    else wikiSearch(value);
  });
  wikiLoadHome(false);
}

// Init & Bindings
$("aiEndpoint").value = getAIEndpoint(); $("tavK").value = st.tavilyKey; $("modS").value = st.model; $("noFB").checked = st.noFallback; $("uWeb").checked = st.useWeb; $("rawJson").value = st.lastJson;
// Przy starcie odtwarzamy pełny zapis i od razu odbudowujemy wszystkie widoki aplikacji.
(function restoreGameOnStartup() {
  restorePersistentGameJson().then(function(saved) {
    var raw = saved || st.lastJson || "";
    if (raw) appJ(raw, false);
  });
})();

$("aiEndpoint").onchange = function() { localStorage.setItem("iom_ai_endpoint", $("aiEndpoint").value.trim().replace(/\/$/, "")); refH(); };
$("tavK").oninput = function() { sv("iom_tavily_key", $("tavK").value.replace(/\s+/g, "")); };
$("modS").onchange = function() { sv("iom_model", $("modS").value); refH(); };
$("noFB").onchange = function() { sv("iom_no_fb", $("noFB").checked ? "1" : "0"); };
$("uWeb").onchange = function() { sv("iom_web_search", $("uWeb").checked ? "1" : "0"); refH(); };

$("bSyncSkJ").onclick = function(e) { sparks(e); var p = parsJ($("rawJson").value); if (syncSkillFromJson(p)) { renderSkillTree(); tst("🔄 Zsynchronizowano Drzewko z JSON"); } else tst("⚠️ Wklej najpierw zapis"); };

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

document.querySelectorAll(".chip").forEach(function(b) { b.onclick = function(e) { sparks(e); $("uPr").value = b.dataset.q; tst("Wybrano pytanie"); }; });
$("bTogManual").onclick = function() {
  var mw = $("jManualWrap");
  if (!mw) return;
  mw.classList.toggle("hid");
  if (!mw.classList.contains("hid")) $("rawJson").focus();
};
$("bPaste").onclick = async function(e) {
  sparks(e);
  try {
    var c = await navigator.clipboard.readText();
    if (c) appJ(c, true);
    else tst("Pusty schowek");
  } catch (er) {
    var mw = $("jManualWrap");
    if (mw) mw.classList.remove("hid");
    $("rawJson").focus();
    tst("Przytrzymaj pole i wybierz Wklej");
  }
};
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
// Zdarzenia czatu są obsługiwane globalnie, niezależnie od inicjalizacji modułów.
renderIomChat();
wikiInit(); // Uruchom pobieranie kategorii, skrótów i artykułów Wiki przy starcie.

$("bRstG").onclick = function() { var p = parsJ($("rawJson").value); if (p && !p.error) { ensG(p, true); renG(p); tst("↺ Auto-cel"); } };
$("bGenG").onclick = async function() {
  var k = "", p = parsJ($("rawJson").value); if (!aiReady() || !p || p.error) return tst("Skonfiguruj AI i wklej zapis");
  $("gAiS").textContent = "Tworzę cel...";
  try {
    var pSlim = Object.assign({}, p); delete pSlim.skArr;
    var r = await cFB({ system_instruction: { parts: [{ text: SYS }] }, contents: [{ role: "user", parts: [{ text: 'Zwróć TYLKO JSON {"title":"...","reward":"...","steps":["1","2","3"]}. ' + skillText() + " " + JSON.stringify(pSlim) }] }] }, $("modS").value, k);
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
  var endpoint = getAIEndpoint();
  if (!endpoint) return $("apiS").textContent = "Wpisz adres backendu AI.";
  try {
    var r = await fetchTO(endpoint + "/health", {}, 10000);
    var d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || ("HTTP " + r.status));
    $("apiS").textContent = "✅ Backend AI działa. Model: " + (d.model || "Google Gemini");
    tst("Połączenie z AI działa");
  } catch (e) { $("apiS").textContent = "❌ " + e.message; }
};