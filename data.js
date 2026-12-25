var px = function(r) {
  return '<svg width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges">' + r + '</svg>';
};

var AI = {
  pk: px('<rect x="3" y="2" width="8" height="2" fill="#22d3ee"/><rect x="11" y="4" width="2" height="4" fill="#22d3ee"/><rect x="8" y="4" width="2" height="2" fill="#fbbf24"/><rect x="6" y="6" width="2" height="2" fill="#b45309"/><rect x="4" y="8" width="2" height="2" fill="#b45309"/>'),
  bm: px('<rect x="9" y="2" width="3" height="2" fill="#fbbf24"/><rect x="4" y="6" width="8" height="8" fill="#475569"/><rect x="6" y="8" width="4" height="4" fill="#ef4444"/>'),
  xp: px('<rect x="2" y="5" width="12" height="6" fill="#10b981"/><rect x="4" y="7" width="8" height="2" fill="#a7f3d0"/>'),
  cr: px('<rect x="7" y="1" width="2" height="14" fill="#fbbf24"/><rect x="1" y="7" width="14" height="2" fill="#fbbf24"/><rect x="5" y="5" width="6" height="6" fill="#ef4444"/>'),
  or: px('<rect x="3" y="5" width="10" height="8" fill="#64748b"/><rect x="6" y="7" width="4" height="4" fill="#fbbf24"/>'),
  br: px('<rect x="2" y="6" width="12" height="5" fill="#d97706"/><rect x="4" y="7" width="8" height="2" fill="#fef08a"/>'),
  pp: px('<rect x="7" y="2" width="2" height="12" fill="#10b981"/><rect x="4" y="5" width="8" height="6" fill="#34d399"/>'),
  sh: px('<rect x="3" y="2" width="10" height="7" fill="#38bdf8"/><rect x="5" y="9" width="6" height="4" fill="#0284c7"/>'),
  fl: px('<rect x="3" y="2" width="10" height="12" fill="#b45309"/><rect x="5" y="4" width="6" height="8" fill="#fbbf24"/>'),
  bt: px('<rect x="6" y="1" width="4" height="2" fill="#94a3b8"/><rect x="4" y="3" width="8" height="11" fill="#3b82f6"/>'),
  st: px('<rect x="4" y="2" width="8" height="12" fill="#c084fc"/><rect x="6" y="4" width="4" height="4" fill="#f5d0fe"/>'),
  gm: px('<rect x="4" y="2" width="8" height="2" fill="#67e8f9"/><rect x="2" y="4" width="12" height="4" fill="#22d3ee"/><rect x="4" y="8" width="8" height="4" fill="#06b6d4"/>'),
  dr: px('<rect x="3" y="4" width="10" height="6" fill="#10b981"/><rect x="5" y="5" width="2" height="2" fill="#fef08a"/><rect x="9" y="5" width="2" height="2" fill="#fef08a"/>'),
  pt: px('<rect x="3" y="5" width="10" height="7" fill="#ef4444"/><rect x="5" y="7" width="2" height="2" fill="#fff"/><rect x="9" y="7" width="2" height="2" fill="#fff"/>'),
  vn: px('<rect x="2" y="4" width="12" height="8" fill="#334155"/><rect x="5" y="6" width="3" height="3" fill="#c084fc"/><rect x="9" y="7" width="3" height="3" fill="#22d3ee"/>'),
  sr: px('<rect x="7" y="1" width="2" height="14" fill="#fde047"/><rect x="1" y="7" width="14" height="2" fill="#fde047"/><rect x="5" y="5" width="6" height="6" fill="#f59e0b"/>'),
  gt: px('<rect x="2" y="4" width="12" height="3" fill="#ef4444"/><rect x="3" y="7" width="10" height="7" fill="#dc2626"/><rect x="7" y="4" width="2" height="10" fill="#fbbf24"/>'),
  wt: px('<rect x="4" y="3" width="8" height="10" fill="#fbbf24"/><rect x="5" y="5" width="6" height="6" fill="#0f172a"/><rect x="7" y="6" width="2" height="3" fill="#22d3ee"/>')
};

