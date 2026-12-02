export interface NavLightArc {
  name: string;
  color: string;
  hex: string;
  arcDeg: number;
  arcDesc: string;
  rule: string;
}

export interface VesselSignalScenario {
  id: string;
  title: string;
  colregRule: string;
  hasSidelightsWhenUnderway: boolean;
  hasMasthead: boolean;
  nightLights: {
    label: string;
    color: 'white' | 'red' | 'green' | 'yellow';
    position: 'top' | 'mid' | 'low' | 'port' | 'stbd' | 'stern' | 'yard-port' | 'yard-stbd';
  }[];
  dayShape: {
    label: string;
    shapes: ('ball' | 'diamond' | 'cylinder' | 'cone-down' | 'cones-apex')[];
  };
  mnemonic: string;
  meaning: string;
  soundSignalFog: string;
  audioPattern: ['s' | 'l' | 'b' | 'p', number][];
}

export interface BuoyMark {
  id: string;
  name: string;
  regionNote: string;
  colors: string[];
  topmark: string;
  lightCharacteristic: string;
  meaning: string;
}

export interface SafetyColorCode {
  colorName: string;
  hex: string;
  category: 'IMO / ISO Safety' | 'ISO 14726 Pipeline' | 'Pyrotechnics & LSA';
  meaning: string;
  examples: string;
}

export interface SoundSignal {
  signal: string;
  situation: string;
  meaning: string;
  audioPattern: ['s' | 'l' | 'b' | 'p', number][];
}

export interface SignalFlag {
  letter: string;
  phonetic: string;
  meaning: string;
  svgInner: string;
}

export interface BoardAlarm {
  name: string;
  signalAndRule: string;
}

export const NAV_LIGHT_ARCS: NavLightArc[] = [
  {
    name: 'Port Sidelight',
    color: 'Red',
    hex: '#ef4444',
    arcDeg: 112.5,
    arcDesc: 'Dead ahead to 22.5° abaft the port beam',
    rule: 'COLREGs Rule 21(b) — Range 3 nm (≥50 m ship).',
  },
  {
    name: 'Starboard Sidelight',
    color: 'Green',
    hex: '#10b981',
    arcDeg: 112.5,
    arcDesc: 'Dead ahead to 22.5° abaft the starboard beam',
    rule: 'COLREGs Rule 21(b) — Range 3 nm (≥50 m ship).',
  },
  {
    name: 'Masthead Light',
    color: 'White',
    hex: '#f8fafc',
    arcDeg: 225,
    arcDesc: 'Dead ahead to 22.5° abaft the beam on BOTH sides',
    rule: 'COLREGs Rule 21(a) — Range 6 nm (≥50 m ship). Ships ≥50 m carry two.',
  },
  {
    name: 'Sternlight',
    color: 'White',
    hex: '#e2e8f0',
    arcDeg: 135,
    arcDesc: 'Dead astern to 67.5° on each side',
    rule: 'COLREGs Rule 21(c) — Range 3 nm. Completes 360° circle (225° + 135°).',
  },
  {
    name: 'Towing Light',
    color: 'Yellow',
    hex: '#facc15',
    arcDeg: 135,
    arcDesc: 'Dead astern to 67.5° on each side (above sternlight)',
    rule: 'COLREGs Rule 21(d) — Range 3 nm. Placed vertically above white sternlight.',
  },
  {
    name: 'All-Round Light',
    color: 'White / Red / Green / Yellow',
    hex: '#38bdf8',
    arcDeg: 360,
    arcDesc: 'Unbroken light over full 360° horizon',
    rule: 'COLREGs Rule 21(e) — Range 3 nm (≥50 m). Used for NUC, RAM, CBD, Anchor, Pilot, Fishing.',
  },
];

