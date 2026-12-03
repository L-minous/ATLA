/**
 * Avatar RPG Hub — Third-Party SillyTavern Extension
 * Isolation: extension_settings["avatar_rpg_hub"], /avatar-hub, prefix "avt-"
 */
import * as stExt from "../../../extensions.js";
import * as stScript from "../../../../script.js";

const EXT_KEY = "avatar_rpg_hub";
const LOG = "[AvatarHub]";
const PKEYS = { CORE: "avt_hub_core", CAST: "avt_hub_cast", STORY: "avt_hub_story" };
const MODES = { atla: "Avatar: The Last Airbender", korra: "The Legend of Korra" };
const STATS = [
  ["chi", "Chi"], ["strength", "Strength"], ["agility", "Agility"], ["endurance", "Endurance"],
  ["willpower", "Willpower"], ["spiritual", "Spiritual Awareness"], ["bending", "Bending Skill"], ["tech", "Technology Aptitude"],
];
const RACES = ["Human", "Air Nomad", "Water Tribe", "Earth Kingdom", "Fire Nation", "Nonbender", "Spirit", "Avatar", "Hybrid/Other"];
const BASE_ELS = ["Air", "Water", "Earth", "Fire"];
const CAST_ELS = ["Air", "Water", "Earth", "Fire", "Energy", "Nonbender"];
const AB_TYPES = ["Attack", "Passive", "Special", "Buff", "Debuff"];
const AB_STAGES = ["Basic", "Advanced", "Master"];
const REL_STATUSES = [
  "Stranger", "Friend", "Close Friend", "Ally", "Admiration", "Crush", "Lover",
  "Rival", "Jealousy", "Hatred", "Enemy", "Nemesis", "Mentor", "Student", "Family", "Custom",
];
const CODEX_CATS = ["Spirits", "Creatures & Animals", "Techniques & Scrolls", "Items, Artifacts & Tech"];
const CODEX_STATS = ["Unknown", "Encountered", "Allied", "Defeated", "Held"];
const MODE_RANKS = {
  atla: ["Avatar", "Fire Lord", "General", "Earth King", "Dai Li Agent", "Kyoshi Warrior", "Waterbending Master", "Monk", "Rebel"],
  korra: ["Avatar", "Chief of Police", "Councilman", "Pro-bender", "Equalist", "Triad member", "Airbender Initiate", "Tribal Chief"],
};
const DEFAULT_RULES = {
  atla: "Era: Hundred Year War (ATLA). Travel uses sailing ships, bison, and early Fire Nation steam warships/airships. Fire Nation wages war across Earth Kingdom and Water Tribes; Air Nomads are nearly extinct.",
  korra: "Era: 1920s Modern Era (Korra). Republic City features Satomobiles, radio, mecha tanks, pro-bending arenas, Equalist chi-blockers, and Spirit Portals/Spirit Wilds.",
};
const AVATAR_ORDER = { atla: "Air → Water → Earth → Fire", korra: "Water → Earth → Fire → Air" };
const EL_COLOR = {
  energy: "#c084fc", air: "#eab308", fire: "#ef4444", water: "#38bdf8", earth: "#22c55e",
  fire_air: "#fb923c", air_water: "#2dd4bf", water_earth: "#34d399", earth_fire: "#f59e0b",
};
const PRONOUN_START_RE = /^(he|she|they|him|her|them|his|hers|their|theirs|it|its|i|we|you|someone|everyone|nobody)\b/i;
const PREP_BEFORE_RE = /\b(?:to|at|with|from|by|for|of|on|in|into|onto|upon|toward|towards|near|beside|behind|before|after|against|around|about|past|over|under|between|among|without|through|across|like|as)\s+(?:the\s+|a\s+|an\s+)?$/i;

// 25-node Element Graph (SVG viewBox 666x666, center 333,335)
function defaultElements() {
  const N = (id, name, branch, group, x, y, prerequisites, description, isMain = false, abilities = []) =>
    ({ id, name, branch, group, x, y, prerequisites, description, isMain, progress: 0, mastered: false, notes: "", abilities });
  const ab = (name, type, elementBranch, stage, howItWorks, visual, power) =>
    ({ id: uid("ab"), name, type, elementBranch, stage, howItWorks, visual, power });

  return [
    N("energy", "Energy", "Core", "energy", 333, 335, ["air", "water", "earth", "fire"],
      "Energybending: bending life energy within oneself and others to grant, restore, or sever bending."),
    // Air (upward)
    N("air", "Air", "Air", "air", 333, 250, [],
      "Element of freedom. Circular evasion, gusts, and riding wind currents with minimal force.", true, [
        ab("Air Scooter", "Special", "Air", "Basic", "Compresses a spinning sphere of wind to ride rapidly; ends on hard collision.", "Swirling translucent cream-white orb kicking up dust.", 4),
        ab("Gale Palm", "Attack", "Air", "Basic", "Projects a focused non-lethal blast from open palms to push foes or deflect projectiles.", "Concentric shimmering wind rings with a sharp whoosh.", 5),
        ab("Breath of the Wind", "Passive", "Air", "Basic", "Regulates body warmth and breathing in freezing or high-altitude air.", "Calm faint mist exhaled steadily in icy winds.", 3),
      ]),
    N("enhanced_movement", "Enhanced Movement", "Air", "air", 333, 175, ["air"], "Weightless sprinting, high leaps, wall-running, and gliding on micro-currents."),
    N("levitation", "Levitation", "Air", "air", 333, 102, ["enhanced_movement"], "Sustained hovering and silent aerial poise through subtle atmospheric balance."),
    N("freedom", "Freedom", "Air", "air", 333, 40, ["levitation"], "Untethered flight achieved by letting go of every earthly attachment."),
    // Fire (left)
    N("fire", "Fire", "Fire", "fire", 255, 335, [],
      "Element of power. Breath-fueled flame strikes and kinetic heat bursts.", true, [
        ab("Fire Jab", "Attack", "Fire", "Basic", "Snaps a short-range lance of flame from a disciplined punch; drains stamina if overused.", "Bright orange-gold jet trailing sparks.", 5),
        ab("Breath of Fire", "Buff", "Fire", "Basic", "Generates internal heat through steady breathing to resist extreme cold.", "Faint golden embers shimmering briefly around chest and mouth.", 4),
        ab("Flame Sweep", "Attack", "Fire", "Basic", "Spinning kick unleashing a wide crescent of fire to push back close enemies.", "Roaring crimson-amber arc of flame.", 6),
      ]),
    N("flame", "Flame", "Fire", "fire", 185, 335, ["fire"], "Sustained fire streams, whips, shields, and jet propulsion with breath precision."),
    N("lightning", "Lightning", "Fire", "fire", 115, 330, ["flame"], "Separating positive and negative chi to release or redirect lethal arcs of lightning."),
    N("drive", "Drive", "Fire", "fire", 50, 330, ["lightning"], "The Sun Warrior truth of fire: relentless living energy and willpower without rage."),
    // Water (right)
    N("water", "Water", "Water", "water", 410, 335, [],
      "Element of change. Fluid redirection, turning an opponent's force back like ocean tides.", true, [
        ab("Water Whip", "Attack", "Water", "Basic", "Draws water from a pouch or source into a flexible lash to strike or disarm.", "Gleaming cerulean ribbon snapping with fine mist.", 5),
        ab("Tidal Guard", "Buff", "Water", "Basic", "Spins a water ring around the user to absorb and redirect incoming momentum.", "Translucent orbiting hoop of sea-blue water.", 4),
        ab("Stream Pull", "Special", "Water", "Basic", "Condenses nearby moisture or puddles into usable volume; weak in dry deserts.", "Beads of dew coalescing into a hovering sphere.", 3),
      ]),
    N("ice", "Ice", "Water", "water", 490, 335, ["water"], "Rapid phase-shifting between liquid, frost, and solid glacial spikes or barriers."),
    N("healing", "Healing", "Water", "water", 550, 332, ["ice"], "Guiding chi pathways with glowing water to mend wounds and calm spiritual shock."),
    N("change", "Change", "Water", "water", 625, 330, ["healing"], "Complete adaptability across forms and situations, flowing around any obstacle."),
    // Earth (downward)
    N("earth", "Earth", "Earth", "earth", 333, 410, [],
      "Element of substance. Unyielding stance, neutral jing, and commanding solid stone.", true, [
        ab("Stone Pillar", "Attack", "Earth", "Basic", "Stomps to raise rock and punch it forward; requires natural earth or stone.", "Cracked slate erupting with dust plumes and a heavy thud.", 6),
        ab("Earthen Wall", "Buff", "Earth", "Basic", "Raises a sturdy stone barricade instantly for cover.", "Jagged monolith rising swiftly from fractured soil.", 5),
        ab("Seismic Sense", "Passive", "Earth", "Basic", "Reads ground vibrations through bare feet to detect movement and cavities.", "Silent pale-green ripple lines across the earth.", 5),
      ]),
    N("sand", "Sand", "Earth", "earth", 333, 490, ["earth"], "Swirling loose sand like wind to power sail-skiffs, blind foes, or compact stone."),
    N("metal", "Metal", "Earth", "earth", 333, 545, ["sand"], "Sensing and bending refined earth impurities within iron, steel, and cables."),
    N("connection", "Connection", "Earth", "earth", 333, 610, ["metal"], "Deep resonance with the earth's crust, distant tremors, ore veins, and roots."),
    // Hybrids
    N("heat", "Heat", "Fire/Air", "fire_air", 222, 215, ["fire", "air"], "Superheating air currents for mirages, thermal updrafts, and scorching pressure."),
    N("combustion", "Combustion", "Fire/Air", "fire_air", 170, 168, ["heat"], "Pinpoint superheated beam focused from the third-eye chakra that detonates on impact."),
    N("vortex", "Vortex", "Air/Water", "air_water", 452, 215, ["air", "water"], "Coiling wind and water into waterspouts, whirlpools, and slicing mist cyclones."),
    N("cloud", "Cloud", "Air/Water", "air_water", 500, 165, ["vortex"], "Shaping fog banks, storm clouds, and atmospheric condensation for cover."),
    N("plant", "Plant", "Water/Earth", "water_earth", 445, 435, ["water", "earth"], "Bending water inside vines, roots, and mud to animate living flora."),
    N("blood", "Blood", "Water/Earth", "water_earth", 495, 490, ["plant"], "Forbidden pinnacle of internal waterbending: seizing fluids within living bodies."),
    N("crystal", "Crystal", "Earth/Fire", "earth_fire", 225, 435, ["earth", "fire"], "Commanding dense crystalline minerals like jennamite and quartz under heat."),
    N("lava", "Lava", "Earth/Fire", "earth_fire", 175, 490, ["crystal"], "Melting solid stone into incandescent magma streams, shuriken, and obsidian walls."),
  ];
}

function defaultMap(mode) {
  const L = (id, name, x, y, description, unverified = false) => ({ id, name, x, y, description, unverified });
  const R = (id, name, x, y, color, description, locations, unverified = false) => ({ id, name, x, y, color, description, locations, unverified });
  if (mode === "korra") {
    return {
      regions: [
        R("rc", "Republic City", 38, 42, "#38bdf8", "1920s metropolis of Satomobiles, pro-bending, and Spirit Wilds.", [
          L("rc_air", "Air Temple Island", 22, 66, "Home of Tenzin's family and Air Nation training in Yue Bay."),
          L("rc_arena", "Pro-bending Arena", 46, 52, "Golden-domed stadium hosting three-element competitive matches."),
          L("rc_hq", "City Hall & Police HQ", 56, 34, "Municipal seat and Metalbending Police Force headquarters."),
          L("rc_future", "Future Industries", 74, 42, "Asami Sato's engineering campus, factories, and airfields."),
          L("rc_wilds", "Spirit Wilds", 64, 62, "Downtown blocks overgrown by glowing spirit vines."),
          L("rc_flats", "Dragon Flats Borough", 36, 26, "Dense district with triad turf and underground Equalist activity."),
        ]),
        R("k_swt", "Southern Water Tribe", 48, 84, "#60a5fa", "Rebuilt southern polar port anchored by the Southern Spirit Portal.", [
          L("k_swt_port", "Southern Capital Harbor", 44, 55, "Bustling ice-walled seaport of timber halls and healing huts."),
          L("k_swt_portal", "Southern Spirit Portal", 62, 38, "Pillar of golden-cyan spirit energy linking both worlds."),
          L("k_swt_prison", "White Lotus Tundra Prison", 24, 35, "Remote glacial fortress holding extreme threats."),
        ]),
        R("k_nwt", "Northern Water Tribe", 50, 14, "#2dd4bf", "Ice metropolis of Agna Qel'a guarding the Northern Spirit Portal.", [
          L("k_nwt_city", "Agna Qel'a", 48, 54, "Canal-laced frozen citadel and royal palace."),
          L("k_nwt_oasis", "Spirit Oasis", 30, 34, "Warm sacred garden behind the palace."),
          L("k_nwt_portal", "Northern Spirit Portal", 72, 36, "Aurora-ringed gateway to the Spirit World."),
        ]),
        R("k_ek", "Earth Kingdom", 68, 50, "#22c55e", "Vast continent of Ba Sing Se, Zaofu's metal domes, and deserts.", [
          L("k_ek_bss", "Ba Sing Se", 72, 36, "Walled mega-city split into Upper, Middle, and Lower Rings."),
          L("k_ek_zaofu", "Zaofu", 34, 54, "Progressive Metal Clan city of folding platinum domes."),
          L("k_ek_oasis", "Misty Palms Oasis", 24, 74, "Shaded desert trading outpost beside a melting iceberg."),
          L("k_ek_yi", "State of Yi", 54, 72, "Province supplied by airship trade routes."),
        ]),
        R("k_fn", "Fire Nation", 18, 54, "#ef4444", "Volcanic archipelago at peace under Fire Lord Izumi.", [
          L("k_fn_cap", "Fire Nation Capital", 46, 48, "Caldera metropolis balancing traditional architecture and modern docks."),
          L("k_fn_sage", "Bhanti Fire Sage Island", 72, 66, "Spiritual island sanctuary tending healing waters."),
          L("k_fn_ember", "Ember Island", 24, 34, "Quiet volcanic resort shore with black sand beaches."),
        ]),
        R("k_eat", "Eastern Air Temple", 84, 66, "#eab308", "Three-spired mountain monastery housing Air Nation training.", [
          L("k_eat_spires", "Three Mountain Spires", 45, 42, "Ancient stone pagodas linked by suspension bridges."),
          L("k_eat_north", "Northern Air Temple", 72, 26, "Cliffside monastery rebuilt as an airbender training center."),
        ]),
        R("k_sw", "Spirit World", 84, 24, "#c084fc", "Emotional spirit realm linked through the open Spirit Portals.", [
          L("k_sw_tree", "Tree of Time", 50, 46, "Colossal luminous tree standing between the portals."),
          L("k_sw_xai", "Xai Bau's Grove", 26, 32, "Mossy clearing where spirits and meditators gather."),
          L("k_sw_fog", "Fog of Lost Souls", 76, 34, "Dread valley mist trapping minds in dark memories."),
          L("k_sw_iroh", "Iroh's Tea Shop", 46, 74, "Peaceful hillside where Uncle Iroh hosts tea."),
        ]),
      ],
    };
  }
  return {
    regions: [
      R("a_swt", "Southern Water Tribe", 46, 86, "#38bdf8", "Resilient village of igloos and tents at the South Pole.", [
        L("a_swt_vil", "Wolf Cove Village", 46, 54, "Snow-walled settlement of Sokka and Katara's tribe."),
        L("a_swt_ship", "Fire Navy Shipwreck", 70, 36, "Rusted iron cruiser wedged in the pack ice."),
        L("a_swt_ice", "Iceberg Field", 24, 42, "Glacial waters where Aang and Appa slept for a century."),
      ]),
      R("a_nwt", "Northern Water Tribe", 48, 13, "#2dd4bf", "Undefeated fortress city carved from living polar ice.", [
        L("a_nwt_city", "Agna Qel'a", 48, 58, "Tiered ice metropolis navigated by gondola canals."),
        L("a_nwt_pal", "Royal Ice Palace", 48, 30, "Seat of Chief Arnook and Master Pakku's training court."),
        L("a_nwt_oas", "Spirit Oasis", 74, 28, "Lush warm garden sacred to Tui and La."),
      ]),
      R("a_ek", "Earth Kingdom", 68, 44, "#22c55e", "Vast continent of walled capitals, mountain kingdoms, and war fronts.", [
        L("a_ek_bss_u", "Ba Sing Se (Upper Ring)", 74, 24, "Royal palace grounds and estates watched by the Dai Li."),
        L("a_ek_bss_l", "Ba Sing Se (Lower Ring)", 78, 44, "Crowded markets, refugee alleys, and tea shops."),
        L("a_ek_laogai", "Lake Laogai", 60, 34, "Quiet lake hiding the Dai Li's subterranean base."),
        L("a_ek_omashu", "Omashu", 34, 52, "Mountain city famous for earthbending mail chutes."),
        L("a_ek_kyoshi", "Kyoshi Island", 42, 78, "Misty coastal isle defended by the Kyoshi Warriors."),
        L("a_ek_gaoling", "Gaoling", 24, 66, "Southern town hosting the underground Earth Rumble arena."),
        L("a_ek_pass", "Serpent's Pass", 54, 54, "Treacherous narrow causeway toward Ba Sing Se."),
      ]),
      R("a_fn", "Fire Nation", 18, 50, "#ef4444", "Volcanic industrial empire under Fire Lord Ozai.", [
        L("a_fn_cap", "Fire Nation Capital", 44, 48, "Harbor and caldera city behind the Great Gates of Azulon."),
        L("a_fn_pal", "Royal Palace", 54, 30, "Crimson throne complex atop the dormant crater."),
        L("a_fn_ember", "Ember Island", 26, 32, "Resort shore with royal villas and the Ember Island Players."),
        L("a_fn_rock", "The Boiling Rock", 72, 40, "Maximum-security prison suspended over a scalding lake."),
        L("a_fn_sun", "Sun Warrior City", 76, 70, "Ancient ruins guarding the Eternal Flame and dragons."),
        L("a_fn_cresc", "Crescent Island", 26, 66, "Crescent isle housing Avatar Roku's solstice temple."),
      ]),
      R("a_air", "Air Temples", 34, 28, "#eab308", "Four high-altitude monasteries across the four corners of the world.", [
        L("a_at_s", "Southern Air Temple", 36, 74, "Cloud-wrapped sanctuary housing the Avatar Statue Hall."),
        L("a_at_n", "Northern Air Temple", 54, 20, "Cliffside temple retrofitted with steam gliders by the Mechanist."),
        L("a_at_e", "Eastern Air Temple", 80, 54, "Three-peaked sanctuary of bison meadows and Guru Pathik."),
        L("a_at_w", "Western Air Temple", 20, 36, "Upside-down pagodas hanging beneath a canyon rim."),
      ]),
      R("a_des", "Si Wong Desert", 56, 62, "#f59e0b", "Merciless sand sea crossed by Sandbender sail-skiffs.", [
        L("a_des_oas", "Misty Palms Oasis", 26, 40, "Desert outpost cooled by an ancient iceberg."),
        L("a_des_lib", "Wan Shi Tong's Library", 66, 56, "Sunken spirit archive beneath the dunes."),
        L("a_des_rock", "Si Wong Rock", 46, 68, "Towering central sandstone spire."),
      ]),
      R("a_swamp", "Foggy Swamp", 42, 68, "#10b981", "Interconnected wetland rooted to one giant banyan-grove tree.", [
        L("a_sw_tree", "Banyan-Grove Tree", 50, 46, "Living heart connecting every plant and spirit in the swamp."),
        L("a_sw_wat", "Misty Waterways", 28, 66, "Cypress channels haunted by illusions."),
      ]),
      R("a_sp", "Spirit World", 84, 22, "#c084fc", "Ancient unseen plane of spirits and memory.", [
        L("a_sp_koh", "Koh's Cavern", 52, 46, "Hollow beneath a giant tree where Koh steals faces."),
        L("a_sp_hei", "Hei Bai's Forest Gate", 26, 60, "Threshold between burned bamboo groves and the spirit realm."),
        L("a_sp_mir", "Spirit Oasis Reflection", 74, 30, "Calm mirror tied to the Ocean and Moon Spirits."),
      ]),
    ],
  };
}