// 25 artefaktów Prestige (T1-T4)
var ART_DEFS = [
  { id: "t1_pick", t: 1, n: "Pickaxe Damage", ic: "pk", b: 10, u: "%", m: 25, dl: 25, dc: 0 },
  { id: "t1_pcost", t: 1, n: "Pickaxe Cost", ic: "pk", b: -3, u: " Bar", m: 5, dl: 5, dc: 0 },
  { id: "t1_exp", t: 1, n: "Experience Gain", ic: "xp", b: 10, u: "%", m: 20, dl: 20, dc: 0 },
  { id: "t1_free", t: 1, n: "Free Craft Chance", ic: "cr", b: 2, u: "%", m: 10, dl: 10, dc: 0 },
  { id: "t1_tri", t: 1, n: "Triple Craft Chance", ic: "cr", b: 2, u: "%", m: 10, dl: 10, dc: 0 },
  { id: "t1_rad", t: 1, n: "Pickaxe Radius", ic: "pk", b: 12, u: "%", m: 5, dl: 5, dc: 0 },
  { id: "t1_ore", t: 1, n: "Ore Sell Price", ic: "or", b: 12, u: "%", m: 10, dl: 10, dc: 0 },
  { id: "t1_dur", t: 1, n: "Item Duration", ic: "xp", b: 6, u: "%", m: 10, dl: 10, dc: 0 },
  { id: "t1_bomb", t: 1, n: "Bomb Damage", ic: "bm", b: 30, u: "%", m: 25, dl: 25, dc: 0 },
  { id: "t1_cd", t: 1, n: "Obelisk Cooldown", ic: "sh", b: -3, u: "%", m: 10, dl: 10, dc: 0 },
  { id: "t2_pick", t: 2, n: "Pickaxe Damage", ic: "pk", b: 25, u: "%", m: 25, dl: 22, dc: 74119 },
  { id: "t2_bomb", t: 2, n: "Bomb Damage", ic: "bm", b: 50, u: "%", m: 25, dl: 6, dc: 1114 },
  { id: "t2_pp", t: 2, n: "Prestige Point Gain", ic: "pp", b: 5, u: "%", m: 10, dl: 10, dc: 0 },
  { id: "t2_sc", t: 2, n: "Pickaxe Super Crit", ic: "cr", b: 1, u: "%", m: 10, dl: 10, dc: 0 },
  { id: "t2_fl", t: 2, n: "Floor Clear Req.", ic: "fl", b: -5, u: "%", m: 10, dl: 10, dc: 0 },
  { id: "t3_pick", t: 3, n: "Pickaxe Damage", ic: "pk", b: 60, u: "%", m: 25, dl: 12, dc: 116000 },
  { id: "t3_bomb", t: 3, n: "Bomb Damage", ic: "bm", b: 80, u: "%", m: 25, dl: 0, dc: 0 },
  { id: "t3_bsc", t: 3, n: "Bomb Super Crit", ic: "cr", b: 2, u: "%", m: 10, dl: 1, dc: 200000 },
  { id: "t3_arm", t: 3, n: "Obelisk Armor", ic: "sh", b: -2, u: "%", m: 10, dl: 0, dc: 0 },
  { id: "t3_bcap", t: 3, n: "Bomb Capacity", ic: "bt", b: 3, u: "", m: 10, dl: 0, dc: 0 },
  { id: "t4_pick", t: 4, n: "Pickaxe/Statue", ic: "st", b: 10, u: "%", m: 25, dl: 0, dc: 0 },
  { id: "t4_bomb", t: 4, n: "Bomb/Statue", ic: "bm", b: 15, u: "%", m: 25, dl: 0, dc: 0 },
  { id: "t4_oc", t: 4, n: "Pickaxe Omega Crit", ic: "cr", b: 1, u: "%", m: 10, dl: 0, dc: 0 },
  { id: "t4_bar", t: 4, n: "Bar Output Multi", ic: "or", b: 0.4, u: "%", m: 10, dl: 0, dc: 0 },
  { id: "t4_vein", t: 4, n: "Vein Spawn Rate", ic: "or", b: 1, u: "%", m: 10, dl: 0, dc: 0 }
];

