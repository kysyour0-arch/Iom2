var px = function(r) {
  return '<svg width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges">' + r + '</svg>';
};

var AI = {
  pk: px('<rect x="3" y="2" width="8" height="2" fill="#22d3ee"/><rect x="11" y="4" width="2" height="4" fill="#22d3ee"/><rect x="8" y="4" width="2" height="2" fill="#fbbf24"/><rect x="6" y="6" width="2" height="2" fill="#b45309"/><rect x="4" y="8" width="2" height="2" fill="#b45309"/>'),
  bm: px('<rect x="9" y="2" width="3" height="2" fill="#fbbf24"/><rect x="4" y="6" width="8" height="8" fill="#475569"/><rect x="6" y="8" width="4" height="4" fill="#ef4444"/>'),
  cr: px('<rect x="7" y="1" width="2" height="14" fill="#fbbf24"/><rect x="1" y="7" width="14" height="2" fill="#fbbf24"/><rect x="5" y="5" width="6" height="6" fill="#ef4444"/>'),
  or: px('<rect x="3" y="5" width="10" height="8" fill="#64748b"/><rect x="6" y="7" width="4" height="4" fill="#fbbf24"/>'),
  br: px('<rect x="2" y="6" width="12" height="5" fill="#d97706"/><rect x="4" y="7" width="8" height="2" fill="#fef08a"/>'),
  pp: px('<rect x="7" y="2" width="2" height="12" fill="#10b981"/><rect x="4" y="5" width="8" height="6" fill="#34d399"/>'),
  fl: px('<rect x="3" y="2" width="10" height="12" fill="#b45309"/><rect x="5" y="4" width="6" height="8" fill="#fbbf24"/>'),
  bt: px('<rect x="6" y="1" width="4" height="2" fill="#94a3b8"/><rect x="4" y="3" width="8" height="11" fill="#3b82f6"/>'),
  st: px('<rect x="4" y="2" width="8" height="12" fill="#c084fc"/><rect x="6" y="4" width="4" height="4" fill="#f5d0fe"/>'),
  gm: px('<rect x="4" y="2" width="8" height="2" fill="#67e8f9"/><rect x="2" y="4" width="12" height="4" fill="#22d3ee"/><rect x="4" y="8" width="8" height="4" fill="#06b6d4"/>'),
  dr: px('<rect x="3" y="4" width="10" height="6" fill="#10b981"/><rect x="5" y="5" width="2" height="2" fill="#fef08a"/><rect x="9" y="5" width="2" height="2" fill="#fef08a"/>'),
  vn: px('<rect x="2" y="4" width="12" height="8" fill="#334155"/><rect x="5" y="6" width="3" height="3" fill="#c084fc"/><rect x="9" y="7" width="3" height="3" fill="#22d3ee"/>'),
  gt: px('<rect x="2" y="4" width="12" height="3" fill="#ef4444"/><rect x="3" y="7" width="10" height="7" fill="#dc2626"/><rect x="7" y="4" width="2" height="10" fill="#fbbf24"/>'),
  wt: px('<rect x="4" y="3" width="8" height="10" fill="#fbbf24"/><rect x="5" y="5" width="6" height="6" fill="#0f172a"/><rect x="7" y="6" width="2" height="3" fill="#22d3ee"/>')
};