function defaultProgression(mode) {
  const paths = [
    { id: "bender", name: "Bender", stages: ["Novice", "Apprentice", "Adept", "Master", "Grandmaster"] },
    { id: "avatar", name: "Avatar", stages: ["Unaware", "Awakened", "Avatar State", "Past-Life Connection", "Fully Realized Avatar"] },
    { id: "nonbender", name: "Nonbender Fighter", stages: ["Civilian", "Trained", "Veteran", "Elite"] },
  ];
  if (mode === "korra") {
    paths.push(
      { id: "spirit_touched", name: "Spirit-Touched", stages: ["Unaware", "Sensitive", "Spirit Walker", "Spirit Ally"] },
      { id: "technologist", name: "Technologist/Engineer", stages: ["Tinkerer", "Inventor", "Engineer", "Master Inventor"] }
    );
  }
  return { activePathId: "bender", stageIndex: 0, stageProgress: 0, paths };
}

function defaultCodex(mode) {
  const C = (id, category, name, type, description, weaknesses) =>
    ({ id, category, name, type, description, weaknesses, status: "Unknown", abilities: [] });
  return mode === "korra"
    ? [
        C("cx_k1", "Creatures & Animals", "Naga (Polar Bear Dog)", "Mount / Companion", "Huge polar bear dog built for snow runs and tracking.", "Narrow alleys, loud machinery."),
        C("cx_k2", "Spirits", "Spirit Wilds Vine Cluster", "Spirit Flora", "Luminous vines reacting to spiritual energy and intent.", "Spirit-calming waterbending or harmony."),
        C("cx_k3", "Items, Artifacts & Tech", "Equalist Shock Glove", "Electro-Weapon", "Compact copper-lined gauntlet delivering high-voltage stun strikes.", "Insulated rubber, water shorts, range."),
        C("cx_k4", "Techniques & Scrolls", "Pro-bending Form Guide", "Combat Manual", "Compact boxing footwork and one-second element bursts.", "Lacks heavy power outside ring rules."),
      ]
    : [
        C("cx_a1", "Creatures & Animals", "Appa (Sky Bison)", "Flying Bison", "Six-legged original airbender mount carrying an entire party.", "Fire nets, exhaustion, subterranean traps."),
        C("cx_a2", "Spirits", "Hei Bai", "Forest Guardian", "Gentle panda spirit that turns monstrous when its forest is burned.", "New life/acorns restoring hope."),
        C("cx_a3", "Items, Artifacts & Tech", "Air Nomad Glider Staff", "Bending Focus", "Lightweight staff unfolding into winged airfoils for flight.", "Fire damage to wings; tight interiors."),
        C("cx_a4", "Techniques & Scrolls", "Waterbending Scroll", "Ancient Scroll", "Illustrated parchment teaching water whips and fluid redirection.", "Requires water source and patience."),
      ];
}

function emptyProfile(mode) {
  const map = defaultMap(mode);
  const r0 = map.regions[0], l0 = r0?.locations?.[0];
  return {
    stats: { chi: 10, strength: 8, agility: 10, endurance: 9, willpower: 10, spiritual: 8, bending: 10, tech: mode === "korra" ? 9 : 4 },
    worldRules: DEFAULT_RULES[mode],
    map,
    currentLocation: r0 && l0 ? { regionId: r0.id, locationId: l0.id, regionName: r0.name, locationName: l0.name } : null,
    cast: [],
    folders: ["Allies", "Rivals", "Mentors"],
    progression: defaultProgression(mode),
    isAvatar: false,
    primaryElement: null,
    elements: defaultElements(),
    pendingElementSuggestions: [],
    storyLog: [],
    storySummary: "",
    codex: defaultCodex(mode),
  };
}

function defaultSettings() {
  return {
    version: 2,
    activeMode: "atla",
    scanMode: "every",
    scanIntervalN: 3,
    sceneFooterEnabled: true,
    aiReadsCastEnabled: true,
    chatFormatterEnabled: true,
    strictElementContext: true,
    ignorePrerequisites: false,
    fabPos: { right: 14, bottom: 96 },
    profiles: { atla: emptyProfile("atla"), korra: emptyProfile("korra") },
  };
}

// ============================================================================
// RUNTIME STATE & SILLYTAVERN ADAPTERS
// ============================================================================
let settings = null;
let overlayOpen = false;
let activeTab = "system";
let prevBodyOverflow = "", prevHtmlOverflow = "";
let msgCounter = 0;
let loreScanAbort = false, isScanning = false;
let worldRegionId = null, worldLocId = null;
let castSearch = "", castFolder = "All", castEditId = null;
let elView = "graph", elSelId = null, graphXform = { scale: 1, x: 0, y: 0 };
let codexSearch = "", codexCat = "All";
let overlayEl = null, fabEl = null, toastBox = null;

const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = (p = "id") => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const debounce = (fn, ms = 150) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

function getCtx() {
  try {
    if (typeof stExt.getContext === "function") return stExt.getContext();
    if (window.SillyTavern?.getContext) return window.SillyTavern.getContext();
  } catch (e) { console.warn(LOG, "getContext error:", e); }
  return {};
}
function getExtRoot() {
  try { return stExt.extension_settings || getCtx().extensionSettings || (window.__avtExt = window.__avtExt || {}); }
  catch (_) { return (window.__avtExt = window.__avtExt || {}); }
}
function saveDebounced() {
  try {
    const fn = stScript.saveSettingsDebounced || getCtx().saveSettingsDebounced;
    if (typeof fn === "function") return fn();
  } catch (e) { console.warn(LOG, "saveSettingsDebounced error:", e); }
  try { localStorage.setItem(EXT_KEY + "_bak", JSON.stringify(settings)); } catch (_) {}
}
function getHeaders() {
  try {
    const fn = stScript.getRequestHeaders || getCtx().getRequestHeaders;
    if (typeof fn === "function") return fn();
  } catch (_) {}
  return { "Content-Type": "application/json" };
}
function setPrompt(key, val, depth = 2) {
  try {
    const fn = stScript.setExtensionPrompt || getCtx().setExtensionPrompt;
    if (typeof fn !== "function") return;
    fn(key, val, stExt.extension_prompt_types?.IN_CHAT ?? 1, depth, false, stExt.extension_prompt_roles?.SYSTEM ?? 0);
  } catch (e) { console.warn(LOG, "setExtensionPrompt error:", e); }
}
async function callQuietAI(promptText) {
  const ctx = getCtx();
  const qFn = stScript.generateQuietPrompt || ctx.generateQuietPrompt;
  const rFn = stScript.generateRaw || ctx.generateRaw;
  if (typeof qFn === "function") {
    try { const r = await qFn({ quietPrompt: promptText, skipWIAN: true }); if (typeof r === "string" && r.trim()) return r; } catch (_) {}
    try { const r = await qFn(promptText, false, true); if (typeof r === "string" && r.trim()) return r; } catch (_) {}
  }
  if (typeof rFn === "function") {
    try { const r = await rFn({ prompt: promptText }); if (typeof r === "string" && r.trim()) return r; } catch (_) {}
    try { const r = await rFn(promptText); if (typeof r === "string" && r.trim()) return r; } catch (_) {}
  }
  throw new Error("No quiet AI API available.");
}
async function dispatchTravel(text) {
  const ctx = getCtx();
  try {
    if (typeof ctx.sendMessageAsUser === "function") {
      await ctx.sendMessageAsUser(text);
      const gen = ctx.Generate || stScript.Generate;
      if (typeof gen === "function") { await gen("normal"); return; }
    }
  } catch (e) { console.warn(LOG, "sendMessageAsUser fallback:", e); }
  try {
    const ta = document.querySelector("#send_textarea");
    const sb = document.querySelector("#send_but");
    if (ta && sb) { ta.value = text; ta.dispatchEvent(new Event("input", { bubbles: true })); sb.click(); return; }
  } catch (_) {}
  showToast("Could not auto-send travel message.", "error");
}
function saveChatSafe() {
  try { (getCtx().saveChat || stScript.saveChat)?.(); } catch (_) {}
}
const getUser = () => getCtx().name1 || "User";
const subUser = (s) => String(s || "").replace(/\{\{user\}\}/gi, getUser());

function extractJson(txt) {
  if (!txt) return null;
  const m = txt.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const s = (m ? m[1] : txt).trim();
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a === -1 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch (_) { return null; }
}

function migrateProfile(raw, mode) {
  const base = emptyProfile(mode);
  if (!raw || typeof raw !== "object") return base;
  const m = {
    ...base, ...raw,
    stats: { ...base.stats, ...(raw.stats || {}) },
    map: raw.map?.regions ? raw.map : base.map,
    cast: Array.isArray(raw.cast) ? raw.cast : [],
    folders: Array.isArray(raw.folders) ? raw.folders : base.folders,
    progression: raw.progression?.paths ? { ...base.progression, ...raw.progression } : base.progression,
    pendingElementSuggestions: Array.isArray(raw.pendingElementSuggestions) ? raw.pendingElementSuggestions : [],
    storyLog: Array.isArray(raw.storyLog) ? raw.storyLog : [],
    codex: Array.isArray(raw.codex) ? raw.codex : base.codex,
  };
  const elMap = new Map((Array.isArray(raw.elements) ? raw.elements : []).map((e) => [e.id, e]));
  m.elements = base.elements.map((d) => {
    const o = elMap.get(d.id);
    if (!o) return d;
    return {
      ...d,
      description: typeof o.description === "string" ? o.description : d.description,
      progress: clamp(Number(o.progress) || 0, 0, 100),
      mastered: Boolean(o.mastered),
      notes: o.notes || "",
      prerequisites: Array.isArray(o.prerequisites) ? o.prerequisites : d.prerequisites,
      abilities: Array.isArray(o.abilities) ? o.abilities : d.abilities,
    };
  });
  m.cast = m.cast.map((c) => ({
    id: c.id || uid("cast"),
    name: c.name || "Unnamed",
    aliases: Array.isArray(c.aliases) ? c.aliases : [],
    avatar: c.avatar || "",
    color: c.color || "#38bdf8",
    folder: c.folder || "",
    rank: c.rank || "",
    race: c.race || "Human",
    customRace: c.customRace || "",
    elements: Array.isArray(c.elements) ? c.elements : [],
    description: c.description || "",
    relationship: {
      status: c.relationship?.status || "Stranger",
      customStatus: c.relationship?.customStatus || "",
      intensity: clamp(Number(c.relationship?.intensity ?? 25), 0, 100),
      notes: c.relationship?.notes || "",
      locked: Boolean(c.relationship?.locked),
      prev: c.relationship?.prev || null,
    },
    abilities: Array.isArray(c.abilities) ? c.abilities : [],
  }));
  return m;
}

function loadSettings() {
  const root = getExtRoot();
  const def = defaultSettings();
  const cur = root[EXT_KEY];
  if (!cur || typeof cur !== "object") root[EXT_KEY] = def;
  else {
    root[EXT_KEY] = {
      ...def, ...cur,
      fabPos: { ...def.fabPos, ...(cur.fabPos || {}) },
      profiles: { atla: migrateProfile(cur.profiles?.atla, "atla"), korra: migrateProfile(cur.profiles?.korra, "korra") },
    };
  }
  settings = root[EXT_KEY];
  if (settings.activeMode !== "atla" && settings.activeMode !== "korra") settings.activeMode = "atla";
  saveDebounced();
}

const getMode = () => settings?.activeMode || "atla";
const getProf = () => settings.profiles[getMode()];
function saveState() {
  saveDebounced();
  updatePrompts();
  updateBadges();
}
function setMode(mode) {
  if (mode !== "atla" && mode !== "korra") return;
  settings.activeMode = mode;
  worldRegionId = worldLocId = castEditId = elSelId = null;
  applyTheme();
  saveState();
  renderAllTabs();
  showToast(`Mode: ${MODES[mode]}`, "info");
}

// ============================================================================
// TOAST, CONFIRM & IMAGE/AVATAR HELPERS
// ============================================================================
function showToast(msg, type = "info", action = null) {
  try {
    if (!toastBox || !document.body.contains(toastBox)) {
      toastBox = document.createElement("div");
      toastBox.id = "avt-toast-box";
      toastBox.className = "avt-toast-box";
      document.body.appendChild(toastBox);
    }
    const t = document.createElement("div");
    t.className = `avt-toast avt-toast-${type}`;
    t.setAttribute("data-avt-mode", getMode());
    const s = document.createElement("span");
    s.textContent = msg;
    t.appendChild(s);
    if (action?.onClick) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "avt-toast-act";
      b.textContent = action.label || "Undo";
      b.onclick = () => { try { action.onClick(); } catch (_) {} t.remove(); };
      t.appendChild(b);
    }
    toastBox.appendChild(t);
    setTimeout(() => { t.classList.add("avt-toast-out"); setTimeout(() => t.remove(), 220); }, action ? 6500 : 3600);
  } catch (_) {}
}

function showConfirm(title, body, onOk) {
  document.getElementById("avt-confirm")?.remove();
  const m = document.createElement("div");
  m.id = "avt-confirm";
  m.className = "avt-modal-bg";
  m.setAttribute("data-avt-mode", getMode());
  m.innerHTML = `
    <div class="avt-modal avt-modal-sm">
      <div class="avt-m-head"><div class="avt-m-title">${esc(title)}</div><button type="button" class="avt-ico-btn avt-x">\u2715</button></div>
      <div class="avt-m-body"><div class="avt-muted">${esc(body)}</div></div>
      <div class="avt-m-foot">
        <button type="button" class="avt-btn avt-btn-ghost avt-x">Cancel</button>
        <button type="button" class="avt-btn avt-btn-pri avt-ok">Confirm</button>
      </div>
    </div>`;
  m.querySelectorAll(".avt-x").forEach((b) => (b.onclick = () => m.remove()));
  m.querySelector(".avt-ok").onclick = () => { m.remove(); onOk(); };
  document.body.appendChild(m);
}

const shortName = (n) => (String(n || "").replace(/\(.*?\)/g, "").trim().split(/\s+/)[0]) || "?";

function fallbackAvatar(name, color = "#38bdf8") {
  const ch = (String(name || "?").trim()[0] || "?").toUpperCase();
  const c = /^#[0-9a-f]{3,8}$/i.test(color) ? color : "#38bdf8";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="32" fill="${c}"/><circle cx="32" cy="32" r="29" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2"/><text x="32" y="40" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="#fff">${esc(ch)}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function compressImg(file, size = 128) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = c.height = size;
          const s = Math.min(img.width, img.height);
          c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
          res(c.toDataURL("image/jpeg", 0.78));
        } catch (err) { rej(err); }
      };
      img.onerror = () => rej(new Error("Invalid image"));
      img.src = e.target.result;
    };
    r.onerror = () => rej(new Error("Read error"));
    r.readAsDataURL(file);
  });
}

// ============================================================================
// NAME MATCHING & CHAT FORMATTER
// ============================================================================
function castTokens(c) {
  const set = new Set();
  const raw = String(c.name || "").trim();
  if (!raw) return [];
  const main = raw.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  if (main.length >= 3) set.add(main);
  const first = main.split(/\s+/)[0];
  if (first && first.length >= 3) set.add(first);
  for (const m of raw.matchAll(/\(([^)]+)\)/g)) {
    const t = m[1].trim();
    if (t.length >= 3) set.add(t);
  }
  (c.aliases || []).forEach((a) => { const t = String(a || "").trim(); if (t.length >= 3) set.add(t); });
  return Array.from(set).sort((a, b) => b.length - a.length);
}

function tokenRegex(tok) {
  const e = tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  try { return new RegExp(`(?<![\\p{L}\\p{N}_])${e}(?![\\p{L}\\p{N}_])`, "giu"); }
  catch (_) { return new RegExp(`(?:^|[^\\w])${e}(?=$|[^\\w])`, "gi"); }
}

function findFirstCast(text, list, skipPrep = true) {
  if (!text || !list.length) return null;
  let best = null;
  for (const c of list) {
    for (const tok of castTokens(c)) {
      const re = tokenRegex(tok);
      let m;
      while ((m = re.exec(text)) !== null) {
        let idx = m.index;
        if (!text.slice(idx).toLowerCase().startsWith(tok.toLowerCase())) idx++;
        if (skipPrep && PREP_BEFORE_RE.test(text.slice(0, idx))) continue;
        if (!best || idx < best.idx) best = { c, idx };
        break;
      }
    }
  }
  return best ? best.c : null;
}

function findCastLoose(name, list) {
  const t = String(name || "").trim().toLowerCase();
  if (!t) return null;
  return list.find((c) => c.name.toLowerCase() === t) ||
    list.find((c) => castTokens(c).some((k) => k.toLowerCase() === t)) || null;
}

function textAroundQuote(p, q, before) {
  let out = "", past = false;
  const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (n.nodeType === 1 && n.classList?.contains("avt-spk")) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  let cur;
  while ((cur = w.nextNode())) {
    if (cur === q) { if (before) break; past = true; continue; }
    if (!before && (!past || q.contains(cur))) continue;
    if (cur.nodeType === 3) {
      if (cur.parentElement?.closest("q")) { if (!before) break; continue; }
      if (!cur.parentElement?.closest(".avt-spk")) out += cur.nodeValue;
    }
  }
  return out;
}