// Drzewko Umiejętności (indeksy zgodne z skill_tree_nodes_array)
var SKILL_NODES = [
  { id: 0, n: "Lucky Strikes", c: 1, x: 50, y: 40, p: [], ic: "cr", d: "Pickaxe Crit Chance +5%, Crit Damage +15%" },
  { id: 1, n: "Bigger Blasts", c: 1, x: 26, y: 112, p: [0], ic: "bm", d: "Bomb Damage +25%" },
  { id: 2, n: "Ore Efficiency", c: 1, x: 74, y: 112, p: [0], ic: "or", d: "Double Craft Chance +5%" },
  { id: 3, n: "Swing Harder", c: 1, x: 26, y: 184, p: [1], ic: "pk", d: "Pickaxe Damage +20%" },
  { id: 4, n: "Ingot Intuition", c: 1, x: 74, y: 184, p: [2], ic: "br", d: "Pickaxe Bar Cost -10" },
  { id: 5, n: "All-Round Bomber", c: 2, x: 14, y: 256, p: [3], ic: "bm", d: "Bomb Radius +25%, Bomb Recharge Rate +20%" },
  { id: 6, n: "Arsenal Adv.", c: 3, x: 38, y: 256, p: [3], ic: "bt", d: "Bomb Capacity +15, Bomb Crit Chance +10%" },
  { id: 7, n: "Easy Progressor", c: 3, x: 62, y: 256, p: [4], ic: "fl", d: "Floor Clear Req -10%, PP Gain 1.20x, Ore Sell 1.20x" },
  { id: 8, n: "Wait Crits Crit?", c: 2, x: 86, y: 256, p: [4], ic: "cr", d: "Pickaxe Super Crit Chance +10%" },
  { id: 9, n: "PP Go Up", c: 2, x: 26, y: 328, p: [5, 6], ic: "pp", d: "Prestige Point Gain +25%" },
  { id: 10, n: "Gems & Chests", c: 2, x: 74, y: 328, p: [7, 8], ic: "gt", d: "Freebie Pack +1 Gem, +1% szansy na Relic Chest" },
  { id: 11, n: "Super Damage", c: 3, x: 14, y: 400, p: [9], ic: "pk", d: "Pickaxe Super Crit Damage +50%" },
  { id: 13, n: "Hefty Hammers", c: 2, x: 38, y: 400, p: [9], ic: "pk", d: "Triple Craft Chance +5%, Pickaxe Damage +25%" },
  { id: 14, n: "Relic Rampage", c: 3, x: 62, y: 400, p: [10], ic: "gt", d: "Relic Chests drop rate & chest bonuses boost" },
  { id: 12, n: "Just Wait Faster", c: 4, x: 86, y: 400, p: [10], ic: "wt", d: "Freebie Pack Timer -60s" },
  { id: 15, n: "Chronokeeper", c: 5, x: 38, y: 472, p: [13], ic: "wt", d: "2x Offline Items & Relics, Freebie Cap +1, Bomb Cap +10" },
  { id: 17, n: "Mech. Evolution", c: 4, x: 62, y: 472, p: [14], ic: "dr", d: "Drone Damage +25%, Movespeed +25%" },
  { id: 19, n: "Demolition Exp.", c: 4, x: 26, y: 544, p: [11, 15], ic: "bm", d: "Bomb Crit Damage +50%, Bomb Super Crit +10%" },
  { id: 16, n: "Gem Bomb", c: 5, x: 50, y: 544, p: [15, 17], ic: "gm", d: "Odblokowuje Gem Bomb (daje klejnoty!)" },
  { id: 18, n: "Treasure Hunter", c: 4, x: 78, y: 544, p: [12, 17], ic: "gt", d: "Multi Chest Chance +15%, Chest Meter +15%" },
  { id: 21, n: "Auto-Bomber", c: 10, x: 26, y: 616, p: [19], ic: "bt", d: "Automatycznie odpala wybraną bombę co 1.25s (działa offline)" },
  { id: 20, n: "Super Crits?", c: 5, x: 78, y: 616, p: [18], ic: "cr", d: "Pickaxe Ultra Crit Chance +1%, Super Crit Dmg +30%" },
  { id: 25, n: "Free? Great Price!", c: 6, x: 18, y: 688, p: [21], ic: "gt", d: "Dodatkowy bonus darmowych paczek i szybki refresh" },
  { id: 23, n: "Flamboyant Bombs", c: 6, x: 42, y: 688, p: [21], ic: "bm", d: "Bomb Damage & Multiplier boost" },
  { id: 24, n: "More Ore Prob.", c: 6, x: 64, y: 688, p: [16, 20], ic: "or", d: "Multi Rock Chance +25%, Ore Value boost" },
  { id: 22, n: "Perfect Gold", c: 5, x: 86, y: 688, p: [20], ic: "st", d: "Golden Floor Chance +15%, Golden Multi boost" },
  { id: 27, n: "Upgrades End?", c: 8, x: 18, y: 760, p: [25], ic: "pk", d: "Pickaxe & Workshop scaling boost" },
  { id: 30, n: "Stonks", c: 10, x: 50, y: 760, p: [23, 24], ic: "gm", d: "Szansa na trafienie Stonks z Freebie Packa (dużo Gemów!)" },
  { id: 26, n: "Ultra Crits?", c: 8, x: 82, y: 760, p: [22], ic: "cr", d: "Pickaxe Ultra Crit Chance & Damage boost" },
  { id: 29, n: "Tried Luckier?", c: 8, x: 18, y: 832, p: [27], ic: "cr", d: "Dodatkowy rzut na rzadkie dropy i krytyki" },
  { id: 28, n: "Optical Phenom.", c: 8, x: 50, y: 832, p: [30], ic: "vn", d: "Golden / Rainbow mnożniki pięter i żył" },
  { id: 32, n: "I Have Wares", c: 8, x: 82, y: 832, p: [26], ic: "gt", d: "Bonusy itemów i zakupów ze sklepu" },
  { id: 31, n: "Gasoline Guzzler", c: 10, x: 22, y: 904, p: [29], ic: "dr", d: "Wydłuża czas i moc paliwa dronów (OB 18+)" },
  { id: 33, n: "Got More Veins?", c: 10, x: 50, y: 904, p: [28], ic: "vn", d: "Zwiększa pojawianie się żył (Veins, OB 19+)" },
  { id: 34, n: "Saving Rainy Day", c: 10, x: 78, y: 904, p: [32], ic: "gt", d: "Zwiększa bank Lootbugów i paczek" },
  { id: 35, n: "Asking For Bars?", c: 12, x: 22, y: 976, p: [31], ic: "br", d: "Zwiększa produkcję sztabek i oszczędność rudy" },
  { id: 36, n: "Out Of Names", c: 15, x: 50, y: 976, p: [33], ic: "pk", d: "Mocny boost obrażeń kilofa i bomb" },
  { id: 37, n: "Tons Of Damage", c: 15, x: 78, y: 976, p: [34], ic: "pk", d: "Ogromny mnożnik Pickaxe Damage" },
  { id: 38, n: "Three's A Crowd", c: 40, x: 34, y: 1048, p: [35, 36], ic: "dr", d: "Odblokowuje 3. stałego drona (po OB 26)" },
  { id: 39, n: "Polychrome Power", c: 25, x: 68, y: 1048, p: [36, 37], ic: "st", d: "Wzmacnia karty Polychrome i Statues" },
  { id: 42, n: "Fishing Friends", c: 20, x: 24, y: 1120, p: [38], ic: "pt", d: "Bonusy do Fishing (po OB 37)" },
  { id: 43, n: "Friend T1 Items", c: 20, x: 52, y: 1120, p: [38, 39], ic: "xp", d: "Wzmacnia działanie itemów Tier 1" },
  { id: 44, n: "Pick Up Pace", c: 20, x: 80, y: 1120, p: [39], ic: "wt", d: "Przyspiesza ticki i prędkość gry" },
  { id: 45, n: "Summon Two Fish", c: 25, x: 38, y: 1192, p: [42, 43], ic: "pt", d: "Zwiększa połowy w Fishing" },
  { id: 51, n: "Motley School", c: 25, x: 68, y: 1192, p: [43, 44], ic: "sr", d: "Bonusy do późniejszych systemów i Stars" }
];