var SKILL_NODES = [
  { id: 0, n: "Lucky Strikes", c: 1, ic: "cr", d: "Pickaxe Crit Chance +5%, Crit Damage +15%" },
  { id: 1, n: "Bigger Blasts", c: 1, ic: "bm", d: "Bomb Damage +25%" },
  { id: 2, n: "Ore Efficiency", c: 1, ic: "or", d: "Double Craft Chance +5%" },
  { id: 3, n: "Swing Harder", c: 1, ic: "pk", d: "Pickaxe Damage +20%" },
  { id: 4, n: "Ingot Intuition", c: 1, ic: "br", d: "Pickaxe Bar Cost -10" },
  { id: 5, n: "All-Round Bomber", c: 2, ic: "bm", d: "Bomb Damage +40%, Recharge +10%, Bomb Crit +5%" },
  { id: 6, n: "Arsenal Adv.", c: 3, ic: "bt", d: "Bomb Capacity +10, Bomb Damage +10%, Free Bomb +1%" },
  { id: 7, n: "Easy Progressor", c: 3, ic: "fl", d: "Floor Clear Req -10%, PP Gain 1.20x, Ore Sell 1.20x" },
  { id: 8, n: "Wait My Crits Can Crit?", c: 2, ic: "cr", d: "Pickaxe Super Crit Chance +10%" },
  { id: 9, n: "PP Go Up", c: 2, ic: "pp", d: "Prestige Point Gain +25%, Exp Gain +25%" },
  { id: 10, n: "Gems & Chests", c: 2, ic: "gt", d: "Freebie Pack Gives +1 Gem, +1% na Relic Chest" },
  { id: 11, n: "Super Damage", c: 4, ic: "pk", d: "Pickaxe Damage +40%, Crit Dmg +20%, Radius +15%" },
  { id: 12, n: "Just Wait Faster", c: 4, ic: "wt", d: "Freebie Pack Timer -60s" },
  { id: 13, n: "Hefty Hammers", c: 3, ic: "pk", d: "Triple Craft Chance +5%, 10x Craft Chance +1%" },
  { id: 14, n: "Relic Rampage", c: 3, ic: "gt", d: "+0.1% Pickaxe Damage za każdy otwarty Relic Chest" },
  { id: 15, n: "Chronokeeper", c: 5, ic: "wt", d: "2x Offline Itemy i Relikty, Freebie Cap +1, Bomb Cap +10" },
  { id: 16, n: "Gem Bomb", c: 5, ic: "gm", d: "Odblokowuje Gem Bomb (obrażenia od gemów, 3% na drop gemów)" },
  { id: 17, n: "Mech. Evolution", c: 7, ic: "dr", d: "Drone Suit Upgrade Cap +3" },
  { id: 18, n: "Treasure Hunter", c: 7, ic: "gt", d: "Freebie Relic Chest Chance +1%" },
  { id: 19, n: "Demolition Exp.", c: 5, ic: "bm", d: "Bomb Crit Dmg/Crit, Super Crit +20%" },
  { id: 20, n: "Wait My Super Crits Can Crit?", c: 5, ic: "cr", d: "Pickaxe Ultra Crit Chance +20%" },
  { id: 21, n: "Auto-Bomber", c: 10, ic: "bt", d: "Automatycznie odpala wybraną bombę co 1.25s (działa offline)" },
  { id: 22, n: "Perfect Gold", c: 10, ic: "st", d: "Golden Floor Ore Multiplier +2x" },
  { id: 23, n: "Flamboyant Bombs", c: 12, ic: "bm", d: "Bomb Damage +150%" },
  { id: 24, n: "More Ore More Problems", c: 12, ic: "or", d: "Ores Per Screen +2, Bar Craft Costs -10%" },
  { id: 25, n: "Free? Great Price!", c: 12, ic: "gt", d: "Freebie Timer -60s" },
  { id: 26, n: "Wait My Ultra Crits Can Crit?", c: 12, ic: "cr", d: "Pickaxe Damage +200%" },
  { id: 27, n: "Do Upgrades Ever End?", c: 15, ic: "pk", d: "Podnosi limity ulepszeń" },
  { id: 28, n: "Optical Phenom.", c: 18, ic: "vn", d: "All Pets level up chance +15%" },
  { id: 29, n: "Tried Luckier?", c: 15, ic: "cr", d: "Dodatkowy rzut na rzadkie dropy" },
  { id: 30, n: "Stonks", c: 22, ic: "gm", d: "Szansa na Stonks z Freebie Packa [OB 17+]" },
  { id: 31, n: "Gasoline Guzzler", c: 10, ic: "dr", d: "Moc i oszczędność paliwa dronów" },
  { id: 32, n: "I Have Wares", c: 25, ic: "gt", d: "Bonusy itemów ze sklepu" }
];

var SKILL_ORDER = [16, 15, 7, 20, 19, 22, 21, 24, 30, 23, 25, 17, 18, 6, 11, 26, 27, 28, 29, 31, 32];