function formatChatMessages() {
  try {
    if (!settings?.chatFormatterEnabled) return;
    const cast = getProf().cast || [];
    const chatEl = document.getElementById("chat");
    if (!cast.length || !chatEl) return;

    for (const mes of chatEl.querySelectorAll(".mes")) {
      if (mes.getAttribute("is_user") === "true") continue;
      const mt = mes.querySelector(".mes_text");
      if (!mt) continue;
      let prevSpeaker = null;

      for (const p of mt.querySelectorAll("p")) {
        if (!p.querySelector('q:not([data-avt-styled="true"])')) {
          const sq = p.querySelectorAll('q[data-avt-styled="true"]');
          if (sq.length) {
            const found = cast.find((c) => c.id === sq[sq.length - 1].getAttribute("data-avt-spkid"));
            if (found) prevSpeaker = found;
          }
          continue;
        }
        const shown = new Set((p.dataset.avtSpks || "").split(",").filter(Boolean));
        for (const q of p.querySelectorAll("q")) {
          if (q.getAttribute("data-avt-styled") === "true") {
            const found = cast.find((c) => c.id === q.getAttribute("data-avt-spkid"));
            if (found) prevSpeaker = found;
            continue;
          }
          const before = textAroundQuote(p, q, true);
          const after = textAroundQuote(p, q, false);
          let spk = null;

          // (a) Explicit "Name:" right before quote
          const expM = before.match(/([^\n.!?:"']{2,45}):\s*$/);
          if (expM) spk = findFirstCast(expM[1].trim(), cast, false);

          // (b) First cast name in first clause AFTER quote unless clause starts with pronoun
          if (!spk) {
            const trimmed = after.replace(/^\s+/, "");
            const end = trimmed.search(/[.!?;\n]/);
            const clause = (end === -1 ? trimmed : trimmed.slice(0, end)).trim();
            if (clause && !PRONOUN_START_RE.test(clause)) spk = findFirstCast(clause, cast, true);
          }

          // (c) First cast name in last sentence BEFORE quote; if starts with pronoun, reuse prevSpeaker
          if (!spk) {
            const parts = before.replace(/\s+$/, "").split(/(?<=[.!?])\s+/);
            const lastSent = (parts[parts.length - 1] || "").trim();
            if (lastSent) spk = PRONOUN_START_RE.test(lastSent) ? prevSpeaker : findFirstCast(lastSent, cast, true);
          }

          q.setAttribute("data-avt-styled", "true");
          if (spk) {
            prevSpeaker = spk;
            q.setAttribute("data-avt-spkid", spk.id);
            const col = spk.color || "#38bdf8";
            q.style.setProperty("color", col, "important");
            q.querySelectorAll("*").forEach((ch) => ch.style.setProperty("color", col, "important"));
            if (!shown.has(spk.id)) {
              shown.add(spk.id);
              p.dataset.avtSpks = Array.from(shown).join(",");
              if (!q.previousElementSibling?.classList?.contains("avt-spk")) {
                const badge = document.createElement("span");
                badge.className = "avt-spk";
                const img = document.createElement("img");
                img.className = "avt-spk-av";
                img.alt = shortName(spk.name);
                img.src = spk.avatar || fallbackAvatar(spk.name, col);
                const nm = document.createElement("span");
                nm.className = "avt-spk-nm";
                nm.textContent = shortName(spk.name);
                nm.style.setProperty("color", col, "important");
                badge.append(img, nm);
                q.parentNode.insertBefore(badge, q);
              }
            }
            console.log(LOG, "styled", spk.name);
          } else {
            console.log(LOG, "no speaker found for quote:", (q.textContent || "").trim().slice(0, 40));
          }
        }
      }
    }
  } catch (err) {
    console.warn(LOG, "formatChatMessages error:", err);
  }
}

// ============================================================================
// SCENE FOOTER & MESSAGE SCANNING
// ============================================================================
function renderSceneFooters() {
  try {
    const chatEl = document.getElementById("chat");
    if (!chatEl) return;
    if (!settings?.sceneFooterEnabled) {
      chatEl.querySelectorAll(".avt-scene-foot").forEach((e) => e.remove());
      return;
    }
    const chatArr = Array.isArray(getCtx().chat) ? getCtx().chat : [];
    const cast = getProf().cast || [];
    for (const mes of chatEl.querySelectorAll(".mes")) {
      if (mes.getAttribute("is_user") === "true") continue;
      const idx = Number(mes.getAttribute("mesid"));
      const sc = Number.isFinite(idx) ? chatArr[idx]?.extra?.avatar_scene : null;
      if (!sc?.characters?.length) continue;
      const sig = sc.characters.map((c) => `${c.name}:${c.rel}:${c.el}`).join("|");
      const ex = mes.querySelector('.avt-scene-foot[data-avt-footer="true"]');
      if (ex && ex.getAttribute("data-avt-sig") === sig) continue;
      if (ex) ex.remove();

      const foot = document.createElement("div");
      foot.className = "avt-scene-foot";
      foot.setAttribute("data-avt-footer", "true");
      foot.setAttribute("data-avt-mode", getMode());
      foot.setAttribute("data-avt-sig", sig);
      for (const item of sc.characters) {
        const live = findCastLoose(item.name, cast);
        const name = live ? live.name : item.name;
        const col = live?.color || item.color || "#38bdf8";
        const av = live?.avatar || fallbackAvatar(name, col);
        const rel = live ? (live.relationship.status === "Custom" ? live.relationship.customStatus || "Custom" : live.relationship.status) : item.rel || "Stranger";
        const el = live ? (live.elements?.[0] || live.race || "") : (item.el || "");
        const chip = document.createElement("div");
        chip.className = "avt-scene-chip";
        chip.innerHTML = `<img class="avt-scene-av" src="${av}" alt=""/><div class="avt-scene-txt"><span class="avt-scene-nm">${esc(shortName(name))}</span><span class="avt-scene-rl">${esc(rel)}</span></div>${el ? `<span class="avt-scene-el">${esc(el)}</span>` : ""}`;
        foot.appendChild(chip);
      }
      (mes.querySelector(".mes_block") || mes).appendChild(foot);
    }
  } catch (err) { console.warn(LOG, "renderSceneFooters error:", err); }
}

async function scanLatestMessage(manual = false) {
  if (isScanning) return;
  try {
    const chatArr = Array.isArray(getCtx().chat) ? getCtx().chat : [];
    let latest = -1;
    for (let i = chatArr.length - 1; i >= 0; i--) {
      if (!chatArr[i].is_user && !chatArr[i].is_system) { latest = i; break; }
    }
    if (latest === -1) { if (manual) showToast("No AI message to scan.", "info"); return; }

    isScanning = true;
    const prof = getProf();
    const snippet = chatArr.slice(Math.max(0, latest - 2), latest + 1)
      .map((m) => `${m.is_user ? getUser() : m.name || "Narrator"}: ${m.mes}`).join("\n\n");
    const prompt =
      `Analyze these Avatar RPG messages and reply ONLY with valid JSON:\n` +
      `Cast: ${prof.cast.map((c) => c.name).join(", ") || "None"}\n` +
      `Statuses: ${REL_STATUSES.join(", ")}\n` +
      `Elements: ${prof.elements.map((e) => e.name).join(", ")}\n\n${snippet}\n\n` +
      `Schema: {"scene":["cast names present or speaking"],"relationship_changes":[{"name":"","new_status":"Friend","intensity_delta":5,"reason":""}],"element_progress_suggestions":[{"element":"Water","delta":10,"reason":""}],"events":"1-2 sentence summary"}`;

    const data = extractJson(await callQuietAI(prompt));
    if (!data) { console.warn(LOG, "Scan returned invalid JSON."); if (manual) showToast("Invalid JSON from scan.", "error"); return; }

    // Scene footer data
    const chars = [];
    for (const nm of (Array.isArray(data.scene) ? data.scene : [])) {
      const m = findCastLoose(nm, prof.cast);
      if (m && !chars.some((x) => x.name === m.name)) {
        chars.push({
          name: m.name, color: m.color,
          rel: m.relationship.status === "Custom" ? m.relationship.customStatus || "Custom" : m.relationship.status,
          el: m.elements?.[0] || m.race || "",
        });
      }
    }
    chatArr[latest].extra = chatArr[latest].extra || {};
    chatArr[latest].extra.avatar_scene = { mode: getMode(), characters: chars };
    saveChatSafe();

    // Relationship changes (+/-15 clamped, respect lock, toast + Undo)
    for (const rc of (Array.isArray(data.relationship_changes) ? data.relationship_changes : [])) {
      const ch = findCastLoose(rc?.name, prof.cast);
      if (!ch || ch.relationship.locked) continue;
      const d = clamp(Math.round(Number(rc.intensity_delta) || 0), -15, 15);
      const st = REL_STATUSES.includes(rc.new_status) ? rc.new_status : ch.relationship.status;
      if (d === 0 && st === ch.relationship.status) continue;
      const snap = clone(ch.relationship); delete snap.prev;
      ch.relationship.prev = snap;
      ch.relationship.status = st;
      ch.relationship.intensity = clamp(ch.relationship.intensity + d, 0, 100);
      showToast(`${ch.name}: ${st} ${ch.relationship.intensity}/100 (${d >= 0 ? "+" + d : d}) ${rc.reason || ""}`, "info", {
        label: "Undo",
        onClick: () => {
          if (ch.relationship.prev) {
            ch.relationship = { ...ch.relationship.prev, prev: null };
            saveState(); renderSceneFooters();
            if (overlayOpen && activeTab === "cast") renderCastTab();
          }
        },
      });
    }

    // Element suggestions (NOT auto-applied; clamped +/-25)
    for (const es of (Array.isArray(data.element_progress_suggestions) ? data.element_progress_suggestions : [])) {
      const node = prof.elements.find((n) => n.name.toLowerCase() === String(es?.element || "").trim().toLowerCase());
      const d = clamp(Math.round(Number(es?.delta) || 0), -25, 25);
      if (node && d !== 0) {
        prof.pendingElementSuggestions.push({ id: uid("els"), nodeId: node.id, nodeName: node.name, delta: d, reason: String(es.reason || "Practiced in scene").slice(0, 160) });
      }
    }

    // Rolling 30-event log
    if (typeof data.events === "string" && data.events.trim()) {
      prof.storyLog.push({ id: uid("ev"), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text: data.events.trim() });
      if (prof.storyLog.length > 30) {
        const old = prof.storyLog.splice(0, prof.storyLog.length - 30).map((e) => e.text).join(" ");
        prof.storySummary = ((prof.storySummary ? prof.storySummary + " " : "") + old).slice(-1350);
      }
    }

    saveState();
    renderSceneFooters();
    if (overlayOpen) renderActiveTab();
    if (manual) showToast("Message scanned.", "success");
  } catch (err) {
    console.warn(LOG, "scanLatestMessage failed:", err);
    if (manual) showToast("Scan failed (see console).", "error");
  } finally { isScanning = false; }
}

// ============================================================================
// CONTEXT INJECTION
// ============================================================================
const isUnlocked = (n) => (n?.progress || 0) >= 100;
function unmetPrereqs(node, all) {
  const byId = new Map(all.map((x) => [x.id, x]));
  return (node.prerequisites || []).map((id) => byId.get(id)).filter((p) => p && !isUnlocked(p));
}

function updatePrompts() {
  try {
    if (!settings) return;
    const mode = getMode(), p = getProf(), user = getUser();
    const statLine = STATS.map(([k, l]) => `${l}: ${p.stats[k] ?? 0}`).join(", ");
    const loc = p.currentLocation ? `${p.currentLocation.locationName}, ${p.currentLocation.regionName}` : "Unknown";
    const path = p.progression.paths.find((x) => x.id === p.progression.activePathId) || p.progression.paths[0];
    const stg = path?.stages?.[p.progression.stageIndex] || "Novice";
    const unl = p.elements.filter(isUnlocked);
    const lrn = p.elements.filter((n) => n.progress > 0 && n.progress < 100);
    const lck = p.elements.filter((n) => n.progress <= 0);
    const cod = (p.codex || []).filter((c) => ["Encountered", "Allied", "Held"].includes(c.status));

    const core = [
      `[Avatar RPG Hub | ${MODES[mode]}]`,
      `World Rules: ${subUser(p.worldRules)}`,
      `Current Location of ${user}: ${loc}`,
      `${user} Stats: ${statLine}`,
      `Progression: ${path?.name || "None"} - ${stg} (${p.progression.stageProgress}%)${p.isAvatar ? ` | Avatar (${AVATAR_ORDER[mode]})` : ""}`,
      `Primary Element: ${p.primaryElement || "Unchosen"}`,
      unl.length ? `Unlocked Elements:\n${unl.map((n) => `- ${n.name}${n.mastered ? " [MASTERED]" : ""}${n.abilities.length ? " | Abilities: " + n.abilities.map((a) => `${a.name} (${a.type}: ${a.howItWorks}; Visual: ${a.visual})`).join("; ") : ""}`).join("\n")}` : "Unlocked Elements: None",
      `Learning Elements: ${lrn.length ? lrn.map((n) => `${n.name} (${n.progress}%)`).join(", ") : "None"}`,
      `Locked elements (do NOT let ${user} use these): ${lck.map((n) => n.name).join(", ") || "None"}`,
      settings.strictElementContext
        ? `STRICT: ${user} may only perform Unlocked elements; Learning elements are incomplete; NEVER allow Locked elements.`
        : `FLEXIBLE: Prefer Unlocked elements and limit Locked elements unless story demands a rare breakthrough.`,
    ];
    if (cod.length) core.push(`Active Codex/Held Items: ${cod.map((c) => `${c.name} [${c.status}]${c.weaknesses ? " (Weak: " + c.weaknesses + ")" : ""}`).join("; ")}`);
    setPrompt(PKEYS.CORE, core.join("\n"), 2);

    // Cast present in last 4 msgs + user input
    if (settings.aiReadsCastEnabled && p.cast.length) {
      const chat = Array.isArray(getCtx().chat) ? getCtx().chat : [];
      const hay = chat.slice(-4).map((m) => m.mes || "").join("\n") + "\n" + (document.querySelector("#send_textarea")?.value || "");
      const pres = p.cast.filter((c) => castTokens(c).some((t) => tokenRegex(t).test(hay)));
      const txt = pres.map((c) => {
        const rel = c.relationship.status === "Custom" ? c.relationship.customStatus || "Custom" : c.relationship.status;
        const abs = (c.abilities || []).map((a) => `${a.name} (${a.elementBranch}, ${a.stage}, ${a.type}: ${a.howItWorks}; Visual: ${a.visual})`).join("; ");
        return `• ${c.name}: ${c.rank || "Role?"} | ${c.race === "Hybrid/Other" && c.customRace ? c.customRace : c.race} | El: ${c.elements?.join("/") || "None"} | Rel w/ ${user}: ${rel} (${c.relationship.intensity}/100)${c.description ? " | " + c.description.slice(0, 140) : ""}${abs ? " | Abilities: " + abs : ""}`;
      }).join("\n");
      setPrompt(PKEYS.CAST, txt ? `[Present Cast]\n${txt}` : "", 1);
    } else setPrompt(PKEYS.CAST, "", 1);

    const rec = p.storyLog.slice(-8).map((e) => e.text).join(" ");
    const st = [p.storySummary ? `Earlier: ${p.storySummary.slice(-450)}` : "", rec ? `Recent: ${rec}` : ""].filter(Boolean).join("\n");
    setPrompt(PKEYS.STORY, st ? `[Story Log]\n${st}` : "", 3);
  } catch (err) { console.warn(LOG, "updatePrompts error:", err); }
}

// ============================================================================
// CUSTOM RGB COLOUR WHEEL (CANVAS + HEX + R/G/B + V SLIDERS)
// ============================================================================
function hsv2rgb(h, s, v) {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x]; else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}
function rgb2hsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) h = max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  if (h < 0) h += 360;
  return [h, max ? d / max : 0, max];
}
const rgb2hex = (r, g, b) => "#" + [r, g, b].map((n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0")).join("");
function hex2rgb(hex) {
  const c = String(hex || "").replace(/[^0-9a-f]/gi, "");
  if (c.length === 3) return [0, 1, 2].map((i) => parseInt(c[i] + c[i], 16));
  if (c.length === 6) return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
  return [56, 189, 248];
}

function mountRgbWheel(host, initHex, onChange) {
  let [r, g, b] = hex2rgb(initHex), [h, s, v] = rgb2hsv(r, g, b);
  host.innerHTML = `
    <div class="avt-col-pick">
      <div class="avt-wheel-box"><canvas class="avt-wheel" width="168" height="168"></canvas><div class="avt-wheel-dot"></div></div>
      <div class="avt-col-ctrls">
        <div class="avt-row"><div class="avt-swatch"></div><input type="text" class="avt-inp avt-hex" maxlength="7" value="${esc(rgb2hex(r, g, b))}"/></div>
        <label class="avt-sl-row"><span>V</span><input type="range" min="15" max="100" value="${Math.round(v * 100)}" class="avt-rng avt-v"/></label>
        <label class="avt-sl-row"><span>R</span><input type="range" min="0" max="255" value="${r}" class="avt-rng avt-r"/></label>
        <label class="avt-sl-row"><span>G</span><input type="range" min="0" max="255" value="${g}" class="avt-rng avt-g"/></label>
        <label class="avt-sl-row"><span>B</span><input type="range" min="0" max="255" value="${b}" class="avt-rng avt-b"/></label>
      </div>
    </div>`;
  const cv = host.querySelector(".avt-wheel"), dot = host.querySelector(".avt-wheel-dot"), sw = host.querySelector(".avt-swatch");
  const hexI = host.querySelector(".avt-hex"), vI = host.querySelector(".avt-v"), rI = host.querySelector(".avt-r"), gI = host.querySelector(".avt-g"), bI = host.querySelector(".avt-b");
  const rad = cv.width / 2;

  function draw() {
    const cx = cv.getContext("2d"), img = cx.createImageData(cv.width, cv.height);
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
      const dx = x - rad, dy = y - rad, dist = Math.hypot(dx, dy), idx = (y * cv.width + x) * 4;
      if (dist <= rad) {
        let ang = (Math.atan2(dy, dx) * 180) / Math.PI; if (ang < 0) ang += 360;
        const [cr, cg, cb] = hsv2rgb(ang, dist / rad, v);
        img.data[idx] = cr; img.data[idx + 1] = cg; img.data[idx + 2] = cb; img.data[idx + 3] = 255;
      }
    }
    cx.putImageData(img, 0, 0);
  }
  function sync(emit = true) {
    const hx = rgb2hex(r, g, b);
    sw.style.backgroundColor = hx; hexI.value = hx;
    vI.value = String(Math.round(v * 100)); rI.value = r; gI.value = g; bI.value = b;
    const a = (h * Math.PI) / 180;
    dot.style.left = `${((rad + Math.cos(a) * s * (rad - 4)) / cv.width) * 100}%`;
    dot.style.top = `${((rad + Math.sin(a) * s * (rad - 4)) / cv.height) * 100}%`;
    if (emit) onChange(hx);
  }
  function pick(cx, cy) {
    const rc = cv.getBoundingClientRect();
    const dx = ((cx - rc.left) / rc.width) * cv.width - rad;
    const dy = ((cy - rc.top) / rc.height) * cv.height - rad;
    h = (Math.atan2(dy, dx) * 180) / Math.PI; if (h < 0) h += 360;
    s = Math.min(rad, Math.hypot(dx, dy)) / rad;
    [r, g, b] = hsv2rgb(h, s, v);
    sync(true);
  }
  let drag = false;
  cv.onpointerdown = (e) => { drag = true; cv.setPointerCapture?.(e.pointerId); pick(e.clientX, e.clientY); };
  cv.onpointermove = (e) => { if (drag) pick(e.clientX, e.clientY); };
  cv.onpointerup = cv.onpointercancel = () => { drag = false; };
  vI.oninput = () => { v = clamp(vI.value / 100, 0.15, 1); [r, g, b] = hsv2rgb(h, s, v); draw(); sync(true); };
  [rI, gI, bI].forEach((el) => (el.oninput = () => { r = +rI.value; g = +gI.value; b = +bI.value; [h, s, v] = rgb2hsv(r, g, b); draw(); sync(true); }));
  hexI.onchange = () => { if (/^#?[0-9a-f]{6}$/i.test(hexI.value.trim())) { [r, g, b] = hex2rgb(hexI.value); [h, s, v] = rgb2hsv(r, g, b); draw(); sync(true); } };
  draw(); sync(false);
}

// ============================================================================
// OVERLAY SHELL & ENTRYPOINTS
// ============================================================================
function ensureViewportMeta() {
  let m = document.querySelector('meta[name="viewport"]');
  if (!m) { m = document.createElement("meta"); m.name = "viewport"; m.content = "width=device-width, initial-scale=1.0, viewport-fit=cover"; document.head.appendChild(m); }
  else if (!/viewport-fit\s*=\s*cover/i.test(m.content)) m.content += ", viewport-fit=cover";
}

function applyTheme() {
  const m = getMode();
  overlayEl?.setAttribute("data-avt-mode", m);
  fabEl?.setAttribute("data-avt-mode", m);
  document.getElementById("avt-drawer")?.setAttribute("data-avt-mode", m);
}

function updateHeaderMeta() {
  if (!overlayEl) return;
  const m = getMode(), p = getProf();
  overlayEl.querySelectorAll(".avt-mode-chip").forEach((b) => b.classList.toggle("avt-act", b.dataset.mode === m));
  const loc = overlayEl.querySelector("#avt-hdr-loc");
  if (loc) loc.textContent = p.currentLocation ? `${p.currentLocation.locationName}, ${p.currentLocation.regionName}` : MODES[m];
}

function updateBadges() {
  const b = overlayEl?.querySelector("#avt-el-badge");
  if (!b) return;
  const n = (getProf()?.pendingElementSuggestions || []).length;
  b.textContent = String(n);
  b.classList.toggle("avt-hide", n === 0);
}

function buildOverlay() {
  if (overlayEl && document.body.contains(overlayEl)) return;
  overlayEl = document.createElement("div");
  overlayEl.id = "avt-overlay";
  overlayEl.className = "avt-overlay avt-hide";
  overlayEl.setAttribute("data-avt-mode", getMode());
  overlayEl.innerHTML = `
    <div class="avt-hdr">
      <div class="avt-hdr-l">
        <div class="avt-logo"><svg viewBox="0 0 28 28" width="22" height="22"><circle cx="14" cy="14" r="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 4 L17 11 L14 14 L11 11 Z" fill="currentColor"/><path d="M24 14 L17 17 L14 14 L17 11 Z" fill="currentColor" opacity=".75"/><path d="M14 24 L11 17 L14 14 L17 17 Z" fill="currentColor" opacity=".55"/><path d="M4 14 L11 11 L14 14 L11 17 Z" fill="currentColor" opacity=".85"/></svg></div>
        <div class="avt-hdr-txt"><div class="avt-hdr-title">Avatar RPG Hub</div><div class="avt-hdr-sub" id="avt-hdr-loc"></div></div>
      </div>
      <div class="avt-hdr-r">
        <div class="avt-mode-pill"><button type="button" class="avt-mode-chip" data-mode="atla">ATLA</button><button type="button" class="avt-mode-chip" data-mode="korra">Korra</button></div>
        <button type="button" class="avt-ico-btn" id="avt-close" aria-label="Close">\u2715</button>
      </div>
    </div>
    <div class="avt-body" id="avt-body">
      <div class="avt-panel" id="avt-p-system"></div>
      <div class="avt-panel avt-hide" id="avt-p-world"></div>
      <div class="avt-panel avt-hide" id="avt-p-cast"></div>
      <div class="avt-panel avt-hide" id="avt-p-progression"></div>
      <div class="avt-panel avt-hide" id="avt-p-elements"></div>
      <div class="avt-panel avt-hide" id="avt-p-codex"></div>
    </div>
    <div class="avt-tabs" id="avt-tabs">
      ${[
        ["system", "\u2699\uFE0F", "System"], ["world", "\uD83E\uDDED", "World"], ["cast", "\uD83D\uDC65", "Cast"],
        ["progression", "\uD83D\uDCC8", "Progression"], ["elements", "\u2728", "Elements"], ["codex", "\uD83D\uDCD6", "Codex"],
      ].map(([id, ico, lbl]) => `
        <button type="button" class="avt-tab ${id === "system" ? "avt-act" : ""}" data-tab="${id}">
          <span class="avt-tab-i">${ico}</span><span class="avt-tab-l">${lbl}</span>
          ${id === "elements" ? `<span class="avt-badge-dot avt-hide" id="avt-el-badge">0</span>` : ""}
        </button>`).join("")}
    </div>`;
  document.body.appendChild(overlayEl);
  overlayEl.querySelector("#avt-close").onclick = closeHub;
  overlayEl.querySelectorAll(".avt-mode-chip").forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
  overlayEl.querySelectorAll(".avt-tab").forEach((b) => (b.onclick = () => switchTab(b.dataset.tab)));
}

function switchTab(t) {
  activeTab = t;
  overlayEl.querySelectorAll(".avt-panel").forEach((p) => p.classList.toggle("avt-hide", p.id !== `avt-p-${t}`));
  overlayEl.querySelectorAll(".avt-tab").forEach((b) => {
    const a = b.dataset.tab === t;
    b.classList.toggle("avt-act", a);
    if (a) try { b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); } catch (_) {}
  });
  overlayEl.querySelector("#avt-body").scrollTop = 0;
  renderActiveTab();
}

function renderActiveTab() {
  updateHeaderMeta();
  updateBadges();
  ({ system: renderSystemTab, world: renderWorldTab, cast: renderCastTab, progression: renderProgressionTab, elements: renderElementsTab, codex: renderCodexTab })[activeTab]?.();
}
function renderAllTabs() {
  updateHeaderMeta(); updateBadges();
  renderSystemTab(); renderWorldTab(); renderCastTab(); renderProgressionTab(); renderElementsTab(); renderCodexTab();
}

function openHub(tab = null) {
  try {
    ensureViewportMeta(); buildOverlay(); applyTheme();
    overlayOpen = true;
    overlayEl.classList.remove("avt-hide");
    prevHtmlOverflow = document.documentElement.style.overflow;
    prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (tab) switchTab(tab); else renderActiveTab();
  } catch (e) { console.warn(LOG, "openHub error:", e); }
}

function closeHub() {
  overlayOpen = false;
  overlayEl?.classList.add("avt-hide");
  document.documentElement.style.overflow = prevHtmlOverflow || "";
  document.body.style.overflow = prevBodyOverflow || "";
}

function mountFab() {
  if (document.getElementById("avt-fab")) return;
  fabEl = document.createElement("div");
  fabEl.id = "avt-fab";
  fabEl.className = "avt-fab";
  fabEl.setAttribute("role", "button");
  fabEl.setAttribute("tabindex", "0");
  fabEl.setAttribute("aria-label", "Avatar RPG Hub");
  fabEl.setAttribute("data-avt-mode", getMode());
  fabEl.style.right = `${settings.fabPos.right}px`;
  fabEl.style.bottom = `${settings.fabPos.bottom}px`;
  fabEl.innerHTML = `<svg viewBox="0 0 32 32" width="24" height="24"><circle cx="16" cy="16" r="13.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 4 L19.5 13 L16 16 L12.5 13 Z" fill="#eab308"/><path d="M28 16 L19 19.5 L16 16 L19 12.5 Z" fill="#38bdf8"/><path d="M16 28 L12.5 19 L16 16 L19.5 19 Z" fill="#22c55e"/><path d="M4 16 L13 12.5 L16 16 L13 19.5 Z" fill="#ef4444"/><circle cx="16" cy="16" r="2.8" fill="#fff"/></svg>`;
  let sx = 0, sy = 0, sr = 0, sb = 0, mv = false, dn = false;
  fabEl.onpointerdown = (e) => { dn = true; mv = false; sx = e.clientX; sy = e.clientY; sr = settings.fabPos.right; sb = settings.fabPos.bottom; fabEl.setPointerCapture?.(e.pointerId); };
  fabEl.onpointermove = (e) => {
    if (!dn) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) mv = true;
    if (!mv) return;
    settings.fabPos.right = Math.round(clamp(sr - dx, 8, window.innerWidth - 58));
    settings.fabPos.bottom = Math.round(clamp(sb - dy, 12, window.innerHeight - 64));
    fabEl.style.right = `${settings.fabPos.right}px`; fabEl.style.bottom = `${settings.fabPos.bottom}px`;
  };
  fabEl.onpointerup = () => { if (!dn) return; dn = false; if (mv) saveDebounced(); else (overlayOpen ? closeHub() : openHub()); };
  fabEl.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); overlayOpen ? closeHub() : openHub(); } };
  document.body.appendChild(fabEl);
}