// Optymalna kolejność priorytetów drzewka wg wiki.gg (v2.2.66)
var SKILL_ORDER = [
  0, 2, 4, 8, 10, 7, 12, 1, 3, 5, 9, 13, 15, 19, 21, 25,
  14, 17, 16, 18, 20, 24, 30, 6, 23, 27, 29, 31, 22, 26, 32, 34,
  11, 28, 33, 35, 36, 37, 38, 39, 43, 44, 42, 45, 51
];

// Kategorie i pełna lista kart (158 kart)
var CARD_CATS = ["Ores", "Bars", "Bombs", "Drones", "Pets", "Veins", "Stars", "Misc"];
var CARD_DEFS = (function() {
  var list = [];
  var ores = ["Tin","Copper","Mithril","Adamant","Runite","Citrine","Amethyst","Topaz","Obsidian","Demonite","VR-Tin","VR-Amethyst","VR-Demonite","VR-ERROR","Lunarium","Earth-C-137","Meteorite","Singularity","Halium","Blasphemite","Angelite","Elysium","Enemite","Beepboopium","Radion-73"];
  ores.forEach(function(n, i) {
    list.push({ id: "ore_" + i, cat: "Ores", n: n, ic: "or" });
    list.push({ id: "bar_" + i, cat: "Bars", n: n + " Bar", ic: "br" });
  });
  ["Basic Bomb","Chain Bomb","Bomb of Plenty","Exp Bomb","MEGABOMB","Infinity Bomb","Transmuter Bomb","Gem Bomb","Cherry Bomb","Battery Bomb","D20 Bomb","Founders Bomb","Veinmorpher Bomb"].forEach(function(n, i) {
    list.push({ id: "bmb_" + i, cat: "Bombs", n: n, ic: "bm" });
  });
  ["Bear Drone","Chain Drone","Midas Drone","Frogger Drone","Veinseeker Drone","Starburst Drone","Elixir Drone","Void Drone","Angler Drone","Prism Drone","Minotaur Drone"].forEach(function(n, i) {
    list.push({ id: "drn_" + i, cat: "Drones", n: n, ic: "dr" });
  });
  ["Crab","Dwarf","Duck","Rabbit","Penguin","Axolotl","Whale","Totem","Happy-Bot","Leprechaun","Starfish","Dino","Mr Nibbles","Nagini","Butterfly","Rhino"].forEach(function(n, i) {
    list.push({ id: "pet_" + i, cat: "Pets", n: n, ic: "pt" });
  });
  ["Stone","Magma","Virtual","Space","Cloud","Atomic","Deepsea","Beach","Valley","Jungle","Volcano","Jurassic","Roman","Industrial","Warfront","Neon"].forEach(function(n, i) {
    list.push({ id: "vn_" + i, cat: "Veins", n: n + " Vein", ic: "vn" });
  });
  ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"].forEach(function(n, i) {
    list.push({ id: "st_" + i, cat: "Stars", n: n, ic: "sr" });
  });
  ["Alex","Blue Cow","Bone","Celio's Hat","Code","Contract","Fishing Rod","Floor 73","Freebie","FrozenAra","Fuel","Golden Lootbug","Golden Ore","Golden Vein","Golden Void","Gleaming Vein","Julk","Lootbug","Lootfrog","Golden Lootfrog","Lute","Miner Name","Novagiant Combo","Pet Pet","Prestige","Rainbow Vein","Rainbow Void","Relic","Stonks","Super Stonks","Ultra Stonks","Store","Super Star","Tap Tap","Void Portal","World 1","World 2","World 3","World 4","Yummy Pizza"].forEach(function(n, i) {
    list.push({ id: "msc_" + i, cat: "Misc", n: n, ic: "st" });
  });
  return list;
})();

