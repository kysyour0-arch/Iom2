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

var SKILL_NODES = [
  { id: 0, n: "Lucky Strikes", c: 1, x: 50, y: 40, p: [], ic: "cr", d: "Pickaxe Crit Chance +5%, Crit Damage +15%" },
  { id: 1, n: "Bigger Blasts", c: 1, x: 26, y: 110, p: [0], ic: "bm", d: "Bomb Damage +25%" },
  { id: 2, n: "Ore Efficiency", c: 1, x: 74, y: 110, p: [0], ic: "or", d: "Double Craft Chance +5%" },
  { id: 3, n: "Swing Harder", c: 1, x: 26, y: 180, p: [1], ic: "pk", d: "Pickaxe Damage +20%" },
  { id: 4, n: "Ingot Intuition", c: 1, x: 74, y: 180, p: [2], ic: "br", d: "Pickaxe Bar Cost -10" },
  { id: 5, n: "All-Round Bomber", c: 2, x: 14, y: 250, p: [3], ic: "bm", d: "Bomb Damage +40%, Recharge +10%, Bomb Crit +5%" },
  { id: 6, n: "Arsenal Adv.", c: 3, x: 38, y: 250, p: [3], ic: "bt", d: "Bomb Capacity +10, Bomb Damage +10%, Free Bomb +1%" },
  { id: 7, n: "Easy Progressor", c: 3, x: 62, y: 250, p: [4], ic: "fl", d: "Floor Clear Req -10%, PP Gain 1.20x, Ore Sell 1.20x" },
  { id: 8, n: "Wait My Crits Can Crit?", c: 2, x: 86, y: 250, p: [4], ic: "cr", d: "Pickaxe Super Crit Chance +10%" },
  { id: 9, n: "PP Go Up", c: 2, x: 14, y: 320, p: [5], ic: "pp", d: "Prestige Point Gain +25%, Exp Gain +25%" },
  { id: 10, n: "Gems & Chests", c: 2, x: 86, y: 320, p: [8], ic: "gt", d: "Freebie Pack Gives +1 Gem, +1% na Relic Chest" },
  { id: 11, n: "Super Damage", c: 4, x: 14, y: 390, p: [9], ic: "pk", d: "Pickaxe Damage +40%, Crit Dmg +20%, Radius +15%" },
  { id: 13, n: "Hefty Hammers", c: 3, x: 38, y: 390, p: [9], ic: "pk", d: "Triple Craft Chance +5%, 10x Craft Chance +1%" },
  { id: 14, n: "Relic Rampage", c: 3, x: 62, y: 390, p: [10], ic: "gt", d: "+0.1% Pickaxe Damage za każdy otwarty Relic Chest" },
  { id: 12, n: "Just Wait Faster", c: 4, x: 86, y: 390, p: [10], ic: "wt", d: "Freebie Pack Timer -60s" },
  { id: 15, n: "Chronokeeper", c: 5, x: 38, y: 465, p: [13], ic: "wt", d: "2x Offline Itemy i Relikty, Freebie Cap +1, Bomb Cap +10" },
  { id: 16, n: "Gem Bomb", c: 5, x: 62, y: 465, p: [14], ic: "gm", d: "Odblokowuje Gem Bomb (obrażenia od gemów, 3% na drop gemów)" },
  { id: 17, n: "Mech. Evolution", c: 7, x: 14, y: 465, p: [13], ic: "dr", d: "Drone Suit Upgrade Cap +3" },
  { id: 18, n: "Treasure Hunter", c: 7, x: 86, y: 465, p: [14], ic: "gt", d: "Freebie Relic Chest Chance +1%" },
  { id: 19, n: "Demolition Exp.", c: 5, x: 38, y: 540, p: [15], ic: "bm", d: "Bomb Crit Dmg/Crit, Super Crit +20%" },
  { id: 20, n: "Wait My Super Crits Can Crit?", c: 5, x: 62, y: 540, p: [16], ic: "cr", d: "Pickaxe Ultra Crit Chance +20%" },
  { id: 21, n: "Auto-Bomber", c: 10, x: 38, y: 615, p: [19], ic: "bt", d: "Automatycznie odpala wybraną bombę co 1.25s (działa offline)" },
  { id: 22, n: "Perfect Gold", c: 10, x: 62, y: 615, p: [20], ic: "st", d: "Golden Floor Ore Multiplier +2x" },
  { id: 23, n: "Flamboyant Bombs", c: 12, x: 26, y: 690, p: [21], ic: "bm", d: "Bomb Damage +150%" },
  { id: 24, n: "More Ore More Problems", c: 12, x: 74, y: 690, p: [16, 20], ic: "or", d: "Ores Per Screen +2, Bar Craft Costs -10%" },
  { id: 25, n: "Free? Great Price!", c: 12, x: 16, y: 765, p: [23], ic: "gt", d: "Freebie Timer -60s" },
  { id: 26, n: "Wait My Ultra Crits Can Crit?", c: 12, x: 84, y: 765, p: [24], ic: "cr", d: "Pickaxe Damage +200%" },
  { id: 27, n: "Do Upgrades Ever End?", c: 15, x: 16, y: 840, p: [25], ic: "pk", d: "Podnosi limity ulepszeń" },
  { id: 30, n: "Stonks", c: 22, x: 50, y: 840, p: [24], ic: "gm", d: "Szansa na Stonks z Freebie Packa [OB 17+]" },
  { id: 28, n: "Optical Phenom.", c: 18, x: 84, y: 840, p: [26], ic: "vn", d: "All Pets level up chance +15%" },
  { id: 29, n: "Tried Luckier?", c: 15, x: 16, y: 915, p: [27], ic: "cr", d: "Dodatkowy rzut na rzadkie dropy" },
  { id: 31, n: "Gasoline Guzzler", c: 10, x: 38, y: 915, p: [29], ic: "dr", d: "Moc i oszczędność paliwa dronów" },
  { id: 32, n: "I Have Wares", c: 25, x: 84, y: 915, p: [30], ic: "gt", d: "Bonusy itemów ze sklepu" },
];