function mountChatBarBtn() {
  const lf = document.getElementById("leftSendForm");
  if (!lf || document.getElementById("avt-input-btn")) return;
  const b = document.createElement("div");
  b.id = "avt-input-btn";
  b.className = "avt-in-btn interactable";
  b.title = "Avatar RPG Hub";
  b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 5 L14 10 L12 12 L10 10 Z" fill="currentColor"/><path d="M19 12 L14 14 L12 12 L14 10 Z" fill="currentColor" opacity=".8"/><path d="M12 19 L10 14 L12 12 L14 14 Z" fill="currentColor" opacity=".6"/><path d="M5 12 L10 10 L12 12 L10 14 Z" fill="currentColor" opacity=".9"/></svg>`;
  b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openHub(); };
  const wand = lf.querySelector("#extensionsMenuButton");
  if (wand?.nextSibling) lf.insertBefore(b, wand.nextSibling); else lf.appendChild(b);
}

function mountExtDrawer() {
  const host = document.getElementById("extensions_settings2");
  if (!host || document.getElementById("avt-drawer")) return;
  const w = document.createElement("div");
  w.id = "avt-drawer"; w.className = "avt-drawer"; w.setAttribute("data-avt-mode", getMode());
  w.innerHTML = `
    <div class="inline-drawer">
      <div class="inline-drawer-toggle inline-drawer-header"><b>Avatar RPG Hub</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
      <div class="inline-drawer-content"><div class="avt-drawer-in">
        <div class="avt-muted">ATLA &amp; Legend of Korra RPG Hub.</div>
        <div class="avt-row"><button type="button" class="menu_button avt-d-open">Open Hub</button><button type="button" class="menu_button avt-d-scan">Scan Latest</button></div>
      </div></div>
    </div>`;
  w.querySelector(".avt-d-open").onclick = () => openHub();
  w.querySelector(".avt-d-scan").onclick = () => scanLatestMessage(true);
  host.appendChild(w);
}

async function registerSlashCmd() {
  const cb = (_n, arg) => {
    const a = String(arg || "").trim().toLowerCase();
    if (a === "close") closeHub();
    else if (a === "atla" || a === "korra") { setMode(a); openHub(); }
    else if (["system", "world", "cast", "progression", "elements", "codex"].includes(a)) openHub(a);
    else overlayOpen ? closeHub() : openHub();
    return "";
  };
  try {
    const ctx = getCtx();
    let P = ctx.SlashCommandParser, C = ctx.SlashCommand;
    if (!P || !C) {
      try {
        P = (await import("../../../slash-commands/SlashCommandParser.js")).SlashCommandParser;
        C = (await import("../../../slash-commands/SlashCommand.js")).SlashCommand;
      } catch (_) {}
    }
    if (P?.addCommandObject && C?.fromProps) {
      P.addCommandObject(C.fromProps({ name: "avatar-hub", callback: cb, helpString: "Open/control Avatar RPG Hub" }));
    } else if (typeof ctx.registerSlashCommand === "function") {
      ctx.registerSlashCommand("avatar-hub", cb, [], "Open/control Avatar RPG Hub", true, true);
    }
  } catch (e) { console.warn(LOG, "SlashCommand registration error:", e); }
}

// ============================================================================
// TAB 1: SYSTEM
// ============================================================================
function renderSystemTab() {
  const el = document.getElementById("avt-p-system");
  if (!el) return;
  const m = getMode(), other = m === "atla" ? "korra" : "atla", p = getProf();

  el.innerHTML = `
    <div class="avt-sec">
      <div class="avt-sec-t">Mode &amp; Profile</div>
      <div class="avt-card avt-stack">
        <div class="avt-grid-2">
          <button type="button" class="avt-btn ${m === "atla" ? "avt-btn-pri" : "avt-btn-ghost"}" data-smode="atla">Avatar: The Last Airbender</button>
          <button type="button" class="avt-btn ${m === "korra" ? "avt-btn-pri" : "avt-btn-ghost"}" data-smode="korra">The Legend of Korra</button>
        </div>
        <div class="avt-muted">Each mode saves its own cast, relationships, elements, map, stats, story log, rules, and codex.</div>
        <button type="button" class="avt-btn avt-btn-sec avt-w100" id="avt-copy-prof">Copy current profile to ${esc(MODES[other])}</button>
      </div>
    </div>

    <div class="avt-sec">
      <div class="avt-sec-t">Stats</div>
      <div class="avt-stats-grid">
        ${STATS.map(([k, lbl]) => `
          <div class="avt-stat">
            <div class="avt-stat-l">${esc(lbl)}</div>
            <div class="avt-stat-c">
              <button type="button" class="avt-step avt-st-m" data-k="${k}">\u2212</button>
              <input type="number" class="avt-stat-n" data-k="${k}" value="${p.stats[k] ?? 0}" min="0" max="999"/>
              <button type="button" class="avt-step avt-st-p" data-k="${k}">+</button>
            </div>
          </div>`).join("")}
      </div>
    </div>

    <div class="avt-sec">
      <div class="avt-row-btw"><div class="avt-sec-t">World Rules</div><button type="button" class="avt-btn avt-btn-xs avt-btn-ghost" id="avt-rst-rules">Reset Default</button></div>
      <div class="avt-card"><textarea class="avt-ta" id="avt-rules" rows="4">${esc(p.worldRules)}</textarea></div>
    </div>

    <div class="avt-sec">
      <div class="avt-sec-t">Toggles &amp; Message Scanning</div>
      <div class="avt-card avt-stack">
        <label class="avt-field"><span class="avt-lbl">Auto-scan messages</span>
          <select class="avt-sel" id="avt-sc-mode">
            <option value="every" ${settings.scanMode === "every" ? "selected" : ""}>Every AI message</option>
            <option value="everyN" ${settings.scanMode === "everyN" ? "selected" : ""}>Every N messages</option>
            <option value="manual" ${settings.scanMode === "manual" ? "selected" : ""}>Manual only</option>
          </select>
          <span class="avt-muted">Note: Scanning uses one extra AI API call.</span>
        </label>
        ${settings.scanMode === "everyN" ? `<label class="avt-row-btw"><span>Scan every N messages</span><input type="number" class="avt-inp avt-w80" id="avt-sc-n" min="2" max="20" value="${settings.scanIntervalN || 3}"/></label>` : ""}
        <button type="button" class="avt-btn avt-btn-sec avt-w100" id="avt-sc-now">Scan latest message now</button>
        <label class="avt-tog"><span>Scene footer</span><input type="checkbox" class="avt-sw" id="avt-tg-foot" ${settings.sceneFooterEnabled ? "checked" : ""}/></label>
        <label class="avt-tog"><span>AI reads cast profiles</span><input type="checkbox" class="avt-sw" id="avt-tg-cast" ${settings.aiReadsCastEnabled ? "checked" : ""}/></label>
        <label class="avt-tog"><span>Chat formatter</span><input type="checkbox" class="avt-sw" id="avt-tg-fmt" ${settings.chatFormatterEnabled ? "checked" : ""}/></label>
        <label class="avt-tog"><span>Strict element context</span><input type="checkbox" class="avt-sw" id="avt-tg-str" ${settings.strictElementContext ? "checked" : ""}/></label>
        <label class="avt-tog"><span>Ignore element prerequisites</span><input type="checkbox" class="avt-sw" id="avt-tg-ign" ${settings.ignorePrerequisites ? "checked" : ""}/></label>
      </div>
    </div>

    <div class="avt-sec">
      <div class="avt-row-btw"><div class="avt-sec-t">Story Log (${p.storyLog.length}/30)</div><button type="button" class="avt-btn avt-btn-xs avt-btn-dng" id="avt-clr-log">Clear</button></div>
      <div class="avt-card avt-stack">
        ${p.storySummary ? `<div class="avt-story-sum"><b>History:</b> ${esc(p.storySummary)}</div>` : ""}
        ${p.storyLog.length ? `<div class="avt-story-list">${p.storyLog.slice().reverse().map((x) => `<div class="avt-story-it"><span>${esc(x.time)}</span> ${esc(x.text)}</div>`).join("")}</div>` : `<div class="avt-muted">No story events yet.</div>`}
        <button type="button" class="avt-btn avt-btn-ghost avt-btn-sm" id="avt-rst-fab">Reset Floating Button Position</button>
      </div>
    </div>`;

  el.querySelectorAll("[data-smode]").forEach((b) => (b.onclick = () => setMode(b.dataset.smode)));
  el.querySelector("#avt-copy-prof").onclick = () => showConfirm("Copy Profile", `Overwrite ${MODES[other]} profile?`, () => { settings.profiles[other] = clone(getProf()); saveState(); showToast("Profile copied.", "success"); });
  el.querySelectorAll(".avt-st-m").forEach((b) => (b.onclick = () => { p.stats[b.dataset.k] = clamp((p.stats[b.dataset.k] || 0) - 1, 0, 999); saveState(); renderSystemTab(); }));
  el.querySelectorAll(".avt-st-p").forEach((b) => (b.onclick = () => { p.stats[b.dataset.k] = clamp((p.stats[b.dataset.k] || 0) + 1, 0, 999); saveState(); renderSystemTab(); }));
  el.querySelectorAll(".avt-stat-n").forEach((i) => (i.onchange = () => { p.stats[i.dataset.k] = clamp(parseInt(i.value, 10) || 0, 0, 999); saveState(); }));
  const rTa = el.querySelector("#avt-rules");
  rTa.oninput = debounce(() => { p.worldRules = rTa.value; saveState(); }, 280);
  el.querySelector("#avt-rst-rules").onclick = () => { p.worldRules = DEFAULT_RULES[m]; saveState(); renderSystemTab(); };
  el.querySelector("#avt-sc-mode").onchange = (e) => { settings.scanMode = e.target.value; saveState(); renderSystemTab(); };
  el.querySelector("#avt-sc-n")?.addEventListener("change", (e) => { settings.scanIntervalN = clamp(parseInt(e.target.value, 10) || 3, 2, 20); saveState(); });
  el.querySelector("#avt-sc-now").onclick = () => scanLatestMessage(true);
  el.querySelector("#avt-tg-foot").onchange = (e) => { settings.sceneFooterEnabled = e.target.checked; saveState(); renderSceneFooters(); };
  el.querySelector("#avt-tg-cast").onchange = (e) => { settings.aiReadsCastEnabled = e.target.checked; saveState(); };
  el.querySelector("#avt-tg-fmt").onchange = (e) => { settings.chatFormatterEnabled = e.target.checked; saveState(); if (e.target.checked) formatChatMessages(); };
  el.querySelector("#avt-tg-str").onchange = (e) => { settings.strictElementContext = e.target.checked; saveState(); };
  el.querySelector("#avt-tg-ign").onchange = (e) => { settings.ignorePrerequisites = e.target.checked; saveState(); renderElementsTab(); };
  el.querySelector("#avt-clr-log").onclick = () => showConfirm("Clear Story Log", "Erase story log for this mode?", () => { p.storyLog = []; p.storySummary = ""; saveState(); renderSystemTab(); });
  el.querySelector("#avt-rst-fab").onclick = () => { settings.fabPos = { right: 14, bottom: 96 }; if (fabEl) { fabEl.style.right = "14px"; fabEl.style.bottom = "96px"; } saveState(); showToast("Floating button reset.", "success"); };
}