var D_WS = [
  { id: "ws_exp", name: "Experience Bomb + Bonus", done: true, lvl: "" },
  { id: "ws_inf", name: "Infinity Bomb", done: true, lvl: "" },
  { id: "ws_cherry", name: "Cherry Bomb", done: true, lvl: "" },
  { id: "ws_ch3x", name: "Chance for 3x Cherry Charges", done: true, lvl: "50%" },
  { id: "ws_mega", name: "Megabomb Damage (OB 9)", done: false, lvl: "" },
  { id: "ws_bcap", name: "Bomb Capacity / Recharge", done: false, lvl: "" },
  { id: "ws_bar", name: "Bar Output / Craft Speed", done: false, lvl: "" },
  { id: "ws_coal", name: "Coal / Fuel Generator (OB 18)", done: false, lvl: "" },
  { id: "ws_vein", name: "Veins / World 2 (OB 19)", done: false, lvl: "" }
];

var D_GM = [
  { id: "gm_drone2", name: "Permanent Drone (2/2 sloty)", done: true },
  { id: "gm_trans", name: "Transmuter Bomb (750)", done: true },
  { id: "gm_mega", name: "Megabomb (500)", done: true },
  { id: "gm_bat", name: "Battery Bomb (1000)", done: true },
  { id: "gm_oresell", name: "Ore Sell Price (+100%, 850)", done: false },
  { id: "gm_skins", name: "Pet Skins (później, nie przed petami)", done: false }
];