// Układ 1:1 z gry (v2.2.66): [x, y ze screenów, rodzic, wymagany poziom obelisku]; numer = indeks w skill_tree_nodes_array
var SK_LAYOUT = [
  [595,445],[310,920,0],[878,920,0],[310,1392,1],[878,1392,2],[193,1868,3],[430,1868,3],[762,1868,4],[1000,1868,4],
  [193,2343,5],[1000,2343,8],[190,2816,9],[1000,2816,10],[430,3288,9],[762,3288,10],[430,3763,13],[762,3763,14],
  [190,4000,13],[1000,4000,14],[430,4237,15],[762,4237,16],[430,4712,19],[762,4712,20],[310,5185,21],[878,5185,22],
  [193,5660,23],[1000,5660,24],[430,6135,25],[762,6135,26],[430,6610,27],[762,6610,28],[147,6940,29],[1043,6940,30],
  [405,7035,35,20],[783,7035,36,20],[258,7400,31,19],[930,7400,32,19],[485,7565,33,23],[705,7565,34,23],
  [485,7825,37,30],[705,7825,38,30],[313,8040,37,26],[878,8040,38,26],[120,8210,31,37],[1070,8210,32,37],
  [310,8330,41,30],[878,8385,49,26],[120,8480,43,37],[1070,8480,44,37],[598,8505,41,26],[120,8740,47,50],
  [1070,8740,48,50],[275,8878,49,43],[595,8878,52,44],[912,8878,53,45],[120,9170,52,55],[595,9170,53,60],
  [912,9170,54,60],[275,9455,52,60],[595,9455,58,60],[912,9455,59,60],[275,9835,62,64],[595,9835,59,62],
  [912,9835,62,64],[595,10122,62,64],[275,10307,61,70],[912,10307,63,70],[275,10595,68,72],[595,10595,64,71],
  [595,10877,68,72]
];

SKILL_NODES = SK_LAYOUT.map(function(a, i) {
  var n = SKILL_NODES.filter(function(o) { return o.id === i; })[0] || {
    id: i, n: "???", c: 0, ic: "", d: "Nazwa i koszt są w grze ukryte do wymaganego poziomu obelisku."
  };
  n.x = +(a[0] / 11.89).toFixed(1);
  n.y = Math.round((a[1] + (i >= 52 ? 170 : i >= 41 ? 45 : 0) - 445) * 0.24) + 40;
  n.p = a.length > 2 ? [a[2]] : [];
  n.lv = a[3] || 0;
  return n;
});