// ============================================================================
// TAB 2: WORLD
// ============================================================================
function openMapModal(kind, regId = null, locId = null) {
  const p = getProf();
  const reg = regId ? p.map.regions.find((r) => r.id === regId) : null;
  const loc = reg && locId ? reg.locations.find((l) => l.id === locId) : null;
  const tgt = kind === "region" ? reg : loc, isNew = !tgt;
  const m = document.createElement("div");
  m.className = "avt-modal-bg"; m.setAttribute("data-avt-mode", getMode());
  m.innerHTML = `
    <div class="avt-modal">
      <div class="avt-m-head"><div class="avt-m-title">${isNew ? "Add" : "Edit"} ${kind === "region" ? "Region" : "Location"}</div><button type="button" class="avt-ico-btn avt-x">\u2715</button></div>
      <div class="avt-m-body avt-stack">
        <label class="avt-field"><span class="avt-lbl">Name</span><input type="text" class="avt-inp" id="avt-mm-n" value="${esc(tgt?.name || "")}"/></label>
        <label class="avt-field"><span class="avt-lbl">Description</span><textarea class="avt-ta" id="avt-mm-d" rows="3">${esc(tgt?.description || "")}</textarea></label>
        <div class="avt-grid-2">
          <label class="avt-field"><span class="avt-lbl">X (8–92)</span><input type="number" class="avt-inp" id="avt-mm-x" min="8" max="92" value="${tgt?.x ?? 50}"/></label>
          <label class="avt-field"><span class="avt-lbl">Y (8–92)</span><input type="number" class="avt-inp" id="avt-mm-y" min="8" max="92" value="${tgt?.y ?? 50}"/></label>
        </div>
        ${kind === "region" ? `<label class="avt-field"><span class="avt-lbl">Colour</span><input type="color" class="avt-inp avt-h44" id="avt-mm-c" value="${esc(tgt?.color || "#38bdf8")}"/></label>` : ""}
        <label class="avt-tog"><span>Mark as "unverified"</span><input type="checkbox" class="avt-sw" id="avt-mm-u" ${tgt?.unverified ? "checked" : ""}/></label>
      </div>
      <div class="avt-m-foot">
        ${!isNew ? `<button type="button" class="avt-btn avt-btn-dng" id="avt-mm-del">Delete</button>` : ""}
        <button type="button" class="avt-btn avt-btn-ghost avt-x">Cancel</button>
        <button type="button" class="avt-btn avt-btn-pri" id="avt-mm-sv">Save</button>
      </div>
    </div>`;
  m.querySelectorAll(".avt-x").forEach((b) => (b.onclick = () => m.remove()));
  m.querySelector("#avt-mm-del")?.addEventListener("click", () => {
    if (kind === "region") { p.map.regions = p.map.regions.filter((r) => r.id !== regId); if (worldRegionId === regId) worldRegionId = null; }
    else if (reg) { reg.locations = reg.locations.filter((l) => l.id !== locId); if (worldLocId === locId) worldLocId = null; }
    m.remove(); saveState(); renderWorldTab();
  });
  m.querySelector("#avt-mm-sv").onclick = () => {
    const name = m.querySelector("#avt-mm-n").value.trim(); if (!name) return showToast("Name required.", "error");
    const description = m.querySelector("#avt-mm-d").value.trim();
    const x = clamp(+m.querySelector("#avt-mm-x").value || 50, 8, 92);
    const y = clamp(+m.querySelector("#avt-mm-y").value || 50, 8, 92);
    const unverified = m.querySelector("#avt-mm-u").checked;
    if (kind === "region") {
      const color = m.querySelector("#avt-mm-c").value || "#38bdf8";
      if (isNew) p.map.regions.push({ id: uid("reg"), name, description, x, y, color, unverified, locations: [] });
      else Object.assign(reg, { name, description, x, y, color, unverified });
    } else if (reg) {
      if (isNew) { const nl = { id: uid("loc"), name, description, x, y, unverified }; reg.locations.push(nl); worldLocId = nl.id; }
      else Object.assign(loc, { name, description, x, y, unverified });
    }
    m.remove(); saveState(); renderWorldTab();
  };
  document.body.appendChild(m);
}

function renderWorldTab() {
  const el = document.getElementById("avt-p-world");
  if (!el) return;
  const p = getProf(), regs = p.map.regions || [], cur = p.currentLocation;
  const reg = worldRegionId ? regs.find((r) => r.id === worldRegionId) : null;
  const mode = getMode();

  if (!reg) {
    const sea = mode === "atla" ? "#1d383a" : "#0e2236", land = mode === "atla" ? "#3b4d36" : "#223344", str = mode === "atla" ? "#7a8c5e" : "#3a607a";
    el.innerHTML = `
      <div class="avt-sec">
        <div class="avt-row-btw"><div class="avt-sec-t">World Map (${mode === "atla" ? "ATLA" : "Korra"})</div><button type="button" class="avt-btn avt-btn-xs avt-btn-pri" id="avt-add-reg">+ Region</button></div>
        ${cur ? `<div class="avt-banner">Current: <b>${esc(cur.locationName)}</b>, ${esc(cur.regionName)}</div>` : ""}
        <div class="avt-map-box">
          <svg class="avt-map-svg" viewBox="0 0 100 100">
            <rect width="100" height="100" rx="6" fill="${sea}"/>
            <path d="M22,6 Q50,2 78,6 L72,18 Q50,15 28,18 Z" fill="#dbeafe" opacity=".3"/>
            <path d="M22,94 Q50,98 78,94 L72,82 Q50,85 28,82 Z" fill="#dbeafe" opacity=".3"/>
            <path d="M10,44 Q18,38 25,44 Q28,53 22,58 Q14,60 11,52 Z" fill="${land}" stroke="${str}" stroke-width=".5"/>
            <path d="M36,24 Q60,18 82,28 Q88,45 84,68 Q68,78 46,72 Q32,62 34,42 Z" fill="${land}" stroke="${str}" stroke-width=".5"/>
            ${regs.map((r) => `
              <g class="avt-map-nd" data-reg="${esc(r.id)}">
                ${cur?.regionId === r.id ? `<circle cx="${r.x}" cy="${r.y}" r="5.5" fill="none" stroke="#facc15" stroke-width=".9" stroke-dasharray="2 1"/>` : ""}
                <circle cx="${r.x}" cy="${r.y}" r="3.6" fill="${esc(r.color || "#eab308")}" stroke="#fff" stroke-width=".8"/>
                <text x="${r.x}" y="${r.y > 80 ? r.y - 5.5 : r.y + 7}" text-anchor="middle" class="avt-map-lbl">${esc(r.name)}</text>
              </g>`).join("")}
          </svg>
        </div>
      </div>
      <div class="avt-sec">
        <div class="avt-sec-t">Regions</div>
        <div class="avt-stack">
          ${regs.map((r) => `
            <div class="avt-card avt-row-btw avt-reg-card" data-open-reg="${esc(r.id)}">
              <div><div class="avt-c-title"><span class="avt-dot" style="background:${esc(r.color || "#38bdf8")}"></span>${esc(r.name)}${r.unverified ? ` <span class="avt-tag avt-tag-w">unverified</span>` : ""}${cur?.regionId === r.id ? ` <span class="avt-tag avt-tag-a">Here</span>` : ""}</div><div class="avt-muted">${(r.locations || []).length} locations</div></div>
              <button type="button" class="avt-btn avt-btn-xs avt-btn-ghost avt-ed-reg" data-id="${esc(r.id)}">Edit</button>
            </div>`).join("")}
        </div>
      </div>`;
    el.querySelector("#avt-add-reg").onclick = () => openMapModal("region");
    el.querySelectorAll("[data-reg]").forEach((g) => (g.onclick = () => { worldRegionId = g.dataset.reg; worldLocId = null; renderWorldTab(); }));
    el.querySelectorAll("[data-open-reg]").forEach((c) => (c.onclick = (e) => { if (!e.target.closest(".avt-ed-reg")) { worldRegionId = c.dataset.openReg; worldLocId = null; renderWorldTab(); } }));
    el.querySelectorAll(".avt-ed-reg").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); openMapModal("region", b.dataset.id); }));
    return;
  }

  const locs = reg.locations || [];
  const loc = locs.find((l) => l.id === worldLocId) || locs[0] || null;
  if (loc) worldLocId = loc.id;
  const ring = esc(reg.color || "#38bdf8"), bg = mode === "atla" ? "#28362a" : "#152538";

  el.innerHTML = `
    <div class="avt-sec">
      <div class="avt-row-btw">
        <button type="button" class="avt-btn avt-btn-ghost" id="avt-w-back">\u2190 Back</button>
        <div class="avt-row"><button type="button" class="avt-btn avt-btn-xs avt-btn-ghost" id="avt-ed-cur-reg">Edit Region</button><button type="button" class="avt-btn avt-btn-xs avt-btn-pri" id="avt-add-loc">+ Location</button></div>
      </div>
      <div class="avt-card avt-mt-sm">
        <div class="avt-c-title"><span class="avt-dot" style="background:${ring}"></span>${esc(reg.name)}${reg.unverified ? ` <span class="avt-tag avt-tag-w">unverified</span>` : ""}</div>
        <div class="avt-muted">${esc(reg.description || "")}</div>
      </div>
      <div class="avt-map-box avt-mt-sm">
        <svg class="avt-map-svg" viewBox="0 0 100 100">
          <rect width="100" height="100" rx="6" fill="${bg}"/>
          <circle cx="50" cy="50" r="40" fill="none" stroke="${ring}" stroke-width=".4" opacity=".3" stroke-dasharray="3 2"/>
          <path d="M10,50 Q35,38 50,50 T90,50" fill="none" stroke="${ring}" stroke-width=".4" opacity=".25"/>
          ${locs.map((l) => `
            <g class="avt-map-nd" data-loc="${esc(l.id)}">
              ${cur?.locationId === l.id ? `<circle cx="${l.x}" cy="${l.y}" r="5.5" fill="none" stroke="#facc15" stroke-width=".9" stroke-dasharray="2 1"/>` : ""}
              <circle cx="${l.x}" cy="${l.y}" r="${loc?.id === l.id ? 4.4 : 3.5}" fill="${loc?.id === l.id ? "#fff" : ring}" stroke="#0f172a" stroke-width=".8"/>
              <text x="${l.x}" y="${l.y > 82 ? l.y - 5.5 : l.y + 7}" text-anchor="middle" class="avt-map-lbl">${esc(l.name)}</text>
            </g>`).join("")}
        </svg>
      </div>
    </div>
    ${loc ? `
      <div class="avt-sec"><div class="avt-card avt-stack">
        <div class="avt-row-btw"><div class="avt-c-title">${esc(loc.name)}${loc.unverified ? ` <span class="avt-tag avt-tag-w">unverified</span>` : ""}${cur?.locationId === loc.id ? ` <span class="avt-tag avt-tag-a">Here</span>` : ""}</div><button type="button" class="avt-btn avt-btn-xs avt-btn-ghost" id="avt-ed-loc">Edit</button></div>
        <div class="avt-muted">${esc(loc.description || "")}</div>
        <button type="button" class="avt-btn avt-btn-pri avt-w100" id="avt-travel">TRAVEL TO ${esc(loc.name.toUpperCase())}</button>
      </div></div>` : ""}
    <div class="avt-sec"><div class="avt-chips">${locs.map((l) => `<button type="button" class="avt-chip ${loc?.id === l.id ? "avt-act" : ""}" data-sloc="${esc(l.id)}">${esc(l.name)}</button>`).join("")}</div></div>`;

  el.querySelector("#avt-w-back").onclick = () => { worldRegionId = worldLocId = null; renderWorldTab(); };
  el.querySelector("#avt-ed-cur-reg").onclick = () => openMapModal("region", reg.id);
  el.querySelector("#avt-add-loc").onclick = () => openMapModal("location", reg.id);
  el.querySelector("#avt-ed-loc")?.addEventListener("click", () => openMapModal("location", reg.id, loc.id));
  el.querySelectorAll("[data-loc]").forEach((g) => (g.onclick = () => { worldLocId = g.dataset.loc; renderWorldTab(); }));
  el.querySelectorAll("[data-sloc]").forEach((b) => (b.onclick = () => { worldLocId = b.dataset.sloc; renderWorldTab(); }));
  el.querySelector("#avt-travel")?.addEventListener("click", async () => {
    p.currentLocation = { regionId: reg.id, locationId: loc.id, regionName: reg.name, locationName: loc.name };
    saveState(); updateHeaderMeta(); renderWorldTab(); closeHub();
    await dispatchTravel(`*${getUser()} has traveled to ${loc.name}, ${reg.name}.*`);
  });
}

// ============================================================================
// TAB 3: CAST (LOREBOOK SCANNER, FOLDERS, EDITOR, ABILITIES, RELATIONSHIPS)
// ============================================================================
async function getLorebooks() {
  const s = new Set();
  try {
    try { (await import("../../../world-info.js")).world_names?.forEach((n) => n && s.add(n)); } catch (_) {}
    document.querySelectorAll("#world_info option").forEach((o) => { const t = o.textContent?.trim(); if (t && t !== "None") s.add(t); });
    if (!s.size) {
      const r = await fetch("/api/settings/get", { method: "POST", headers: getHeaders(), body: "{}" });
      if (r.ok) (await r.json())?.world_names?.forEach((n) => n && s.add(n));
    }
  } catch (e) { console.warn(LOG, "getLorebooks:", e); }
  return Array.from(s).sort();
}

async function getLoreEntries(book) {
  try {
    try {
      const wi = await import("../../../world-info.js");
      if (wi.loadWorldInfo) { const d = await wi.loadWorldInfo(book); if (d?.entries) return Object.values(d.entries); }
    } catch (_) {}
    const r = await fetch("/api/worldinfo/get", { method: "POST", headers: getHeaders(), body: JSON.stringify({ name: book }) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json();
    return j?.entries ? Object.values(j.entries) : [];
  } catch (e) { showToast(`Lorebook error: ${e.message}`, "error"); return []; }
}

function openAbilityModal(ab, onSave) {
  const cur = ab || { id: uid("ab"), name: "", type: "Attack", elementBranch: "Other", stage: "Basic", howItWorks: "", visual: "", power: 5 };
  const branches = [...getProf().elements.map((e) => e.name), "Other"];
  const customStg = !AB_STAGES.includes(cur.stage);
  const m = document.createElement("div");
  m.className = "avt-modal-bg"; m.setAttribute("data-avt-mode", getMode());
  m.innerHTML = `
    <div class="avt-modal">
      <div class="avt-m-head"><div class="avt-m-title">${ab ? "Edit" : "Add"} Ability</div><button type="button" class="avt-ico-btn avt-x">\u2715</button></div>
      <div class="avt-m-body avt-stack">
        <label class="avt-field"><span class="avt-lbl">Name</span><input type="text" class="avt-inp" id="avt-ab-n" value="${esc(cur.name)}"/></label>
        <div class="avt-grid-2">
          <label class="avt-field"><span class="avt-lbl">Type</span><select class="avt-sel" id="avt-ab-t">${AB_TYPES.map((t) => `<option ${cur.type === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>
          <label class="avt-field"><span class="avt-lbl">Element / Branch</span><select class="avt-sel" id="avt-ab-b">${branches.map((b) => `<option ${cur.elementBranch === b ? "selected" : ""}>${esc(b)}</option>`).join("")}</select></label>
        </div>
        <div class="avt-grid-2">
          <label class="avt-field"><span class="avt-lbl">Stage / Form</span><select class="avt-sel" id="avt-ab-s">${AB_STAGES.map((s) => `<option ${cur.stage === s ? "selected" : ""}>${s}</option>`).join("")}<option value="__c__" ${customStg ? "selected" : ""}>Custom...</option></select></label>
          <label class="avt-field"><span class="avt-lbl">Power (1–10)</span><input type="number" class="avt-inp" id="avt-ab-p" min="1" max="10" value="${cur.power ?? 5}"/></label>
        </div>
        <label class="avt-field ${customStg ? "" : "avt-hide"}" id="avt-ab-cw"><span class="avt-lbl">Custom Stage</span><input type="text" class="avt-inp" id="avt-ab-cs" value="${esc(customStg ? cur.stage : "")}"/></label>
        <label class="avt-field"><span class="avt-lbl">How It Works (mechanics, limits, costs, drawbacks)</span><textarea class="avt-ta" id="avt-ab-h" rows="3">${esc(cur.howItWorks)}</textarea></label>
        <label class="avt-field"><span class="avt-lbl">Visual Description</span><textarea class="avt-ta" id="avt-ab-v" rows="2">${esc(cur.visual)}</textarea></label>
      </div>
      <div class="avt-m-foot"><button type="button" class="avt-btn avt-btn-ghost avt-x">Cancel</button><button type="button" class="avt-btn avt-btn-pri" id="avt-ab-sv">Save</button></div>
    </div>`;
  m.querySelectorAll(".avt-x").forEach((b) => (b.onclick = () => m.remove()));
  const sel = m.querySelector("#avt-ab-s");
  sel.onchange = () => m.querySelector("#avt-ab-cw").classList.toggle("avt-hide", sel.value !== "__c__");
  m.querySelector("#avt-ab-sv").onclick = () => {
    const name = m.querySelector("#avt-ab-n").value.trim(); if (!name) return showToast("Name required.", "error");
    onSave({
      id: cur.id, name,
      type: m.querySelector("#avt-ab-t").value,
      elementBranch: m.querySelector("#avt-ab-b").value,
      stage: sel.value === "__c__" ? m.querySelector("#avt-ab-cs").value.trim() || "Custom" : sel.value,
      howItWorks: m.querySelector("#avt-ab-h").value.trim(),
      visual: m.querySelector("#avt-ab-v").value.trim(),
      power: clamp(+m.querySelector("#avt-ab-p").value || 5, 1, 10),
    });
    m.remove();
  };
  document.body.appendChild(m);
}

function renderCastEditor(panel, ch) {
  const p = getProf(), ranks = MODE_RANKS[getMode()] || [];
  let abFilter = "All";
  const draw = () => {
    const rel = ch.relationship;
    const abs = (ch.abilities || []).filter((a) => abFilter === "All" || a.type === abFilter);
    panel.innerHTML = `
      <div class="avt-sec">
        <div class="avt-row-btw"><button type="button" class="avt-btn avt-btn-ghost" id="avt-ce-bk">\u2190 Back</button><button type="button" class="avt-btn avt-btn-dng avt-btn-sm" id="avt-ce-del">Delete</button></div>
        <div class="avt-card avt-stack avt-mt-sm">
          <div class="avt-row">
            <img class="avt-av-lg" src="${ch.avatar || fallbackAvatar(ch.name, ch.color)}" alt=""/>
            <div class="avt-stack avt-f1">
              <label class="avt-btn avt-btn-sec avt-btn-sm avt-file-btn">Upload Portrait (128\u00d7128)<input type="file" accept="image/*" id="avt-ce-file" class="avt-hide"/></label>
              ${ch.avatar ? `<button type="button" class="avt-btn avt-btn-ghost avt-btn-xs" id="avt-ce-clr-av">Remove Portrait</button>` : ""}
            </div>
          </div>
          <label class="avt-field"><span class="avt-lbl">Name</span><input type="text" class="avt-inp" id="avt-ce-nm" value="${esc(ch.name)}"/></label>
          <label class="avt-field"><span class="avt-lbl">Aliases (comma-separated)</span><input type="text" class="avt-inp" id="avt-ce-al" value="${esc((ch.aliases || []).join(", "))}"/></label>
          <div class="avt-grid-2">
            <label class="avt-field"><span class="avt-lbl">Folder</span><select class="avt-sel" id="avt-ce-fld"><option value="">(None)</option>${p.folders.map((f) => `<option value="${esc(f)}" ${ch.folder === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></label>
            <label class="avt-field"><span class="avt-lbl">Race / Type</span><select class="avt-sel" id="avt-ce-rc">${RACES.map((r) => `<option ${ch.race === r ? "selected" : ""}>${r}</option>`).join("")}</select></label>
          </div>
          <label class="avt-field ${ch.race === "Hybrid/Other" ? "" : "avt-hide"}" id="avt-ce-rcw"><span class="avt-lbl">Custom Race</span><input type="text" class="avt-inp" id="avt-ce-crc" value="${esc(ch.customRace || "")}"/></label>
          <label class="avt-field"><span class="avt-lbl">Rank / Role</span><input type="text" class="avt-inp" id="avt-ce-rk" value="${esc(ch.rank || "")}"/>
            <div class="avt-chips avt-mt-xs">${ranks.slice(0, 6).map((r) => `<button type="button" class="avt-chip avt-rk-p" data-r="${esc(r)}">${esc(r)}</button>`).join("")}</div>
          </label>
          <div class="avt-field"><span class="avt-lbl">Bending Elements</span><div class="avt-chips">${CAST_ELS.map((e) => `<button type="button" class="avt-chip ${(ch.elements || []).includes(e) ? "avt-act" : ""}" data-el="${e}">${e}</button>`).join("")}</div></div>
          <label class="avt-field"><span class="avt-lbl">Description &amp; Notes</span><textarea class="avt-ta" id="avt-ce-ds" rows="3">${esc(ch.description || "")}</textarea></label>
          <div class="avt-field"><span class="avt-lbl">Chat Colour</span><div id="avt-ce-wh"></div></div>
        </div>
      </div>

      <div class="avt-sec">
        <div class="avt-row-btw"><div class="avt-sec-t">Relationship w/ ${esc(getUser())}</div>${rel.prev ? `<button type="button" class="avt-btn avt-btn-xs avt-btn-sec" id="avt-ce-undo">Undo</button>` : ""}</div>
        <div class="avt-card avt-stack">
          <div class="avt-grid-2">
            <label class="avt-field"><span class="avt-lbl">Status</span><select class="avt-sel" id="avt-ce-rst">${REL_STATUSES.map((s) => `<option ${rel.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>
            <label class="avt-field"><span class="avt-lbl">Intensity (<span id="avt-ce-ri-v">${rel.intensity}</span>/100)</span><input type="range" class="avt-rng" id="avt-ce-ri" min="0" max="100" value="${rel.intensity}"/></label>
          </div>
          <label class="avt-field ${rel.status === "Custom" ? "" : "avt-hide"}" id="avt-ce-rcst-w"><span class="avt-lbl">Custom Status</span><input type="text" class="avt-inp" id="avt-ce-rcst" value="${esc(rel.customStatus || "")}"/></label>
          <label class="avt-field"><span class="avt-lbl">Relationship Notes</span><textarea class="avt-ta" id="avt-ce-rn" rows="2">${esc(rel.notes || "")}</textarea></label>
          <label class="avt-tog"><span>Lock relationship</span><input type="checkbox" class="avt-sw" id="avt-ce-rlk" ${rel.locked ? "checked" : ""}/></label>
        </div>
      </div>

      <div class="avt-sec">
        <div class="avt-row-btw"><div class="avt-sec-t">Abilities (${(ch.abilities || []).length})</div><button type="button" class="avt-btn avt-btn-xs avt-btn-pri" id="avt-ce-addab">+ Ability</button></div>
        <div class="avt-chips avt-mb-xs">${["All", ...AB_TYPES].map((t) => `<button type="button" class="avt-chip ${abFilter === t ? "avt-act" : ""}" data-abf="${t}">${t}</button>`).join("")}</div>
        <div class="avt-stack">
          ${abs.length ? abs.map((a) => `
            <div class="avt-card avt-stack">
              <div class="avt-row-btw">
                <div class="avt-c-title"><span class="avt-ab-tag avt-ab-${a.type.toLowerCase()}">${esc(a.type)}</span>${esc(a.name)}</div>
                <div class="avt-row"><button type="button" class="avt-btn avt-btn-xs avt-btn-ghost avt-eab" data-id="${esc(a.id)}">Edit</button><button type="button" class="avt-btn avt-btn-xs avt-btn-dng avt-dab" data-id="${esc(a.id)}">\u2715</button></div>
              </div>
              <div class="avt-muted">${esc(a.elementBranch || "Other")} \u2022 ${esc(a.stage || "Basic")} \u2022 Power ${a.power ?? 5}/10</div>
              ${a.howItWorks ? `<div class="avt-sm"><b>How:</b> ${esc(a.howItWorks)}</div>` : ""}
              ${a.visual ? `<div class="avt-sm"><b>Visual:</b> ${esc(a.visual)}</div>` : ""}
            </div>`).join("") : `<div class="avt-muted">No abilities match.</div>`}
        </div>
      </div>`;

    panel.querySelector("#avt-ce-bk").onclick = () => { castEditId = null; renderCastTab(); };
    panel.querySelector("#avt-ce-del").onclick = () => showConfirm("Delete Character", `Remove ${ch.name}?`, () => { p.cast = p.cast.filter((x) => x.id !== ch.id); castEditId = null; saveState(); renderCastTab(); });
    panel.querySelector("#avt-ce-file").onchange = async (e) => { const f = e.target.files?.[0]; if (!f) return; try { ch.avatar = await compressImg(f, 128); saveState(); draw(); } catch (err) { showToast(err.message, "error"); } };
    panel.querySelector("#avt-ce-clr-av")?.addEventListener("click", () => { ch.avatar = ""; saveState(); draw(); });
    panel.querySelector("#avt-ce-nm").oninput = (e) => { ch.name = e.target.value; saveState(); };
    panel.querySelector("#avt-ce-al").onchange = (e) => { ch.aliases = e.target.value.split(",").map((s) => s.trim()).filter(Boolean); saveState(); };
    panel.querySelector("#avt-ce-fld").onchange = (e) => { ch.folder = e.target.value; saveState(); };
    panel.querySelector("#avt-ce-rc").onchange = (e) => { ch.race = e.target.value; panel.querySelector("#avt-ce-rcw").classList.toggle("avt-hide", ch.race !== "Hybrid/Other"); saveState(); };
    panel.querySelector("#avt-ce-crc").oninput = (e) => { ch.customRace = e.target.value; saveState(); };
    const rk = panel.querySelector("#avt-ce-rk");
    rk.oninput = () => { ch.rank = rk.value; saveState(); };
    panel.querySelectorAll(".avt-rk-p").forEach((b) => (b.onclick = () => { ch.rank = rk.value = b.dataset.r; saveState(); }));
    panel.querySelectorAll("[data-el]").forEach((b) => (b.onclick = () => {
      const el = b.dataset.el, i = ch.elements.indexOf(el);
      if (i >= 0) ch.elements.splice(i, 1); else ch.elements.push(el);
      saveState(); draw();
    }));
    panel.querySelector("#avt-ce-ds").oninput = debounce((e) => { ch.description = e.target.value; saveState(); }, 250);
    mountRgbWheel(panel.querySelector("#avt-ce-wh"), ch.color, debounce((hx) => { ch.color = hx; saveState(); }, 100));

    const snapRel = () => { const s = clone(ch.relationship); delete s.prev; ch.relationship.prev = s; };
    panel.querySelector("#avt-ce-rst").onchange = (e) => { snapRel(); ch.relationship.status = e.target.value; panel.querySelector("#avt-ce-rcst-w").classList.toggle("avt-hide", ch.relationship.status !== "Custom"); saveState(); };
    panel.querySelector("#avt-ce-rcst").oninput = (e) => { ch.relationship.customStatus = e.target.value; saveState(); };
    panel.querySelector("#avt-ce-ri").oninput = (e) => { panel.querySelector("#avt-ce-ri-v").textContent = e.target.value; };
    panel.querySelector("#avt-ce-ri").onchange = (e) => { snapRel(); ch.relationship.intensity = +e.target.value; saveState(); draw(); };
    panel.querySelector("#avt-ce-rn").oninput = debounce((e) => { ch.relationship.notes = e.target.value; saveState(); }, 250);
    panel.querySelector("#avt-ce-rlk").onchange = (e) => { ch.relationship.locked = e.target.checked; saveState(); };
    panel.querySelector("#avt-ce-undo")?.addEventListener("click", () => { if (ch.relationship.prev) { ch.relationship = { ...ch.relationship.prev, prev: null }; saveState(); draw(); } });

    panel.querySelectorAll("[data-abf]").forEach((b) => (b.onclick = () => { abFilter = b.dataset.abf; draw(); }));
    panel.querySelector("#avt-ce-addab").onclick = () => openAbilityModal(null, (nab) => { ch.abilities.push(nab); saveState(); draw(); });
    panel.querySelectorAll(".avt-eab").forEach((b) => (b.onclick = () => {
      const idx = ch.abilities.findIndex((x) => x.id === b.dataset.id);
      if (idx >= 0) openAbilityModal(ch.abilities[idx], (upd) => { ch.abilities[idx] = upd; saveState(); draw(); });
    }));
    panel.querySelectorAll(".avt-dab").forEach((b) => (b.onclick = () => { ch.abilities = ch.abilities.filter((x) => x.id !== b.dataset.id); saveState(); draw(); }));
  };
  draw();
}

async function renderCastTab() {
  const el = document.getElementById("avt-p-cast");
  if (!el) return;
  const p = getProf();
  if (castEditId) {
    const ch = p.cast.find((c) => c.id === castEditId);
    if (ch) return renderCastEditor(el, ch);
    castEditId = null;
  }

  const q = castSearch.trim().toLowerCase();
  const filtered = p.cast.filter((c) => {
    if (castFolder !== "All" && c.folder !== castFolder) return false;
    if (!q) return true;
    return [c.name, c.rank, c.race, c.customRace, c.folder, ...(c.elements || []), ...(c.aliases || [])].join(" ").toLowerCase().includes(q);
  });

  el.innerHTML = `
    <div class="avt-sec">
      <div class="avt-row-btw"><div class="avt-sec-t">Cast (${p.cast.length})</div><button type="button" class="avt-btn avt-btn-xs avt-btn-pri" id="avt-c-add">+ New Character</button></div>
      <div class="avt-card avt-stack">
        <div class="avt-lbl">Scan Lorebook (World Info)</div>
        <div class="avt-row">
          <select class="avt-sel avt-f1" id="avt-lb-sel"><option value="">Loading lorebooks...</option></select>
          <button type="button" class="avt-btn avt-btn-sec avt-btn-sm" id="avt-lb-scan">Scan</button>
          <button type="button" class="avt-btn avt-btn-dng avt-btn-sm avt-hide" id="avt-lb-stop">Stop</button>
        </div>
        <div class="avt-muted" id="avt-lb-prog">Creates cast cards via quiet JSON AI calls; skips duplicates.</div>
      </div>
    </div>

    <div class="avt-sec">
      <input type="search" class="avt-inp" id="avt-c-search" placeholder="Search name, rank, race, element, folder..." value="${esc(castSearch)}"/>
      <div class="avt-row-btw avt-mt-sm">
        <div class="avt-chips avt-f1">
          <button type="button" class="avt-chip ${castFolder === "All" ? "avt-act" : ""}" data-cf="All">All</button>
          ${p.folders.map((f) => `<button type="button" class="avt-chip ${castFolder === f ? "avt-act" : ""}" data-cf="${esc(f)}">${esc(f)}</button>`).join("")}
        </div>
        <button type="button" class="avt-btn avt-btn-xs avt-btn-ghost" id="avt-fld-mgr">Folders</button>
      </div>
    </div>

    <div class="avt-sec avt-stack">
      ${filtered.length ? filtered.map((c) => {
        const rel = c.relationship.status === "Custom" ? c.relationship.customStatus || "Custom" : c.relationship.status;
        return `
          <div class="avt-card avt-cast-row" data-cid="${esc(c.id)}">
            <img class="avt-av-md" src="${c.avatar || fallbackAvatar(c.name, c.color)}" alt=""/>
            <div class="avt-f1">
              <div class="avt-c-title"><span class="avt-dot" style="background:${esc(c.color)}"></span>${esc(c.name)}</div>
              <div class="avt-muted">${esc(c.rank || c.race)} \u2022 ${esc((c.elements || []).join("/") || "No element")}</div>
              <div class="avt-sm">${esc(rel)} (${c.relationship.intensity}/100) ${c.relationship.locked ? "\uD83D\uDD12" : ""} \u2022 ${c.abilities.length} abilities</div>
            </div>
          </div>`;
      }).join("") : `<div class="avt-muted">No matching characters.</div>`}
    </div>`;

  // Populate lorebooks asynchronously
  getLorebooks().then((books) => {
    const sel = el.querySelector("#avt-lb-sel");
    if (!sel) return;
    sel.innerHTML = books.length ? books.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join("") : `<option value="">No lorebooks found</option>`;
  });

  el.querySelector("#avt-lb-scan").onclick = async () => {
    const book = el.querySelector("#avt-lb-sel").value;
    if (!book) return showToast("Select a lorebook.", "error");
    const entries = (await getLoreEntries(book)).filter((x) => !x.disable && x.content?.trim().length > 10);
    if (!entries.length) return showToast("No enabled entries in lorebook.", "info");
    loreScanAbort = false;
    const stopBtn = el.querySelector("#avt-lb-stop"), prog = el.querySelector("#avt-lb-prog");
    stopBtn.classList.remove("avt-hide");
    let added = 0;
    const pal = ["#38bdf8", "#ef4444", "#22c55e", "#eab308", "#c084fc", "#fb923c"];
    for (let i = 0; i < entries.length; i++) {
      if (loreScanAbort) { prog.textContent = `Stopped (${added} added).`; break; }
      prog.textContent = `Scanning ${i + 1}/${entries.length}...`;
      try {
        const e = entries[i];
        const raw = await callQuietAI(
          `Extract a character from this Avatar lorebook entry ONLY if it's a named character (else {"skip":true}). Reply ONLY valid JSON:\n` +
          `Keys: ${(e.key || []).join(", ")}\nContent:\n${e.content.slice(0, 1700)}\n` +
          `Schema: {"skip":false,"name":"","aliases":[],"description":"","rank":"","race":"Human|Air Nomad|Water Tribe|Earth Kingdom|Fire Nation|Nonbender|Spirit|Avatar|Hybrid/Other","elements":["Water"],"abilities":[{"name":"","type":"Attack|Passive|Special|Buff|Debuff","elementBranch":"Water","stage":"Basic","howItWorks":"","visual":"","power":5}]}`
        );
        const d = extractJson(raw);
        if (!d || d.skip || !d.name || findCastLoose(d.name, p.cast)) continue;
        p.cast.push({
          id: uid("cast"), name: String(d.name).trim(),
          aliases: Array.isArray(d.aliases) ? d.aliases.map(String).filter(Boolean) : [],
          avatar: "", color: pal[p.cast.length % pal.length],
          folder: castFolder !== "All" ? castFolder : "",
          rank: String(d.rank || ""), race: RACES.includes(d.race) ? d.race : "Human", customRace: "",
          elements: Array.isArray(d.elements) ? d.elements.filter((x) => CAST_ELS.includes(x)) : [],
          description: String(d.description || ""),
          relationship: { status: "Stranger", customStatus: "", intensity: 25, notes: "", locked: false, prev: null },
          abilities: Array.isArray(d.abilities) ? d.abilities.map((a) => ({
            id: uid("ab"), name: String(a.name || "Technique"), type: AB_TYPES.includes(a.type) ? a.type : "Special",
            elementBranch: String(a.elementBranch || "Other"), stage: String(a.stage || "Basic"),
            howItWorks: String(a.howItWorks || ""), visual: String(a.visual || ""), power: clamp(+a.power || 5, 1, 10),
          })) : [],
        });
        added++; saveState();
      } catch (err) { console.warn(LOG, "Lore entry scan err:", err); }
    }
    stopBtn.classList.add("avt-hide");
    if (!loreScanAbort) prog.textContent = `Done! Added ${added} character(s).`;
    renderCastTab();
  };
  el.querySelector("#avt-lb-stop").onclick = () => { loreScanAbort = true; };

  el.querySelector("#avt-c-add").onclick = () => {
    const nc = {
      id: uid("cast"), name: "New Character", aliases: [], avatar: "", color: "#38bdf8",
      folder: castFolder !== "All" ? castFolder : "", rank: "", race: "Human", customRace: "",
      elements: [], description: "", relationship: { status: "Stranger", customStatus: "", intensity: 25, notes: "", locked: false, prev: null }, abilities: [],
    };
    p.cast.push(nc); castEditId = nc.id; saveState(); renderCastTab();
  };
  const sIn = el.querySelector("#avt-c-search");
  sIn.oninput = () => { castSearch = sIn.value; const pos = sIn.selectionStart; renderCastTab(); const ns = el.querySelector("#avt-c-search"); if (ns) { ns.focus(); ns.setSelectionRange(pos, pos); } };
  el.querySelectorAll("[data-cf]").forEach((b) => (b.onclick = () => { castFolder = b.dataset.cf; renderCastTab(); }));
  el.querySelectorAll("[data-cid]").forEach((r) => (r.onclick = () => { castEditId = r.dataset.cid; renderCastTab(); }));
  el.querySelector("#avt-fld-mgr").onclick = () => openFolderModal();
}

function openFolderModal() {
  const p = getProf();
  const m = document.createElement("div");
  m.className = "avt-modal-bg"; m.setAttribute("data-avt-mode", getMode());
  const draw = () => {
    m.innerHTML = `
      <div class="avt-modal avt-modal-sm">
        <div class="avt-m-head"><div class="avt-m-title">Manage Folders</div><button type="button" class="avt-ico-btn avt-x">\u2715</button></div>
        <div class="avt-m-body avt-stack">
          <div class="avt-row"><input type="text" class="avt-inp avt-f1" id="avt-nf" placeholder="New folder name"/><button type="button" class="avt-btn avt-btn-pri avt-btn-sm" id="avt-nf-add">Add</button></div>
          ${p.folders.map((f, i) => `
            <div class="avt-row">
              <input type="text" class="avt-inp avt-f1 avt-rf" data-i="${i}" value="${esc(f)}"/>
              <button type="button" class="avt-btn avt-btn-dng avt-btn-xs avt-df" data-i="${i}">\u2715</button>
            </div>`).join("")}
        </div>
        <div class="avt-m-foot"><button type="button" class="avt-btn avt-btn-pri avt-x">Done</button></div>
      </div>`;
    m.querySelectorAll(".avt-x").forEach((b) => (b.onclick = () => { m.remove(); renderCastTab(); }));
    m.querySelector("#avt-nf-add").onclick = () => {
      const v = m.querySelector("#avt-nf").value.trim();
      if (v && !p.folders.includes(v)) { p.folders.push(v); saveState(); draw(); }
    };
    m.querySelectorAll(".avt-rf").forEach((inp) => (inp.onchange = () => {
      const i = +inp.dataset.i, old = p.folders[i], nw = inp.value.trim();
      if (!nw) return;
      p.folders[i] = nw;
      p.cast.forEach((c) => { if (c.folder === old) c.folder = nw; });
      if (castFolder === old) castFolder = nw;
      saveState();
    }));
    m.querySelectorAll(".avt-df").forEach((b) => (b.onclick = () => {
      const old = p.folders.splice(+b.dataset.i, 1)[0];
      p.cast.forEach((c) => { if (c.folder === old) c.folder = ""; });
      if (castFolder === old) castFolder = "All";
      saveState(); draw();
    }));
  };
  draw(); document.body.appendChild(m);
}

// ============================================================================
// TAB 4: PROGRESSION
// ============================================================================
function renderProgressionTab() {
  const el = document.getElementById("avt-p-progression");
  if (!el) return;
  const p = getProf(), pr = p.progression;
  const cur = pr.paths.find((x) => x.id === pr.activePathId) || pr.paths[0];
  if (!cur) return;
  pr.stageIndex = clamp(pr.stageIndex || 0, 0, Math.max(0, cur.stages.length - 1));
  const stgName = cur.stages[pr.stageIndex] || "Stage 1";

  el.innerHTML = `
    <div class="avt-sec">
      <div class="avt-sec-t">${esc(getUser())}'s Progression Path</div>
      <div class="avt-card avt-stack">
        <label class="avt-field"><span class="avt-lbl">Active Path</span>
          <select class="avt-sel" id="avt-pr-path">${pr.paths.map((x) => `<option value="${esc(x.id)}" ${x.id === cur.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>
        </label>
        <div class="avt-row-btw"><b>${esc(stgName)}</b><span class="avt-muted">${pr.stageProgress}%</span></div>
        <div class="avt-pbar"><div class="avt-pbar-fill" style="width:${pr.stageProgress}%"></div></div>
        <input type="range" class="avt-rng" id="avt-pr-rng" min="0" max="100" value="${pr.stageProgress}"/>
        <div class="avt-lbl">Stages (tap to select)</div>
        <div class="avt-chips">
          ${cur.stages.map((s, i) => `<button type="button" class="avt-chip ${i === pr.stageIndex ? "avt-act" : ""}" data-stg="${i}">${i + 1}. ${esc(s)}</button>`).join("")}
        </div>
      </div>
    </div>

    <div class="avt-sec">
      <div class="avt-row-btw"><div class="avt-sec-t">Custom Path Builder</div><button type="button" class="avt-btn avt-btn-xs avt-btn-pri" id="avt-pr-new">+ Path</button></div>
      <div class="avt-card avt-stack">
        <label class="avt-field"><span class="avt-lbl">Path Name</span><input type="text" class="avt-inp" id="avt-pr-nm" value="${esc(cur.name)}"/></label>
        <label class="avt-field"><span class="avt-lbl">Stages (comma-separated)</span><textarea class="avt-ta" id="avt-pr-stgs" rows="2">${esc(cur.stages.join(", "))}</textarea></label>
        ${pr.paths.length > 1 ? `<button type="button" class="avt-btn avt-btn-dng avt-btn-sm" id="avt-pr-del">Delete This Path</button>` : ""}
      </div>
    </div>`;

  el.querySelector("#avt-pr-path").onchange = (e) => { pr.activePathId = e.target.value; pr.stageIndex = 0; saveState(); renderProgressionTab(); };
  el.querySelector("#avt-pr-rng").oninput = (e) => { pr.stageProgress = +e.target.value; el.querySelector(".avt-pbar-fill").style.width = `${pr.stageProgress}%`; };
  el.querySelector("#avt-pr-rng").onchange = () => { saveState(); renderProgressionTab(); };
  el.querySelectorAll("[data-stg]").forEach((b) => (b.onclick = () => { pr.stageIndex = +b.dataset.stg; saveState(); renderProgressionTab(); }));
  el.querySelector("#avt-pr-nm").onchange = (e) => { cur.name = e.target.value.trim() || cur.name; saveState(); renderProgressionTab(); };
  el.querySelector("#avt-pr-stgs").onchange = (e) => {
    const arr = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
    if (arr.length) { cur.stages = arr; saveState(); renderProgressionTab(); }
  };
  el.querySelector("#avt-pr-new").onclick = () => {
    const np = { id: uid("path"), name: "Custom Path", stages: ["Initiate", "Adept", "Master"] };
    pr.paths.push(np); pr.activePathId = np.id; pr.stageIndex = 0; pr.stageProgress = 0; saveState(); renderProgressionTab();
  };
  el.querySelector("#avt-pr-del")?.addEventListener("click", () => {
    pr.paths = pr.paths.filter((x) => x.id !== cur.id);
    pr.activePathId = pr.paths[0].id; pr.stageIndex = 0; saveState(); renderProgressionTab();
  });
}

// ============================================================================
// TAB 5: ELEMENTS (666x666 RADIAL GRAPH + LIST + DETAIL SHEET)
// ============================================================================
function nodeIconSvg(id) {
  const icons = {
    energy: `<circle r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><circle r="2.5" fill="currentColor"/>`,
    air: `<path d="M-7,2 Q-2,-5 5,-2 Q8,0 5,3 Q1,5 -3,2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M-6,-3 Q1,-8 6,-5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>`,
    fire: `<path d="M0,-8 C4,-3 6,1 4,5 C2,8 -2,8 -4,5 C-6,1 -3,-2 0,-8 Z" fill="currentColor"/>`,
    water: `<path d="M0,-8 C4,-2 6,2 4,5 C2,8 -2,8 -4,5 C-6,2 -4,-2 0,-8 Z" fill="none" stroke="currentColor" stroke-width="1.8"/>`,
    earth: `<polygon points="0,-7 7,0 4,6 -4,6 -7,0" fill="none" stroke="currentColor" stroke-width="1.8"/>`,
    lightning: `<polyline points="2,-8 -3,0 2,0 -2,8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
    ice: `<path d="M0,-7 V7 M-6,-4 L6,4 M-6,4 L6,-4" stroke="currentColor" stroke-width="1.6"/>`,
    healing: `<path d="M0,-6 V6 M-6,0 H6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
    metal: `<polygon points="0,-7 6,-3 6,3 0,7 -6,3 -6,-3" fill="none" stroke="currentColor" stroke-width="1.8"/>`,
    plant: `<path d="M0,7 V-5 M0,1 Q6,-3 5,-6 M0,-1 Q-6,-4 -5,-7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    lava: `<path d="M-5,6 L-2,-5 L2,1 L5,-3 L6,6 Z" fill="currentColor"/>`,
  };
  return icons[id] || `<circle r="4.5" fill="currentColor" opacity=".85"/>`;
}

function setPrimaryElement(elName) {
  const p = getProf();
  p.primaryElement = elName;
  const target = p.elements.find((n) => n.name.toLowerCase() === elName.toLowerCase());
  if (target) target.progress = 100;
  saveState();
  renderElementsTab();
}

function openPrimaryPickerModal() {
  document.getElementById("avt-pri-pick")?.remove();
  const m = document.createElement("div");
  m.id = "avt-pri-pick";
  m.className = "avt-modal-bg"; m.setAttribute("data-avt-mode", getMode());
  m.innerHTML = `
    <div class="avt-modal avt-modal-sm">
      <div class="avt-m-head"><div class="avt-m-title">Choose Primary Element</div><button type="button" class="avt-ico-btn avt-x">\u2715</button></div>
      <div class="avt-m-body avt-stack">
        <div class="avt-muted">Your primary main element starts Unlocked (100%) with the Primary crown badge.</div>
        <div class="avt-grid-2">
          ${BASE_ELS.map((e) => `<button type="button" class="avt-btn avt-btn-sec avt-pick-el" data-e="${e}" style="border-color:${EL_COLOR[e.toLowerCase()]}">${e}</button>`).join("")}
        </div>
      </div>
    </div>`;
  m.querySelector(".avt-x").onclick = () => m.remove();
  m.querySelectorAll(".avt-pick-el").forEach((b) => (b.onclick = () => { m.remove(); setPrimaryElement(b.dataset.e); }));
  document.body.appendChild(m);
}

function openElementSheet(nodeId) {
  const p = getProf(), node = p.elements.find((n) => n.id === nodeId);
  if (!node) return;
  const m = document.createElement("div");
  m.className = "avt-modal-bg"; m.setAttribute("data-avt-mode", getMode());

  const draw = () => {
    const unmet = settings.ignorePrerequisites ? [] : unmetPrereqs(node, p.elements);
    const blocked = unmet.length > 0;
    const col = EL_COLOR[node.group] || "#38bdf8";
    const status = node.mastered ? "Mastered" : node.progress >= 100 ? "Unlocked" : node.progress > 0 ? `Learning (${node.progress}%)` : "Locked";
    const isPrim = p.primaryElement && p.primaryElement.toLowerCase() === node.name.toLowerCase();

    m.innerHTML = `
      <div class="avt-modal">
        <div class="avt-m-head">
          <div class="avt-m-title" style="color:${col}">${esc(node.name)} <span class="avt-tag">${status}</span></div>
          <button type="button" class="avt-ico-btn avt-x">\u2715</button>
        </div>
        <div class="avt-m-body avt-stack">
          <label class="avt-field"><span class="avt-lbl">Description (${esc(node.branch)})</span><textarea class="avt-ta" id="avt-nd-d" rows="2">${esc(node.description)}</textarea></label>
          ${blocked ? `<div class="avt-warn-box">Locked — Needs Unlocked: <b>${esc(unmet.map((u) => u.name).join(", "))}</b></div>` : ""}

          <div class="avt-card avt-stack">
            <div class="avt-row-btw"><span>Progress: <b>${node.progress}%</b></span>${node.isMain && !isPrim ? `<button type="button" class="avt-btn avt-btn-xs avt-btn-sec" id="avt-nd-prim">\uD83D\uDC51 Set as Primary</button>` : isPrim ? `<span class="avt-tag avt-tag-a">\uD83D\uDC51 Primary</span>` : ""}</div>
            <input type="range" class="avt-rng" id="avt-nd-rng" min="0" max="100" value="${node.progress}" ${blocked ? "disabled" : ""}/>
            <div class="avt-row">
              ${[-10, -1, 1, 10].map((d) => `<button type="button" class="avt-btn avt-btn-xs avt-btn-ghost avt-f1 avt-nd-step" data-d="${d}" ${blocked ? "disabled" : ""}>${d > 0 ? "+" + d : d}</button>`).join("")}
            </div>
            ${isUnlocked(node) ? `<label class="avt-tog"><span>\u2605 Mastered</span><input type="checkbox" class="avt-sw" id="avt-nd-mst" ${node.mastered ? "checked" : ""}/></label>` : ""}
          </div>

          <div class="avt-field">
            <span class="avt-lbl">Prerequisites (tap to toggle)</span>
            <div class="avt-chips">
              ${p.elements.filter((x) => x.id !== node.id).map((x) => `<button type="button" class="avt-chip ${node.prerequisites.includes(x.id) ? "avt-act" : ""}" data-prq="${esc(x.id)}">${esc(x.name)}</button>`).join("")}
            </div>
          </div>

          <label class="avt-field"><span class="avt-lbl">Notes</span><textarea class="avt-ta" id="avt-nd-nt" rows="2">${esc(node.notes || "")}</textarea></label>

          <div class="avt-row-btw"><span class="avt-lbl">Node Abilities (${node.abilities.length}) ${isUnlocked(node) ? "(Active)" : "(Planned)"}</span><button type="button" class="avt-btn avt-btn-xs avt-btn-pri" id="avt-nd-addab">+ Ability</button></div>
          <div class="avt-stack">
            ${node.abilities.length ? node.abilities.map((a) => `
              <div class="avt-card avt-stack">
                <div class="avt-row-btw">
                  <div class="avt-c-title"><span class="avt-ab-tag avt-ab-${a.type.toLowerCase()}">${esc(a.type)}</span>${esc(a.name)}</div>
                  <div class="avt-row"><button type="button" class="avt-btn avt-btn-xs avt-btn-ghost avt-neab" data-id="${esc(a.id)}">Edit</button><button type="button" class="avt-btn avt-btn-xs avt-btn-dng avt-ndab" data-id="${esc(a.id)}">\u2715</button></div>
                </div>
                ${a.howItWorks ? `<div class="avt-sm"><b>How:</b> ${esc(a.howItWorks)}</div>` : ""}
                ${a.visual ? `<div class="avt-sm"><b>Visual:</b> ${esc(a.visual)}</div>` : ""}
              </div>`).join("") : `<div class="avt-muted">No abilities yet.</div>`}
          </div>
        </div>
      </div>`;

    m.querySelector(".avt-x").onclick = () => { m.remove(); renderElementsTab(); };
    m.querySelector("#avt-nd-d").oninput = debounce((e) => { node.description = e.target.value; saveState(); }, 250);
    m.querySelector("#avt-nd-nt").oninput = debounce((e) => { node.notes = e.target.value; saveState(); }, 250);
    m.querySelector("#avt-nd-prim")?.addEventListener("click", () => { setPrimaryElement(node.name); draw(); });
    m.querySelector("#avt-nd-rng").oninput = (e) => { node.progress = +e.target.value; if (node.progress < 100) node.mastered = false; };
    m.querySelector("#avt-nd-rng").onchange = () => { saveState(); draw(); renderElementsTab(); };
    m.querySelectorAll(".avt-nd-step").forEach((b) => (b.onclick = () => {
      node.progress = clamp(node.progress + (+b.dataset.d), 0, 100);
      if (node.progress < 100) node.mastered = false;
      saveState(); draw(); renderElementsTab();
    }));
    m.querySelector("#avt-nd-mst")?.addEventListener("change", (e) => { node.mastered = e.target.checked; saveState(); draw(); renderElementsTab(); });
    m.querySelectorAll("[data-prq]").forEach((b) => (b.onclick = () => {
      const pid = b.dataset.prq, i = node.prerequisites.indexOf(pid);
      if (i >= 0) node.prerequisites.splice(i, 1); else node.prerequisites.push(pid);
      saveState(); draw();
    }));
    m.querySelector("#avt-nd-addab").onclick = () => openAbilityModal({ id: uid("ab"), name: "", type: "Attack", elementBranch: node.name, stage: "Basic", howItWorks: "", visual: "", power: 5 }, (nab) => {
      node.abilities.push(nab); saveState(); draw();
    });
    m.querySelectorAll(".avt-neab").forEach((b) => (b.onclick = () => {
      const i = node.abilities.findIndex((x) => x.id === b.dataset.id);
      if (i >= 0) openAbilityModal(node.abilities[i], (upd) => { node.abilities[i] = upd; saveState(); draw(); });
    }));
    m.querySelectorAll(".avt-ndab").forEach((b) => (b.onclick = () => { node.abilities = node.abilities.filter((x) => x.id !== b.dataset.id); saveState(); draw(); }));
  };
  draw();
  document.body.appendChild(m);
}

function renderElementsSvg(p) {
  const byId = new Map(p.elements.map((n) => [n.id, n]));
  const lines = [];
  const addLine = (a, b, col, dash = false) => {
    const na = byId.get(a), nb = byId.get(b);
    if (na && nb) lines.push(`<line x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}" stroke="${col}" stroke-width="2.2" opacity=".45" ${dash ? 'stroke-dasharray="4 3"' : ""}/>`);
  };
  [["energy", "air"], ["air", "enhanced_movement"], ["enhanced_movement", "levitation"], ["levitation", "freedom"]].forEach(([a, b]) => addLine(a, b, EL_COLOR.air));
  [["energy", "fire"], ["fire", "flame"], ["flame", "lightning"], ["lightning", "drive"]].forEach(([a, b]) => addLine(a, b, EL_COLOR.fire));
  [["energy", "water"], ["water", "ice"], ["ice", "healing"], ["healing", "change"]].forEach(([a, b]) => addLine(a, b, EL_COLOR.water));
  [["energy", "earth"], ["earth", "sand"], ["sand", "metal"], ["metal", "connection"]].forEach(([a, b]) => addLine(a, b, EL_COLOR.earth));
  [["fire", "heat"], ["air", "heat"], ["heat", "combustion"]].forEach(([a, b]) => addLine(a, b, EL_COLOR.fire_air, true));
  [["air", "vortex"], ["water", "vortex"], ["vortex", "cloud"]].forEach(([a, b]) => addLine(a, b, EL_COLOR.air_water, true));
  [["water", "plant"], ["earth", "plant"], ["plant", "blood"]].forEach(([a, b]) => addLine(a, b, EL_COLOR.water_earth, true));
  [["earth", "crystal"], ["fire", "crystal"], ["crystal", "lava"]].forEach(([a, b]) => addLine(a, b, EL_COLOR.earth_fire, true));

  const circ = 2 * Math.PI * 22;
  const nodesSvg = p.elements.map((n) => {
    const col = EL_COLOR[n.group] || "#38bdf8";
    const unl = n.progress >= 100, lrn = n.progress > 0 && n.progress < 100, lck = n.progress <= 0;
    const isPrim = p.primaryElement && p.primaryElement.toLowerCase() === n.name.toLowerCase();
    const dashOffset = circ * (1 - n.progress / 100);
    return `
      <g class="avt-el-nd ${lck ? "avt-el-lck" : ""}" data-nid="${esc(n.id)}" transform="translate(${n.x},${n.y})">
        ${unl ? `<circle r="24" fill="${col}" opacity=".22"/><circle r="22" fill="none" stroke="${col}" stroke-width="3"/>` : ""}
        <circle r="18" fill="${lck ? "#1e293b" : "#0f172a"}" stroke="${lck ? "#475569" : col}" stroke-width="2"/>
        ${lrn ? `<circle r="22" fill="none" stroke="${col}" stroke-width="3.2" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}" transform="rotate(-90)"/>` : ""}
        <g color="${lck ? "#64748b" : col}">${nodeIconSvg(n.id)}</g>
        ${lck ? `<circle cx="13" cy="-13" r="7" fill="#0f172a" stroke="#64748b" stroke-width="1.2"/><text x="13" y="-10" text-anchor="middle" font-size="8" fill="#cbd5e1">\uD83D\uDD12</text>` : ""}
        ${unl ? `<circle cx="14" cy="-14" r="7" fill="${col}"/><text x="14" y="-11" text-anchor="middle" font-size="9" font-weight="700" fill="#091018">\u2713</text>` : ""}
        ${n.mastered ? `<text x="-15" y="-11" text-anchor="middle" font-size="12" fill="#facc15">\u2605</text>` : ""}
        ${isPrim ? `<text x="0" y="-23" text-anchor="middle" font-size="12">\uD83D\uDC51</text>` : ""}
        <text y="29" text-anchor="middle" class="avt-el-lbl">${esc(n.name)}</text>
      </g>`;
  }).join("");

  return `
    <svg class="avt-el-svg" viewBox="0 0 666 666" id="avt-el-svg">
      <g id="avt-el-vp" transform="translate(${graphXform.x},${graphXform.y}) scale(${graphXform.scale})">
        <circle cx="333" cy="335" r="158" fill="none" stroke="currentColor" stroke-width="1" opacity=".14"/>
        <circle cx="333" cy="335" r="236" fill="none" stroke="currentColor" stroke-width="1" opacity=".1"/>
        ${lines.join("")}
        ${nodesSvg}
      </g>
    </svg>`;
}

function attachGraphPanZoom(wrap) {
  const vp = wrap.querySelector("#avt-el-vp");
  if (!vp) return;
  const apply = () => vp.setAttribute("transform", `translate(${graphXform.x},${graphXform.y}) scale(${graphXform.scale})`);
  let pts = new Map(), drag = false, moved = false, lx = 0, ly = 0, lastPinch = 0, lastTap = 0;

  wrap.onpointerdown = (e) => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { drag = true; moved = false; lx = e.clientX; ly = e.clientY; }
    else if (pts.size === 2) {
      const [a, b] = Array.from(pts.values());
      lastPinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };
  wrap.onpointermove = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      const [a, b] = Array.from(pts.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinch > 0) {
        graphXform.scale = clamp(graphXform.scale * (dist / lastPinch), 0.7, 2.8);
        apply();
      }
      lastPinch = dist; moved = true;
    } else if (drag && pts.size === 1) {
      const dx = e.clientX - lx, dy = e.clientY - ly;
      if (Math.hypot(dx, dy) > 5) moved = true;
      if (moved) {
        const rect = wrap.getBoundingClientRect();
        const k = 666 / Math.max(200, rect.width);
        graphXform.x += dx * k; graphXform.y += dy * k;
        lx = e.clientX; ly = e.clientY; apply();
      }
    }
  };
  wrap.onpointerup = wrap.onpointercancel = (e) => {
    pts.delete(e.pointerId);
    if (pts.size < 2) lastPinch = 0;
    if (pts.size === 0) {
      if (!moved) {
        const nd = e.target.closest("[data-nid]");
        if (nd) openElementSheet(nd.dataset.nid);
        else {
          const now = Date.now();
          if (now - lastTap < 300) { graphXform = { scale: 1, x: 0, y: 0 }; apply(); }
          lastTap = now;
        }
      }
      drag = false;
    }
  };
}

function renderElementsTab() {
  const el = document.getElementById("avt-p-elements");
  if (!el) return;
  const p = getProf(), mode = getMode();
  const unlCount = p.elements.filter(isUnlocked).length;
  const sugs = p.pendingElementSuggestions || [];

  el.innerHTML = `
    <div class="avt-sec">
      <div class="avt-row-btw">
        <div class="avt-sec-t">Unlocked ${unlCount}/25 \u2022 Primary: ${esc(p.primaryElement || "Unset")}</div>
        <button type="button" class="avt-btn avt-btn-xs avt-btn-sec" id="avt-el-pri">${p.primaryElement ? "Change Primary" : "Pick Primary"}</button>
      </div>
      <div class="avt-card avt-stack avt-mt-xs">
        <div class="avt-row-btw">
          <div class="avt-chips">
            <button type="button" class="avt-chip ${elView === "graph" ? "avt-act" : ""}" data-ev="graph">Graph</button>
            <button type="button" class="avt-chip ${elView === "list" ? "avt-act" : ""}" data-ev="list">List</button>
          </div>
          <label class="avt-row avt-sm"><input type="checkbox" class="avt-sw" id="avt-el-av" ${p.isAvatar ? "checked" : ""}/> Avatar</label>
        </div>
        ${p.isAvatar ? `<div class="avt-banner">Recommended Avatar Order: <b>${AVATAR_ORDER[mode]}</b></div>` : ""}
        <div class="avt-legend">
          <span>\uD83D\uDD12 Locked</span><span>\u25D4 Learning</span><span>\u2713 Unlocked</span><span>\u2605 Mastered</span><span>\uD83D\uDC51 Primary</span>
        </div>
      </div>
    </div>

    ${sugs.length ? `
      <div class="avt-sec avt-stack">
        <div class="avt-sec-t">AI Element Progress Suggestions</div>
        ${sugs.map((s) => `
          <div class="avt-card avt-row-btw">
            <div class="avt-f1"><b>${esc(s.nodeName)} (${s.delta >= 0 ? "+" + s.delta : s.delta}%)</b><div class="avt-muted">${esc(s.reason)}</div></div>
            <div class="avt-row">
              <button type="button" class="avt-btn avt-btn-xs avt-btn-pri avt-sg-ok" data-id="${esc(s.id)}">Confirm</button>
              <button type="button" class="avt-btn avt-btn-xs avt-btn-ghost avt-sg-no" data-id="${esc(s.id)}">Dismiss</button>
            </div>
          </div>`).join("")}
      </div>` : ""}

    ${elView === "graph" ? `
      <div class="avt-sec">
        <div class="avt-row-btw avt-mb-xs">
          <span class="avt-muted">Pinch to zoom, drag to pan, double-tap to reset.</span>
          <div class="avt-row">
            <button type="button" class="avt-btn avt-btn-xs avt-btn-ghost" id="avt-z-out">\u2212</button>
            <button type="button" class="avt-btn avt-btn-xs avt-btn-ghost" id="avt-z-rst">1\u00d7</button>
            <button type="button" class="avt-btn avt-btn-xs avt-btn-ghost" id="avt-z-in">+</button>
          </div>
        </div>
        <div class="avt-el-wrap" id="avt-el-wrap">${renderElementsSvg(p)}</div>
      </div>` : `
      <div class="avt-sec avt-stack">
        ${["Core", "Air", "Fire", "Water", "Earth", "Fire/Air", "Air/Water", "Water/Earth", "Earth/Fire"].map((br) => {
          const items = p.elements.filter((n) => n.branch === br);
          return `
            <div class="avt-card avt-stack">
              <div class="avt-c-title">${esc(br)}</div>
              ${items.map((n) => {
                const isPrim = p.primaryElement?.toLowerCase() === n.name.toLowerCase();
                const st = n.mastered ? "\u2605 Mastered" : n.progress >= 100 ? "\u2713 Unlocked" : n.progress > 0 ? `${n.progress}%` : "\uD83D\uDD12 Locked";
                return `<div class="avt-el-lrow" data-nid="${esc(n.id)}"><span>${isPrim ? "\uD83D\uDC51 " : ""}${esc(n.name)}</span><span class="avt-muted">${st}</span></div>`;
              }).join("")}
            </div>`;
        }).join("")}
      </div>`}`;

  el.querySelector("#avt-el-pri").onclick = openPrimaryPickerModal;
  el.querySelectorAll("[data-ev]").forEach((b) => (b.onclick = () => { elView = b.dataset.ev; renderElementsTab(); }));
  el.querySelector("#avt-el-av").onchange = (e) => { p.isAvatar = e.target.checked; saveState(); renderElementsTab(); };

  el.querySelectorAll(".avt-sg-ok").forEach((b) => (b.onclick = () => {
    const idx = p.pendingElementSuggestions.findIndex((x) => x.id === b.dataset.id);
    if (idx < 0) return;
    const sg = p.pendingElementSuggestions[idx];
    const nd = p.elements.find((n) => n.id === sg.nodeId);
    if (nd) {
      const unmet = settings.ignorePrerequisites ? [] : unmetPrereqs(nd, p.elements);
      if (unmet.length) return showToast(`Prerequisites unmet: ${unmet.map((u) => u.name).join(", ")}`, "error");
      nd.progress = clamp(nd.progress + sg.delta, 0, 100);
    }
    p.pendingElementSuggestions.splice(idx, 1);
    saveState(); renderElementsTab();
  }));
  el.querySelectorAll(".avt-sg-no").forEach((b) => (b.onclick = () => {
    p.pendingElementSuggestions = p.pendingElementSuggestions.filter((x) => x.id !== b.dataset.id);
    saveState(); renderElementsTab();
  }));

  if (elView === "graph") {
    const wrap = el.querySelector("#avt-el-wrap");
    attachGraphPanZoom(wrap);
    const vp = wrap.querySelector("#avt-el-vp");
    el.querySelector("#avt-z-in").onclick = () => { graphXform.scale = clamp(graphXform.scale * 1.25, 0.7, 2.8); vp?.setAttribute("transform", `translate(${graphXform.x},${graphXform.y}) scale(${graphXform.scale})`); };
    el.querySelector("#avt-z-out").onclick = () => { graphXform.scale = clamp(graphXform.scale * 0.8, 0.7, 2.8); vp?.setAttribute("transform", `translate(${graphXform.x},${graphXform.y}) scale(${graphXform.scale})`); };
    el.querySelector("#avt-z-rst").onclick = () => { graphXform = { scale: 1, x: 0, y: 0 }; vp?.setAttribute("transform", `translate(0,0) scale(1)`); };
  } else {
    el.querySelectorAll("[data-nid]").forEach((r) => (r.onclick = () => openElementSheet(r.dataset.nid)));
  }

  // Prompt primary element on first open
  if (!p.primaryElement && activeTab === "elements" && overlayOpen && !document.getElementById("avt-pri-pick")) {
    openPrimaryPickerModal();
  }
}

// ============================================================================
// TAB 6: CODEX
// ============================================================================
function openCodexModal(entry = null) {
  const p = getProf(), cur = entry || { id: uid("cx"), category: CODEX_CATS[0], name: "", type: "", description: "", weaknesses: "", status: "Encountered", abilities: [] };
  const m = document.createElement("div");
  m.className = "avt-modal-bg"; m.setAttribute("data-avt-mode", getMode());
  const draw = () => {
    m.innerHTML = `
      <div class="avt-modal">
        <div class="avt-m-head"><div class="avt-m-title">${entry ? "Edit" : "New"} Codex Entry</div><button type="button" class="avt-ico-btn avt-x">\u2715</button></div>
        <div class="avt-m-body avt-stack">
          <label class="avt-field"><span class="avt-lbl">Name</span><input type="text" class="avt-inp" id="avt-cx-n" value="${esc(cur.name)}"/></label>
          <div class="avt-grid-2">
            <label class="avt-field"><span class="avt-lbl">Category</span><select class="avt-sel" id="avt-cx-c">${CODEX_CATS.map((c) => `<option ${cur.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
            <label class="avt-field"><span class="avt-lbl">Status</span><select class="avt-sel" id="avt-cx-s">${CODEX_STATS.map((s) => `<option ${cur.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>
          </div>
          <label class="avt-field"><span class="avt-lbl">Type / Subtype</span><input type="text" class="avt-inp" id="avt-cx-t" value="${esc(cur.type || "")}"/></label>
          <label class="avt-field"><span class="avt-lbl">Description</span><textarea class="avt-ta" id="avt-cx-d" rows="3">${esc(cur.description || "")}</textarea></label>
          <label class="avt-field"><span class="avt-lbl">Weaknesses</span><input type="text" class="avt-inp" id="avt-cx-w" value="${esc(cur.weaknesses || "")}"/></label>
          <div class="avt-row-btw"><span class="avt-lbl">Abilities (${cur.abilities.length})</span><button type="button" class="avt-btn avt-btn-xs avt-btn-pri" id="avt-cx-aab">+ Ability</button></div>
          ${cur.abilities.map((a) => `
            <div class="avt-card avt-row-btw">
              <span><span class="avt-ab-tag avt-ab-${a.type.toLowerCase()}">${esc(a.type)}</span> ${esc(a.name)}</span>
              <button type="button" class="avt-btn avt-btn-xs avt-btn-dng avt-cx-dab" data-id="${esc(a.id)}">\u2715</button>
            </div>`).join("")}
        </div>
        <div class="avt-m-foot">
          ${entry ? `<button type="button" class="avt-btn avt-btn-dng" id="avt-cx-del">Delete</button>` : ""}
          <button type="button" class="avt-btn avt-btn-ghost avt-x">Cancel</button>
          <button type="button" class="avt-btn avt-btn-pri" id="avt-cx-sv">Save</button>
        </div>
      </div>`;
    m.querySelectorAll(".avt-x").forEach((b) => (b.onclick = () => m.remove()));
    m.querySelector("#avt-cx-aab").onclick = () => openAbilityModal(null, (nab) => { cur.abilities.push(nab); draw(); });
    m.querySelectorAll(".avt-cx-dab").forEach((b) => (b.onclick = () => { cur.abilities = cur.abilities.filter((x) => x.id !== b.dataset.id); draw(); }));
    m.querySelector("#avt-cx-del")?.addEventListener("click", () => { p.codex = p.codex.filter((x) => x.id !== cur.id); m.remove(); saveState(); renderCodexTab(); });
    m.querySelector("#avt-cx-sv").onclick = () => {
      cur.name = m.querySelector("#avt-cx-n").value.trim(); if (!cur.name) return showToast("Name required.", "error");
      cur.category = m.querySelector("#avt-cx-c").value;
      cur.status = m.querySelector("#avt-cx-s").value;
      cur.type = m.querySelector("#avt-cx-t").value.trim();
      cur.description = m.querySelector("#avt-cx-d").value.trim();
      cur.weaknesses = m.querySelector("#avt-cx-w").value.trim();
      if (!entry) p.codex.push(cur);
      m.remove(); saveState(); renderCodexTab();
    };
  };
  draw(); document.body.appendChild(m);
}

function renderCodexTab() {
  const el = document.getElementById("avt-p-codex");
  if (!el) return;
  const p = getProf(), q = codexSearch.trim().toLowerCase();
  const list = (p.codex || []).filter((c) => {
    if (codexCat !== "All" && c.category !== codexCat) return false;
    return !q || `${c.name} ${c.type} ${c.description} ${c.status}`.toLowerCase().includes(q);
  });

  el.innerHTML = `
    <div class="avt-sec">
      <div class="avt-row-btw"><div class="avt-sec-t">Codex (${p.codex.length})</div>
        <div class="avt-row"><button type="button" class="avt-btn avt-btn-xs avt-btn-sec" id="avt-cx-ai">+ From Latest</button><button type="button" class="avt-btn avt-btn-xs avt-btn-pri" id="avt-cx-new">+ Entry</button></div>
      </div>
      <input type="search" class="avt-inp avt-mt-xs" id="avt-cx-q" placeholder="Search bestiary, spirits, scrolls, items..." value="${esc(codexSearch)}"/>
      <div class="avt-chips avt-mt-xs">${["All", ...CODEX_CATS].map((c) => `<button type="button" class="avt-chip ${codexCat === c ? "avt-act" : ""}" data-cc="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    </div>
    <div class="avt-sec avt-stack">
      ${list.length ? list.map((c) => `
        <div class="avt-card avt-stack avt-cx-card" data-id="${esc(c.id)}">
          <div class="avt-row-btw"><div class="avt-c-title">${esc(c.name)}</div><span class="avt-tag">${esc(c.status)}</span></div>
          <div class="avt-muted">${esc(c.category)}${c.type ? " \u2022 " + esc(c.type) : ""}</div>
          <div class="avt-sm">${esc(c.description)}</div>
          ${c.weaknesses ? `<div class="avt-sm"><b>Weaknesses:</b> ${esc(c.weaknesses)}</div>` : ""}
        </div>`).join("") : `<div class="avt-muted">No matching codex entries.</div>`}
    </div>`;

  el.querySelector("#avt-cx-new").onclick = () => openCodexModal();
  const qIn = el.querySelector("#avt-cx-q");
  qIn.oninput = () => { codexSearch = qIn.value; renderCodexTab(); };
  el.querySelectorAll("[data-cc]").forEach((b) => (b.onclick = () => { codexCat = b.dataset.cc; renderCodexTab(); }));
  el.querySelectorAll(".avt-cx-card").forEach((c) => (c.onclick = () => openCodexModal(p.codex.find((x) => x.id === c.dataset.id))));
  el.querySelector("#avt-cx-ai").onclick = async () => {
    try {
      const chatArr = Array.isArray(getCtx().chat) ? getCtx().chat : [];
      const latest = chatArr[chatArr.length - 1];
      if (!latest?.mes) return showToast("No message to extract from.", "info");
      showToast("Extracting codex entry...", "info");
      const raw = await callQuietAI(
        `Extract ONE notable Spirit, Creature, Technique/Scroll, or Item/Tech from this Avatar RPG message. Reply ONLY valid JSON:\n` +
        `${latest.mes.slice(0, 1800)}\n\n` +
        `Schema: {"name":"","category":"Spirits|Creatures & Animals|Techniques & Scrolls|Items, Artifacts & Tech","type":"","description":"","weaknesses":"","status":"Encountered|Held|Allied","abilities":[{"name":"","type":"Attack|Passive|Special|Buff|Debuff","elementBranch":"Other","stage":"Basic","howItWorks":"","visual":"","power":5}]}`
      );
      const d = extractJson(raw);
      if (!d?.name) return showToast("Could not extract an entry.", "error");
      p.codex.push({
        id: uid("cx"), name: String(d.name).trim(),
        category: CODEX_CATS.includes(d.category) ? d.category : CODEX_CATS[0],
        type: String(d.type || ""), description: String(d.description || ""), weaknesses: String(d.weaknesses || ""),
        status: CODEX_STATS.includes(d.status) ? d.status : "Encountered",
        abilities: Array.isArray(d.abilities) ? d.abilities.map((a) => ({ id: uid("ab"), name: a.name || "Trait", type: AB_TYPES.includes(a.type) ? a.type : "Special", elementBranch: a.elementBranch || "Other", stage: a.stage || "Basic", howItWorks: a.howItWorks || "", visual: a.visual || "", power: clamp(+a.power || 5, 1, 10) })) : [],
      });
      saveState(); renderCodexTab(); showToast(`Added "${d.name}" to Codex.`, "success");
    } catch (err) { showToast("Codex AI error: " + err.message, "error"); }
  };
}

// ============================================================================
// INIT, EVENTS & MUTATION OBSERVER
// ============================================================================
const debouncedChatSync = debounce(() => {
  formatChatMessages();
  renderSceneFooters();
}, 130);

function bindEvents() {
  const ctx = getCtx();
  const es = stScript.eventSource || ctx.eventSource;
  const et = stScript.event_types || ctx.event_types || {};

  if (es?.on) {
    [et.CHARACTER_MESSAGE_RENDERED, et.USER_MESSAGE_RENDERED, et.MESSAGE_UPDATED, et.MESSAGE_SWIPED, et.MESSAGE_EDITED, et.CHAT_CHANGED]
      .filter(Boolean)
      .forEach((ev) => es.on(ev, () => { debouncedChatSync(); updatePrompts(); }));

    if (et.CHARACTER_MESSAGE_RENDERED) {
      es.on(et.CHARACTER_MESSAGE_RENDERED, () => {
        if (settings.scanMode === "every") scanLatestMessage(false);
        else if (settings.scanMode === "everyN") {
          msgCounter++;
          if (msgCounter >= (settings.scanIntervalN || 3)) { msgCounter = 0; scanLatestMessage(false); }
        }
      });
    }
    if (et.GENERATION_STARTED) es.on(et.GENERATION_STARTED, updatePrompts);
    if (et.APP_READY) es.on(et.APP_READY, () => { mountChatBarBtn(); mountExtDrawer(); debouncedChatSync(); });
  }

  // MutationObserver on #chat (ignore our own badge/footer mutations to avoid loops)
  const attachObserver = () => {
    const chat = document.getElementById("chat");
    if (!chat || chat.dataset.avtObs) return;
    chat.dataset.avtObs = "1";
    new MutationObserver((muts) => {
      const relevant = muts.some((m) => {
        if (m.target?.closest?.(".avt-scene-foot,.avt-spk")) return false;
        return Array.from(m.addedNodes).some((n) => !(n.nodeType === 1 && (n.classList.contains("avt-scene-foot") || n.classList.contains("avt-spk"))));
      });
      if (relevant) debouncedChatSync();
    }).observe(chat, { childList: true, subtree: true });
  };
  attachObserver();
  setInterval(() => { attachObserver(); mountChatBarBtn(); mountExtDrawer(); }, 2500);
}

(function init() {
  try {
    loadSettings();
    ensureViewportMeta();
    mountFab();
    mountChatBarBtn();
    mountExtDrawer();
    registerSlashCmd();
    bindEvents();
    updatePrompts();
    debouncedChatSync();
    console.log(LOG, "Initialized successfully.");
  } catch (err) {
    console.error(LOG, "Init failure:", err);
  }
})();