var SKILL_ORDER = [16, 15, 7, 20, 19, 22, 21, 24, 30, 23, 25, 17, 18, 6, 11, 26, 27, 28, 29, 31, 33, 32, 34, 35, 36, 37, 38, 39, 43, 44, 42];

// Układ 1:1 z gry (v2.2.66): [x, y ze screenów, rodzic, wymagany poziom obelisku]; numer = indeks w skill_tree_nodes_array
var SK_LAYOUT = [[595,445],[310,920,0],[878,920,0],[310,1392,1],[878,1392,2],[193,1868,3],[430,1868,3],[762,1868,4],[1000,1868,4],[193,2343,5],[1000,2343,8],[190,2816,9],[1000,2816,10],[430,3288,9],[762,3288,10],[430,3763,13],[762,3763,14],[190,4000,13],[1000,4000,14],[430,4237,15],[762,4237,16],[430,4712,19],[762,4712,20],[310,5185,21],[878,5185,22],[193,5660,23],[1000,5660,24],[430,6135,25],[762,6135,26],[430,6610,27],[762,6610,28],[147,6940,29],[1043,6940,30],
[405,7035,35,20],[783,7035,36,20],[258,7400,31,19],[930,7400,32,19],[485,7565,33,23],[705,7565,34,23],[485,7825,37,30],[705,7825,38,30],[313,8040,37,26],[878,8040,38,26],[120,8210,31,37],[1070,8210,32,37],[310,8330,41,30],[878,8385,49,26],[120,8480,43,37],[1070,8480,44,37],[598,8505,41,26],[120,8740,47,50],[1070,8740,48,50],[275,8878,49,43],[595,8878,52,44],[912,8878,53,45],[120,9170,52,55],[595,9170,53,60],[912,9170,54,60],[275,9455,52,60],[595,9455,58,60],[912,9455,59,60],[275,9835,62,64],[595,9835,59,62],[912,9835,62,64],[595,10122,62,64],[275,10307,61,70],[912,10307,63,70],[275,10595,68,72],[595,10595,64,71],[595,10877,68,72]];
SKILL_NODES = SK_LAYOUT.map(function(a, i) {
  var n = SKILL_NODES.filter(function(o) { return o.id === i; })[0] || { id: i, n: "???", c: 0, ic: "", d: "Nazwa i koszt są w grze ukryte do wymaganego poziomu obelisku." };
  n.x = +(a[0] / 11.89).toFixed(1); n.y = Math.round((a[1] + (i >= 52 ? 170 : i >= 41 ? 45 : 0) - 445) * 0.24) + 40;
  n.p = a.length > 2 ? [a[2]] : []; n.lv = a[3] || 0;
  return n;
});
SKILL_ORDER = SKILL_ORDER.filter(function(i) { return i < 33; });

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