export const VESSEL_SCENARIOS: VesselSignalScenario[] = [
  {
    id: 'pdv-50',
    title: 'Power-Driven Vessel Underway (≥ 50 m)',
    colregRule: 'Rule 23(a)',
    hasSidelightsWhenUnderway: true,
    hasMasthead: true,
    nightLights: [
      { label: 'Aft Masthead (White)', color: 'white', position: 'top' },
      { label: 'Fwd Masthead (White)', color: 'white', position: 'mid' },
      { label: 'Port (Red)', color: 'red', position: 'port' },
      { label: 'Starboard (Green)', color: 'green', position: 'stbd' },
    ],
    dayShape: { label: 'None (Normal underway)', shapes: [] },
    mnemonic: 'Two Whites staggered (Aft higher than Fwd) + Red & Green sidelights.',
    meaning: 'Normal merchant ship ≥50 m making way. Ordinary crossing/head-on/overtaking rules apply.',
    soundSignalFog: '1 Prolonged blast every ≤ 2 min (making way); 2 Prolonged if stopped.',
    audioPattern: [['l', 1.4]],
  },
  {
    id: 'nuc',
    title: 'Vessel Not Under Command (NUC)',
    colregRule: 'Rule 27(a)',
    hasSidelightsWhenUnderway: true,
    hasMasthead: false,
    nightLights: [
      { label: 'All-Round Red', color: 'red', position: 'top' },
      { label: 'All-Round Red', color: 'red', position: 'mid' },
      { label: 'Sidelights ONLY if making way', color: 'green', position: 'stbd' },
    ],
    dayShape: { label: 'Two Black Balls (vertical)', shapes: ['ball', 'ball'] },
    mnemonic: '"Red over Red, the Captain is Dead" (engine/steering failure!).',
    meaning: 'Unable to manoeuvre due to exceptional circumstance. Keep clear (Rule 18)!',
    soundSignalFog: '1 Prolonged + 2 Short blasts (— • •) every ≤ 2 min.',
    audioPattern: [['l', 1.3], ['p', 0.45], ['s', 0.3], ['p', 0.3], ['s', 0.3]],
  },
  {
    id: 'ram',
    title: 'Restricted in Ability to Manoeuvre (RAM)',
    colregRule: 'Rule 27(b)',
    hasSidelightsWhenUnderway: true,
    hasMasthead: true,
    nightLights: [
      { label: 'All-Round Red', color: 'red', position: 'top' },
      { label: 'All-Round White', color: 'white', position: 'mid' },
      { label: 'All-Round Red', color: 'red', position: 'low' },
    ],
    dayShape: { label: 'Ball – Diamond – Ball', shapes: ['ball', 'diamond', 'ball'] },
    mnemonic: 'Red – White – Red (or Ball – Diamond – Ball).',
    meaning: 'Dredger, cable ship, buoy tender, or replenishment at sea. Keep clear.',
    soundSignalFog: '1 Prolonged + 2 Short blasts (— • •) every ≤ 2 min.',
    audioPattern: [['l', 1.3], ['p', 0.45], ['s', 0.3], ['p', 0.3], ['s', 0.3]],
  },
  {
    id: 'cbd',
    title: 'Constrained by her Draught (CBD)',
    colregRule: 'Rule 28',
    hasSidelightsWhenUnderway: true,
    hasMasthead: true,
    nightLights: [
      { label: 'All-Round Red', color: 'red', position: 'top' },
      { label: 'All-Round Red', color: 'red', position: 'mid' },
      { label: 'All-Round Red', color: 'red', position: 'low' },
      { label: 'Sidelights + Masthead', color: 'green', position: 'stbd' },
    ],
    dayShape: { label: 'One Black Cylinder', shapes: ['cylinder'] },
    mnemonic: '"Three Reds in a row, nowhere to go" + Black Cylinder.',
    meaning: 'Deep-draft vessel (e.g. VLCC in Malacca) unable to deviate from channel—do not impede.',
    soundSignalFog: '1 Prolonged + 2 Short blasts (— • •) every ≤ 2 min.',
    audioPattern: [['l', 1.3], ['p', 0.45], ['s', 0.3], ['p', 0.3], ['s', 0.3]],
  },
  {
    id: 'pilot',
    title: 'Vessel Engaged on Pilotage Duty',
    colregRule: 'Rule 29',
    hasSidelightsWhenUnderway: true,
    hasMasthead: false,
    nightLights: [
      { label: 'All-Round White', color: 'white', position: 'top' },
      { label: 'All-Round Red', color: 'red', position: 'mid' },
      { label: 'Sidelights (if underway)', color: 'red', position: 'port' },
    ],
    dayShape: { label: 'Flag "H" (Hotel: White/Red)', shapes: [] },
    mnemonic: '"White Hat, Red Face" (White over Red = Pilot ahead).',
    meaning: 'Pilot boat approaching to transfer a harbour/strait pilot.',
    soundSignalFog: 'Normal underway/anchor signal + optional 4 Short blasts (• • • •).',
    audioPattern: [['s', 0.25], ['p', 0.2], ['s', 0.25], ['p', 0.2], ['s', 0.25], ['p', 0.2], ['s', 0.25]],
  },
  {
    id: 'trawling',
    title: 'Vessel Engaged in Trawling (Fishing)',
    colregRule: 'Rule 26(b)',
    hasSidelightsWhenUnderway: true,
    hasMasthead: false,
    nightLights: [
      { label: 'All-Round Green', color: 'green', position: 'top' },
      { label: 'All-Round White', color: 'white', position: 'mid' },
    ],
    dayShape: { label: 'Two Cones Apexes Together', shapes: ['cones-apex'] },
    mnemonic: '"Green over White, Trawling at Night".',
    meaning: 'Vessel dragging dredge net or fishing gear through water.',
    soundSignalFog: '1 Prolonged + 2 Short blasts (— • •) every ≤ 2 min.',
    audioPattern: [['l', 1.3], ['p', 0.45], ['s', 0.3], ['p', 0.3], ['s', 0.3]],
  },
  {
    id: 'fishing-other',
    title: 'Fishing (Other than Trawling)',
    colregRule: 'Rule 26(c)',
    hasSidelightsWhenUnderway: true,
    hasMasthead: false,
    nightLights: [
      { label: 'All-Round Red', color: 'red', position: 'top' },
      { label: 'All-Round White', color: 'white', position: 'mid' },
    ],
    dayShape: { label: 'Two Cones Apexes Together', shapes: ['cones-apex'] },
    mnemonic: '"Red over White, Fishing at Night".',
    meaning: 'Long-lining, purse-seining, or stationary nets.',
    soundSignalFog: '1 Prolonged + 2 Short blasts (— • •) every ≤ 2 min.',
    audioPattern: [['l', 1.3], ['p', 0.45], ['s', 0.3], ['p', 0.3], ['s', 0.3]],
  },
  {
    id: 'sailing',
    title: 'Sailing Vessel Underway',
    colregRule: 'Rule 25',
    hasSidelightsWhenUnderway: true,
    hasMasthead: false,
    nightLights: [
      { label: 'All-Round Red (Optional)', color: 'red', position: 'top' },
      { label: 'All-Round Green (Optional)', color: 'green', position: 'mid' },
      { label: 'Port (Red) + Stbd (Green)', color: 'green', position: 'stbd' },
    ],
    dayShape: { label: 'Cone Apex Down (ONLY if also motoring)', shapes: ['cone-down'] },
    mnemonic: '"Red over Green, Sailing Machine" (NO white masthead light!).',
    meaning: 'Power gives way to sail (Rule 18), unless sailing vessel is overtaking.',
    soundSignalFog: '1 Prolonged + 2 Short blasts (— • •) every ≤ 2 min.',
    audioPattern: [['l', 1.3], ['p', 0.45], ['s', 0.3], ['p', 0.3], ['s', 0.3]],
  },
  {
    id: 'anchor',
    title: 'Vessel at Anchor (≥ 50 m)',
    colregRule: 'Rule 30(a)',
    hasSidelightsWhenUnderway: false,
    hasMasthead: false,
    nightLights: [
      { label: 'Fwd Anchor All-Round White (Higher)', color: 'white', position: 'top' },
      { label: 'Aft Anchor All-Round White (Lower)', color: 'white', position: 'low' },
    ],
    dayShape: { label: 'One Black Ball (on forecastle)', shapes: ['ball'] },
    mnemonic: 'One Ball by day; White fore (higher) & aft (lower) + deck floodlights if ≥100 m.',
    meaning: 'Ship at anchor—do not impede.',
    soundSignalFog: 'Rapid Bell 5s (+ Gong aft if ≥100 m) every ≤ 1 min.',
    audioPattern: [['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14]],
  },
  {
    id: 'aground',
    title: 'Vessel Aground',
    colregRule: 'Rule 30(d)',
    hasSidelightsWhenUnderway: false,
    hasMasthead: false,
    nightLights: [
      { label: 'All-Round Red', color: 'red', position: 'top' },
      { label: 'All-Round Red', color: 'red', position: 'mid' },
      { label: 'Anchor Lights (White)', color: 'white', position: 'low' },
    ],
    dayShape: { label: 'Three Black Balls (vertical)', shapes: ['ball', 'ball', 'ball'] },
    mnemonic: '2 Reds + Anchor light = NUC + Anchor (3 Black Balls by day).',
    meaning: 'Stranded on shoal/reef—stand clear and offer assistance.',
    soundSignalFog: '3 Bell strokes + 5s rapid Bell + 3 Bell strokes (+ Gong if ≥100 m).',
    audioPattern: [['b', 0.35], ['p', 0.25], ['b', 0.35], ['p', 0.25], ['b', 0.35], ['p', 0.45], ['b', 0.14], ['b', 0.14], ['b', 0.14], ['p', 0.45], ['b', 0.35], ['p', 0.25], ['b', 0.35], ['p', 0.25], ['b', 0.35]],
  },
  {
    id: 'towing',
    title: 'Vessel Towing Astern (Tow > 200 m)',
    colregRule: 'Rule 24(a)',
    hasSidelightsWhenUnderway: true,
    hasMasthead: true,
    nightLights: [
      { label: '3 Masthead Whites (>200 m tow)', color: 'white', position: 'top' },
      { label: 'Yellow Towing Light above White Sternlight', color: 'yellow', position: 'stern' },
      { label: 'Sidelights (Red/Green)', color: 'red', position: 'port' },
    ],
    dayShape: { label: 'One Black Diamond (if tow > 200 m)', shapes: ['diamond'] },
    mnemonic: '2 Whites if tow ≤ 200 m; 3 Whites + Diamond if tow > 200 m. Yellow above White astern.',
    meaning: 'Give the whole flotilla a wide berth—towline may be submerged.',
    soundSignalFog: 'Tug: 1 Prolonged + 2 Short; Manned Tow: 1 Prolonged + 3 Short.',
    audioPattern: [['l', 1.3], ['p', 0.45], ['s', 0.3], ['p', 0.3], ['s', 0.3]],
  },
  {
    id: 'mineclearance',
    title: 'Mineclearance Vessel',
    colregRule: 'Rule 27(f)',
    hasSidelightsWhenUnderway: true,
    hasMasthead: true,
    nightLights: [
      { label: 'All-Round Green (Masthead)', color: 'green', position: 'top' },
      { label: 'All-Round Green (Port Yard)', color: 'green', position: 'yard-port' },
      { label: 'All-Round Green (Stbd Yard)', color: 'green', position: 'yard-stbd' },
    ],
    dayShape: { label: 'Three Black Balls (Triangle)', shapes: ['ball', 'ball', 'ball'] },
    mnemonic: 'Three Greens in a triangle—keep at least 1,000 m clear!',
    meaning: 'Dangerous to approach within 1,000 metres due to active mine-sweeping gear.',
    soundSignalFog: 'Same as power-driven vessel (1 Prolonged blast ≤ 2 min).',
    audioPattern: [['l', 1.4]],
  },
];

export const IALA_BUOYS: BuoyMark[] = [
  {
    id: 'lateral-a-port',
    name: 'Lateral Port Hand Mark (Region A — India, Europe, Asia, Africa)',
    regionNote: 'IALA Region A (India follows Region A!)',
    colors: ['#ef4444'],
    topmark: 'Single Red Can (Cylindrical)',
    lightCharacteristic: 'Red (any rhythm except Composite Group Flashing 2+1)',
    meaning: 'Keep on your PORT side when entering harbour from seaward.',
  },
  {
    id: 'lateral-a-stbd',
    name: 'Lateral Starboard Hand Mark (Region A — India, Europe, Asia, Africa)',
    regionNote: 'IALA Region A (In Region B — Americas/Japan/Korea/Philippines — colors reverse!)',
    colors: ['#10b981'],
    topmark: 'Single Green Cone (Point up)',
    lightCharacteristic: 'Green (any rhythm except Composite Group Flashing 2+1)',
    meaning: 'Keep on your STARBOARD side when entering harbour from seaward.',
  },
  {
    id: 'cardinal-north',
    name: 'North Cardinal Mark',
    regionNote: 'Global (Same in A & B)',
    colors: ['#0f172a', '#facc15'],
    topmark: 'Two Black Cones pointing UP (▲▲)',
    lightCharacteristic: 'White Continuous Quick (Q) or Very Quick (VQ)',
    meaning: 'Deepest/safe water lies NORTH of the buoy (Black top, Yellow bottom).',
  },
  {
    id: 'cardinal-east',
    name: 'East Cardinal Mark',
    regionNote: 'Global (Same in A & B)',
    colors: ['#0f172a', '#facc15', '#0f172a'],
    topmark: 'Two Black Cones base-to-base (◆ Egg)',
    lightCharacteristic: 'White Q(3) every 10s or VQ(3) every 5s (3 o’clock)',
    meaning: 'Safe water lies EAST (Black–Yellow–Black; "East = Egg").',
  },
  {
    id: 'cardinal-south',
    name: 'South Cardinal Mark',
    regionNote: 'Global (Same in A & B)',
    colors: ['#facc15', '#0f172a'],
    topmark: 'Two Black Cones pointing DOWN (▼▼)',
    lightCharacteristic: 'White Q(6) + Long Flash every 15s (6 o’clock)',
    meaning: 'Safe water lies SOUTH (Yellow top, Black bottom).',
  },
  {
    id: 'cardinal-west',
    name: 'West Cardinal Mark',
    regionNote: 'Global (Same in A & B)',
    colors: ['#facc15', '#0f172a', '#facc15'],
    topmark: 'Two Black Cones point-to-point (⧗ Wineglass)',
    lightCharacteristic: 'White Q(9) every 15s or VQ(9) every 10s (9 o’clock)',
    meaning: 'Safe water lies WEST (Yellow–Black–Yellow; "West = Wineglass").',
  },
  {
    id: 'isolated-danger',
    name: 'Isolated Danger Mark',
    regionNote: 'Global',
    colors: ['#0f172a', '#ef4444', '#0f172a'],
    topmark: 'Two Black Spheres vertical (●●)',
    lightCharacteristic: 'White Group Flashing (2) — Fl(2)',
    meaning: 'Moored directly over a small isolated hazard surrounded by navigable water.',
  },
  {
    id: 'safe-water',
    name: 'Safe Water Mark (Fairway Buoy)',
    regionNote: 'Global',
    colors: ['#ef4444', '#f8fafc', '#ef4444', '#f8fafc'],
    topmark: 'Single Red Sphere (●)',
    lightCharacteristic: 'White Isophase, Occulting, LFl(10s), or Morse "A" (• —)',
    meaning: 'Navigable water all around! Marks mid-channel, landfall, or pilot station.',
  },
  {
    id: 'special-mark',
    name: 'Special Mark',
    regionNote: 'Global',
    colors: ['#facc15'],
    topmark: 'Single Yellow "X" shape',
    lightCharacteristic: 'Yellow flashing (other than Cardinal/Safe/Danger)',
    meaning: 'Marks spoil grounds, pipelines, cables, recreation zones, or TSS.',
  },
  {
    id: 'emergency-wreck',
    name: 'Emergency Wreck Marking Buoy',
    regionNote: 'Global (New wreck)',
    colors: ['#2563eb', '#facc15', '#2563eb', '#facc15'],
    topmark: 'Vertical Yellow Cross (+)',
    lightCharacteristic: 'Alternating Blue (1s) & Yellow (1s) — Al.Oc.BuY',
    meaning: 'Temporary mark placed over a newly sunken wreck until charted.',
  },
];

export const SAFETY_COLORS: SafetyColorCode[] = [
  // IMO / ISO Safety
  { colorName: 'Safety Red', hex: '#dc2626', category: 'IMO / ISO Safety', meaning: 'Fire-fighting, Stop & Prohibition (plus Port Sidelight)', examples: 'Fire hydrants, extinguishers, fire stations, emergency stops.' },
  { colorName: 'Safety Green', hex: '#16a34a', category: 'IMO / ISO Safety', meaning: 'Safe Condition, Escape Routes & Muster Stations (plus Starboard)', examples: 'IMO glowing Exit arrows, Muster Stations, First Aid, safety showers.' },
  { colorName: 'Safety Yellow / Amber', hex: '#eab308', category: 'IMO / ISO Safety', meaning: 'Caution / Hazard Warning (plus Yellow Towing Light)', examples: 'Deck edges, low headroom, trip risks, pilot ladder markings, dangerous cargo.' },
  { colorName: 'Safety Blue', hex: '#2563eb', category: 'IMO / ISO Safety', meaning: 'Mandatory Action / Wear PPE', examples: 'Wear Hard Hat, Ear Protection, Safety Goggles, Lifejacket, Keep Door Shut.' },
  { colorName: 'SOLAS International Orange', hex: '#f97316', category: 'Pyrotechnics & LSA', meaning: 'Life-Saving Appliances (LSA) & High-Visibility SAR', examples: 'Lifeboats, liferafts, lifebuoys, lifejackets, immersion suits, EPIRB, SART.' },

  // Complete ISO 14726 Pipeline Colours (all 11)
  { colorName: 'Black (ISO 14726 Pipe)', hex: '#1e293b', category: 'ISO 14726 Pipeline', meaning: 'Waste Media', examples: 'Black water (sewage), bilge sludge, waste oil.' },
  { colorName: 'Blue (ISO 14726 Pipe)', hex: '#3b82f6', category: 'ISO 14726 Pipeline', meaning: 'Fresh Water', examples: 'Potable drinking water, distilled water, boiler feed.' },
  { colorName: 'Brown (ISO 14726 Pipe)', hex: '#92400e', category: 'ISO 14726 Pipeline', meaning: 'Fuel Oils', examples: 'HFO, MDO, MGO bunker & main engine fuel lines.' },
  { colorName: 'Green (ISO 14726 Pipe)', hex: '#22c55e', category: 'ISO 14726 Pipeline', meaning: 'Sea Water', examples: 'Ballast water, sea-water cooling, sanitary sea water.' },
  { colorName: 'Grey (ISO 14726 Pipe)', hex: '#64748b', category: 'ISO 14726 Pipeline', meaning: 'Non-Flammable Gases', examples: 'Nitrogen, inert gas, compressed air (non-flammable).' },
  { colorName: 'Maroon (ISO 14726 Pipe)', hex: '#881337', category: 'ISO 14726 Pipeline', meaning: 'Air Masses / Starting Air', examples: 'High-pressure starting air / engine air lines.' },
  { colorName: 'Orange (ISO 14726 Pipe)', hex: '#fb923c', category: 'ISO 14726 Pipeline', meaning: 'Oils Other Than Fuel', examples: 'Lubricating oil, crane & steering hydraulic lines.' },
  { colorName: 'Red (ISO 14726 Pipe)', hex: '#ef4444', category: 'ISO 14726 Pipeline', meaning: 'Fire Fighting Systems', examples: 'Fire main, sprinkler, foam & CO₂ lines.' },
  { colorName: 'Silver (ISO 14726 Pipe)', hex: '#cbd5e1', category: 'ISO 14726 Pipeline', meaning: 'Steam', examples: 'Heating coil steam lines & condensate return.' },
  { colorName: 'Violet (ISO 14726 Pipe)', hex: '#a855f7', category: 'ISO 14726 Pipeline', meaning: 'Acids / Alkalis', examples: 'Chemical dosing & corrosive acid/alkali lines.' },
  { colorName: 'White (ISO 14726 Pipe)', hex: '#f8fafc', category: 'ISO 14726 Pipeline', meaning: 'Air in Ventilation', examples: 'Accommodation & machinery ventilation air ducts.' },
  { colorName: 'Yellow Ochre (ISO 14726 Pipe)', hex: '#eab308', category: 'ISO 14726 Pipeline', meaning: 'Flammable Gases', examples: 'LPG/LNG vapour, acetylene, hydrocarbon gases.' },

  // Pyrotechnics
  { colorName: 'Red Parachute Rocket Flare', hex: '#f43f5e', category: 'Pyrotechnics & LSA', meaning: 'Long-range Distress Signal (Day & Night)', examples: 'Fires to ~300 m height, burns ≥40s at 30,000 candela; visible ~20–25 NM.' },
  { colorName: 'Red Hand Flare', hex: '#e11d48', category: 'Pyrotechnics & LSA', meaning: 'Short-range Distress Pinpointing', examples: 'Burns bright red ≥60s at 15,000 candela.' },
  { colorName: 'Orange Buoyant Smoke Signal', hex: '#ea580c', category: 'Pyrotechnics & LSA', meaning: 'Daytime Distress & Wind Direction', examples: 'Floats on water emitting dense orange smoke for ≥3 min.' },
];

export const MANOEUVRING_SOUND_SIGNALS: SoundSignal[] = [
  { signal: '1 Short Blast (•)', situation: 'In sight (Rule 34)', meaning: 'I am altering my course to STARBOARD.', audioPattern: [['s', 0.35]] },
  { signal: '2 Short Blasts (• •)', situation: 'In sight (Rule 34)', meaning: 'I am altering my course to PORT.', audioPattern: [['s', 0.35], ['p', 0.4], ['s', 0.35]] },
  { signal: '3 Short Blasts (• • •)', situation: 'In sight (Rule 34)', meaning: 'I am operating ASTERN propulsion.', audioPattern: [['s', 0.35], ['p', 0.4], ['s', 0.35], ['p', 0.4], ['s', 0.35]] },
  { signal: '5+ Short Rapid (• • • • •)', situation: 'Doubt / Warning (Rule 34d)', meaning: 'I doubt sufficient action is being taken to avoid collision!', audioPattern: [['s', 0.2], ['p', 0.16], ['s', 0.2], ['p', 0.16], ['s', 0.2], ['p', 0.16], ['s', 0.2], ['p', 0.16], ['s', 0.2]] },
  { signal: '1 Prolonged (—)', situation: 'Fog making way / blind bend', meaning: 'Power-driven vessel making way through water (≤2 min).', audioPattern: [['l', 1.5]] },
  { signal: '2 Prolonged (— —)', situation: 'Fog underway stopped', meaning: 'Power-driven vessel underway but stopped and making no way.', audioPattern: [['l', 1.4], ['p', 0.55], ['l', 1.4]] },
  { signal: '1 Prolonged + 2 Short (— • •)', situation: 'Fog (NUC/RAM/CBD/Sail/Fish/Tow)', meaning: 'Special-status vessel in restricted visibility (≤2 min).', audioPattern: [['l', 1.4], ['p', 0.5], ['s', 0.32], ['p', 0.3], ['s', 0.32]] },
  { signal: 'Rapid Bell 5s', situation: 'At Anchor (Rule 35g)', meaning: 'Rapid ringing of Bell forward (+ Gong aft if ≥100 m) ≤1 min.', audioPattern: [['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14], ['b', 0.14]] },
  { signal: '3 Prolonged (— — —)', situation: 'Man Overboard (Morse "O")', meaning: 'Man overboard! Hoist Flag Oscar & release MOB lifebuoy.', audioPattern: [['l', 1.2], ['p', 0.4], ['l', 1.2], ['p', 0.4], ['l', 1.2]] },
];

export const CODE_FLAGS: SignalFlag[] = [
  { letter: 'A', phonetic: 'Alpha', meaning: 'Diver down; keep well clear at slow speed', svgInner: "<rect width='60' height='40' fill='#fff'/><path d='M30 0h30v40H30z' fill='#2563eb'/><path d='M60 0l-14 20 14 20z' fill='#061020'/>" },
  { letter: 'B', phonetic: 'Bravo', meaning: 'Dangerous cargo — loading, discharging or carrying', svgInner: "<path d='M0 0h60v40H0z' fill='#dc2626'/><path d='M60 0L44 20l16 20z' fill='#061020'/>" },
  { letter: 'H', phonetic: 'Hotel', meaning: 'I have a pilot on board', svgInner: "<rect width='30' height='40' fill='#fff'/><rect x='30' width='30' height='40' fill='#dc2626'/>" },
  { letter: 'O', phonetic: 'Oscar', meaning: 'Man overboard', svgInner: "<path d='M0 0h60v40H0z' fill='#dc2626'/><path d='M0 0l60 40H0z' fill='#eab308'/>" },
  { letter: 'P', phonetic: 'Papa', meaning: 'Blue Peter — all persons report on board, about to sail', svgInner: "<rect width='60' height='40' fill='#2563eb'/><rect x='18' y='12' width='24' height='16' fill='#fff'/>" },
  { letter: 'Q', phonetic: 'Quebec', meaning: 'My vessel is healthy — request free pratique', svgInner: "<rect width='60' height='40' fill='#eab308'/>" },
  { letter: 'U', phonetic: 'Uniform', meaning: 'You are running into danger', svgInner: "<rect width='60' height='40' fill='#fff'/><rect width='30' height='20' fill='#dc2626'/><rect x='30' y='20' width='30' height='20' fill='#dc2626'/>" },
  { letter: 'V', phonetic: 'Victor', meaning: 'I require assistance', svgInner: "<rect width='60' height='40' fill='#fff'/><path d='M0 0l60 40M60 0L0 40' stroke='#dc2626' stroke-width='9'/>" },
  { letter: 'W', phonetic: 'Whiskey', meaning: 'I require medical assistance', svgInner: "<rect width='60' height='40' fill='#2563eb'/><rect x='8' y='6' width='44' height='28' fill='#fff'/><rect x='16' y='12' width='28' height='16' fill='#dc2626'/>" },
];

export const BOARD_ALARMS: BoardAlarm[] = [
  { name: 'General Emergency Alarm', signalAndRule: '7 short blasts followed by 1 prolonged blast (whistle & internal alarm) — proceed to muster stations.' },
  { name: 'Fire Alarm', signalAndRule: 'Continuous ringing of internal alarm / continuous whistle blast.' },
  { name: 'Abandon Ship', signalAndRule: 'Given verbally by the Master — NEVER by general emergency alarm alone.' },
  { name: 'Man Overboard (MOB)', signalAndRule: '3 prolonged blasts (Morse "O"), Flag Oscar hoisted, "Man Overboard" shout, MOB lifebuoy (light & smoke) released.' },
  { name: 'CO₂ / Fixed Gas Release', signalAndRule: 'Distinct pre-discharge audible alarm; evacuate machinery/cargo space immediately & muster headcount.' },
  { name: 'Boat & Fire Drills', signalAndRule: 'SOLAS requires abandon-ship & fire drills monthly (weekly logged on many cargo ships), and within 24 h of sailing if >25% crew changed.' },
];