// Aktywne kody (kolejność: od najnowszego do najstarszego, stan na grudzień 2026)
var DEFAULT_CODES = [
  { c: "CHECKBUNS", r: "Darmowe nagrody (najnowszy)", isNew: true },
  { c: "MOREFOUNDERSMOREPROBLEMS", r: "Darmowe nagrody", isNew: true },
  { c: "GOTHITBYACAR", r: "10× Gifts", isNew: true },
  { c: "THANKSAPPLE", r: "15× Gifts", isNew: true },
  { c: "FOUNDERTIERTEN", r: "100× Gifts (wym. Founder Tier 10+)" },
  { c: "MIDDLEURINALOUTOFORDERFORREALTHISTIME", r: "10× Gifts" },
  { c: "POHX", r: "5× Gifts" },
  { c: "FIVEPERCENTTOONEMILLION", r: "50× Gifts" },
  { c: "ALIEN", r: "5× Gifts, 20× Relic Chests" },
  { c: "TWOPOINTTWO", r: "22× Gifts" },
  { c: "ANOTHERWORLDMAKEITSTOP", r: "40× Gifts (wym. World 4)" },
  { c: "WTHREEPTWO", r: "30× Gifts (wym. World 3)" },
  { c: "WORLDTWOBABY", r: "20× Gifts (wym. World 2)" },
  { c: "FUELMEUP", r: "50× Fuel (wym. OB 18+)" },
  { c: "CODE", r: "Karta Misc \"Code\" (wym. OB 15+)" },
  { c: "MAGOODOG", r: "50× Relic Chests" },
  { c: "BIGDUMB", r: "100× Gems, 10× Blue Cows" },
  { c: "TELLACONCODE", r: "10× Gifts, 10× Blue Cows" },
  { c: "FOUNDERTHIRTYK", r: "30× Gifts" },
  { c: "ONEMILLIONANDROIDS", r: "20× Gifts" },
  { c: "ITSABOUTTIME", r: "1× Divine Chest" },
  { c: "TIMEWARP", r: "5× Time-Turners" },
  { c: "VERF", r: "10× Gifts" },
  { c: "TELLACON", r: "50× Relic Chests" },
  { c: "FRAY", r: "1× Mythic Chest" },
  { c: "MAIKERU", r: "100× Gems, 10× Gifts" },
  { c: "ASCENSION", r: "21× Gifts" },
  { c: "RIPCHUCKNORRIS", r: "20× Gifts" },
  { c: "FROMOBELISKWITHLOVE", r: "14–15× Gifts" },
  { c: "EASTEREVENTTOMORROW", r: "10× Gifts" },
  { c: "THREEYEARS", r: "30× Gifts" },
  { c: "TWENTYKFOUNDERSWOAH", r: "1000× Gems, 25× Gifts, 120× Relic, 1× Mythic" },
  { c: "DISCORDTWOFIVEK", r: "25× Gifts" },
  { c: "HELLOTHETOWERPLAYERS", r: "10× Gifts, 250× Gems" },
  { c: "JUSTPUTTHEGIFTSINTHEBAG", r: "20× Gifts" },
  { c: "OSRS", r: "25× Relic Chests, 10× Gifts" },
  { c: "TWENTYGIFTSPLS", r: "20× Gifts" },
  { c: "PETQUESTS", r: "25× Relic Chests, 5× Gifts, 2× SP" },
  { c: "KOSHROUNDTWO", r: "250× Gems, 2× SP" },
  { c: "KOSH", r: "50× Relic Chests, 10× Blue Cows" },
  { c: "NEWOFFLINE", r: "25× Relic Chests, 5× Gifts" },
  { c: "ANYCODESQUESTIONMARK", r: "250× Gems, 50× Charge Magnets" },
  { c: "ONEPOINTSEVEN", r: "3× SP, 25× Relic Chests, 5× Gifts" },
  { c: "OMGPETS", r: "50× Charge Magnets, 10× Blue Cows" },
  { c: "SOMANYFOUNDERS", r: "1× Mythic Chest, 10× Blue Cows" },
  { c: "WOOPWOOPCLOUDSAVE", r: "25× Relic Chests" },
  { c: "OBELISKREDDIT", r: "5× Gifts" },
  { c: "CHECKBOXSAVEGIFTS", r: "10× Gifts (wym. logowanie)" },
  { c: "FOUNDERCODE", r: "50× Gifts (wym. Founder)" }
];

// 12 gwiazd zodiaku w Stargazing (OB 23+)
var STAR_DEFS = [
  { id: "aries",       sym: "♈", n: "Aries",       max: 20, perk: "Vein Spawn +3% / Golden Vein +1% (1. gwiazda)" },
  { id: "taurus",      sym: "♉", n: "Taurus",      max: 20, perk: "Pickaxe Dmg +12% / Auto-Catch +2% (2. gwiazda)" },
  { id: "gemini",      sym: "♊", n: "Gemini",      max: 20, perk: "Golden Floor 1.02× / Star Spawn +2% (3. gwiazda)" },
  { id: "cancer",      sym: "♋", n: "Cancer",      max: 20, perk: "Double Contract Pt +1% / Contract Cost -1%" },
  { id: "leo",         sym: "♌", n: "Leo",         max: 3,  perk: "Workshop Cap +1 / Triple Super Star +4%" },
  { id: "virgo",       sym: "♍", n: "Virgo",       max: 20, perk: "Losowa kolejność odblokowania (4–11)" },
  { id: "libra",       sym: "♎", n: "Libra",       max: 20, perk: "Losowa kolejność odblokowania (4–11)" },
  { id: "scorpio",     sym: "♏", n: "Scorpio",     max: 20, perk: "Losowa kolejność odblokowania (4–11)" },
  { id: "sagittarius", sym: "♐", n: "Sagittarius", max: 20, perk: "Losowa kolejność odblokowania (4–11)" },
  { id: "capricorn",   sym: "♑", n: "Capricorn",   max: 20, perk: "Losowa kolejność odblokowania (4–11)" },
  { id: "aquarius",    sym: "♒", n: "Aquarius",    max: 20, perk: "Losowa kolejność odblokowania (4–11)" },
  { id: "pisces",      sym: "♓", n: "Pisces",      max: 20, perk: "Zawsze 12. gwiazda (wym. 600+ Super Stars)" }
];