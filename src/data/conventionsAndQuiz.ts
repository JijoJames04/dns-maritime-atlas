export interface MaritimeLeaderFact {
  role: string;
  name: string;
  organization: string;
  details: string;
  verifiedYear: string;
}

export interface ConventionItem {
  abbr: string;
  fullName: string;
  category: 'safety' | 'pollution' | 'people' | 'security' | 'liability';
  yearAdoptedAndForce: string;
  importance: string;
  keyDetails: string[];
  dnsTip: string;
}

export interface MarpolAnnex {
  annex: string;
  title: string;
  inForce: string;
  keyRules: string;
}

export interface UpdateItem2026 {
  title: string;
  summary: string;
}

export interface RapidFireQA {
  q: string;
  a: string;
}

export interface DnsQuestion {
  id: string;
  category:
    | 'Ports & Straits'
    | 'India 2026'
    | 'Conventions & Bodies'
    | 'Lights & COLREGs'
    | 'Ship Types & Cargo'
    | 'Buoys, Signals & Met'
    | 'Ship & Safety';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const LEADERSHIP_2026: MaritimeLeaderFact[] = [
  {
    role: 'IMO Secretary-General',
    name: 'Arsenio Domínguez (Panama)',
    organization: 'International Maritime Organization (IMO) · 10th SG',
    details: 'Assumed office 1 Jan 2024; in Nov 2026 the IMO Council backed his appointment for a second 4-year term (2028–2031).',
    verifiedYear: '2026',
  },
  {
    role: 'IMO Headquarters & Composition',
    name: '4 Albert Embankment, London SE1 7SR, UK',
    organization: '176 Member States + 3 Associate Members · Council of 40',
    details: 'UN specialized agency (adopted 1948 as IMCO, renamed IMO 1982). Training arms: WMU Malmö (1983) & IMLI Malta (1988). World Maritime Day: last Thursday of Sept.',
    verifiedYear: '2026',
  },
  {
    role: 'Union Minister & MoS (MoPSW, India)',
    name: 'Sarbananda Sonowal · MoS: Shantanu Thakur',
    organization: 'Ministry of Ports, Shipping and Waterways (MoPSW), Govt. of India',
    details: 'Steering Maritime Amrit Kaal Vision 2047, Sagarmala, Vadhavan & Galathea Bay mega ports, and Green Tug Transition Programme.',
    verifiedYear: '2026',
  },
  {
    role: 'India Maritime Regulator (Renamed June 2026)',
    name: 'DGMA — Shri Shyam Jagannathan, IAS',
    organization: 'Directorate General of Maritime Administration (formerly DG Shipping)',
    details: 'DG Shipping was officially renamed DGMA in June 2026 (Shyam Jagannathan assumed charge as first DGMA on 23 June 2026), aligned with the Merchant Shipping Act 2025.',
    verifiedYear: '2026',
  },
  {
    role: 'India’s New Maritime Law (2025–2026)',
    name: 'Merchant Shipping Act, 2025 (Act 24 of 2025)',
    organization: '16 Parts · 325 Sections (Replaced 1958 Act)',
    details: 'Received Presidential assent 18 Aug 2025 with Rules in 2026. Covers autonomous vessels (MASS), NRI/OCI ownership, bareboat charter-cum-demise & seafarer welfare.',
    verifiedYear: '2026',
  },
  {
    role: 'India’s 12+2 Major Ports & Adani Vizhinjam',
    name: '12 Major + Vadhavan & Galathea Bay + Vizhinjam (Kerala)',
    organization: 'Major Port Authorities Act 2021 & VISL/AVPPL PPP',
    details: 'Vizhinjam (Adani, Kerala) has 18–20 m natural draft (up to 24 m), 10 NM from East–West lane; Phase 2 (₹16,000 Cr) expands to 5.7 M TEU by Dec 2028.',
    verifiedYear: '2026',
  },
];

export const UPDATES_2026: UpdateItem2026[] = [
  {
    title: 'DG Shipping → DGMA (23 June 2026)',
    summary: 'Directorate General of Shipping became the Directorate General of Maritime Administration (DGMA) under Shri Shyam Jagannathan, IAS, expanding oversight to submersibles, drones, and autonomous vessels.',
  },
  {
    title: 'Merchant Shipping Act, 2025',
    summary: 'Act 24 of 2025 (16 Parts, 325 sections) replaced the 1958 Act, modernising vessel registration (NRI/OCI, electronic registry), seafarer welfare, salvage, wreck removal & pollution liability.',
  },
  {
    title: 'Vizhinjam Port Phase 2 (Kerala)',
    summary: 'India’s first deep-draft transshipment port (Adani-operated for Kerala Govt) commenced bunkering and kicked off Phase 2 (₹16,000 Cr) targeting 5.7 M TEU by Dec 2028.',
  },
  {
    title: 'New MARPOL Annex VI ECAs (2025–2026)',
    summary: 'Mediterranean Sea SOx ECA took effect 1 May 2025 (0.10% S). Canadian Arctic & Norwegian Sea ECAs entered into force 1 March 2026 (NOx Tier III; 0.10% S enforceable 1 March 2027).',
  },
  {
    title: 'Hong Kong Convention (26 June 2025)',
    summary: 'Ship recycling treaty is now in force—Inventory of Hazardous Materials (IHM) Part I is mandatory for ships ≥500 GT on international voyages.',
  },
  {
    title: 'Cape Town Agreement (Feb 2026 Milestone)',
    summary: 'Fishing vessel safety treaty (≥24 m) met its ratification threshold in February 2026 (via Argentina’s accession) and enters into force 24 February 2027.',
  },
  {
    title: 'IMO Net-Zero Framework (MEPC 85, Nov–Dec 2026)',
    summary: 'Global GHG fuel standard & carbon pricing negotiations at MEPC 85 (30 Nov–4 Dec 2026) were deferred into 2027 due to member-state division.',
  },
  {
    title: 'Global Container Port League Table',
    summary: '2025 verified: Shanghai #1 (55.06 M TEU), Singapore #2 (44.66 M TEU). Ningbo-Zhoushan leads globally in total cargo tonnage and crossed 40 M TEU early in Nov 2026.',
  },
];

export const MARITIME_CONVENTIONS: ConventionItem[] = [
  {
    abbr: 'SOLAS',
    fullName: 'International Convention for the Safety of Life at Sea',
    category: 'safety',
    yearAdoptedAndForce: 'Adopted 1974 · In force 25 May 1980 (1st version 1914 post-Titanic)',
    importance: 'Parent treaty for merchant ship safety: construction, stability, fire, LSA, GMDSS, navigation, ISM & ISPS.',
    keyDetails: [
      '14 Chapters: II-1 (Stability/Machinery), II-2 (Fire), III (LSA), IV (GMDSS), V (Navigation/ECDIS/AIS/Reg 14 Manning), VI (Cargoes), VII (Dangerous Goods), IX (ISM), XI-2 (ISPS), XIV (Polar Code).',
    ],
    dnsTip: 'Know Chapters II-2, III, IV, V, IX, XI-2 and that RMS Titanic (1912) prompted SOLAS 1914.',
  },
  {
    abbr: 'MARPOL 73/78',
    fullName: 'International Convention for the Prevention of Pollution from Ships',
    category: 'pollution',
    yearAdoptedAndForce: 'Adopted 1973, Protocol 1978 · In force 2 Oct 1983',
    importance: 'Prevents marine & atmospheric pollution via 6 Technical Annexes (Oil, NLS, Packaged, Sewage, Garbage, Air).',
    keyDetails: [
      '0.50% global sulphur cap (2020); 0.10% inside ECAs (Med Sea May 2025; Canadian Arctic & Norwegian Sea Mar 2026/2027).',
      '15 ppm oil discharge limit via OWS; ZERO plastic discharge at sea under Annex V.',
    ],
    dnsTip: 'Memorize all 6 MARPOL Annexes in exact order (I to VI).',
  },
  {
    abbr: 'STCW',
    fullName: 'Standards of Training, Certification and Watchkeeping for Seafarers',
    category: 'people',
    yearAdoptedAndForce: 'Adopted 1978 · In force 28 Apr 1984 (Manila Amendments 2010)',
    importance: 'Sets global competency, training, medical fitness, ECDIS & rest-hour rules for seafarers.',
    keyDetails: [
      'Minimum rest: 10 hours in any 24-hour period and 77 hours in any 7-day period.',
      'Requires Basic Safety Training (PSSR, EFA, FPFF, PST) before joining a ship as DNS cadet.',
    ],
    dnsTip: 'Remember 10h/24h and 77h/7d minimum rest hours!',
  },
  {
    abbr: 'MLC 2006',
    fullName: 'Maritime Labour Convention, 2006 (ILO)',
    category: 'people',
    yearAdoptedAndForce: 'Adopted 2006 · In force 20 Aug 2013 ("Seafarers’ Bill of Rights")',
    importance: 'Adopted by the ILO (NOT IMO)—protects SEA contracts, wages, accommodation, food, medical care & repatriation.',
    keyDetails: [
      'Requires MLC Certificate and DMLC Parts I & II for ships ≥500 GT on international voyages.',
      '5 Titles covering minimum age, employment terms, living conditions, welfare & Port State inspection.',
    ],
    dnsTip: 'Classic trick: MLC 2006 is an ILO convention (Geneva), forming the 4th Pillar alongside SOLAS, MARPOL & STCW.',
  },
  {
    abbr: 'COLREG 1972',
    fullName: 'Convention on the International Regulations for Preventing Collisions at Sea',
    category: 'safety',
    yearAdoptedAndForce: 'Adopted 1972 · In force 15 July 1977',
    importance: 'The "Rule of the Road" at sea: 41 rules in 6 Parts + 4 Annexes governing steering, lights, shapes & sound.',
    keyDetails: [
      'Rule 5 Lookout, Rule 6 Safe Speed, Rule 7 Risk of Collision, Rule 10 TSS, Rule 13 Overtaking, Rule 14 Head-on, Rule 15 Crossing, Rule 19 Restricted Visibility.',
    ],
    dnsTip: 'Memorize Rules 5, 13, 14, 15, 18, 19 and light arcs (225°, 112.5°, 135°).',
  },
  {
    abbr: 'UNCLOS',
    fullName: 'United Nations Convention on the Law of the Sea',
    category: 'safety',
    yearAdoptedAndForce: 'Adopted 1982 · In force 16 Nov 1994',
    importance: 'Defines Territorial Sea (12 NM), Contiguous Zone (24 NM), EEZ (200 NM), High Seas, Innocent & Transit Passage.',
    keyDetails: [
      '1 Nautical Mile = 1,852 m = 1 minute of latitude.',
      'Flag State exercises primary jurisdiction on High Seas.',
    ],
    dnsTip: 'Know exact distances: 12 NM Territorial, 24 NM Contiguous, 200 NM EEZ.',
  },
  {
    abbr: 'LL 1966',
    fullName: 'International Convention on Load Lines',
    category: 'safety',
    yearAdoptedAndForce: 'Adopted 1966 · In force 21 July 1968',
    importance: 'Fixes minimum freeboard (Plimsoll Mark) so ships retain safe reserve buoyancy.',
    keyDetails: [
      'Seasonal/density marks: TF, F, T, S, W, WNA.',
      '1988 Protocol introduced the Harmonized System of Survey and Certification (HSSC).',
    ],
    dnsTip: 'Summer (S) passes right through the center of the Plimsoll disc!',
  },
  {
    abbr: 'TONNAGE 1969',
    fullName: 'International Convention on Tonnage Measurement of Ships',
    category: 'safety',
    yearAdoptedAndForce: 'Adopted 1969 · In force 18 July 1982',
    importance: 'Standardized Gross Tonnage (GT, enclosed volume) and Net Tonnage (NT, earning volume).',
    keyDetails: [
      'GT determines SOLAS/MARPOL/ISM thresholds and port/canal dues; replaced old GRT/NRT.',
    ],
    dnsTip: 'GT is dimensionless internal VOLUME, NOT weight!',
  },
  {
    abbr: 'ISM Code',
    fullName: 'International Safety Management Code (SOLAS Ch. IX)',
    category: 'safety',
    yearAdoptedAndForce: 'Adopted 1993 · Mandatory 1 July 1998 (all cargo ≥500 GT 2002)',
    importance: 'Mandates a Safety Management System (SMS), Designated Person Ashore (DPA), DOC (Company) & SMC (Ship).',
    keyDetails: [
      '"Say what you do, do what you say, record it." Covers internal/external audits & non-conformities.',
    ],
    dnsTip: 'DOC = Company (valid 5 yrs, annual verification); SMC = Ship.',
  },
  {
    abbr: 'ISPS Code',
    fullName: 'International Ship and Port Facility Security Code (SOLAS Ch. XI-2)',
    category: 'security',
    yearAdoptedAndForce: 'Adopted 2002 · In force 1 July 2004 (post-9/11)',
    importance: 'Security framework for ships & ports: ISSC certificate, SSO/CSO/PFSO, SSAS & Security Levels 1, 2, 3.',
    keyDetails: [
      'MARSEC Level 1 (Normal), Level 2 (Heightened), Level 3 (Exceptional/Imminent threat).',
      'Requires Declaration of Security (DoS) when interfaces differ in security level.',
    ],
    dnsTip: 'SSAS = Ship Security Alert System (silent covert alert to Flag State/CSO).',
  },
  {
    abbr: 'BWM 2004',
    fullName: 'Ballast Water Management Convention',
    category: 'pollution',
    yearAdoptedAndForce: 'Adopted 2004 · In force 8 Sep 2017 (D-2 mandatory since 8 Sep 2024)',
    importance: 'Stops invasive aquatic organisms transferring via ballast water.',
    keyDetails: [
      'D-1 (Mid-ocean exchange ≥200 NM, ≥200 m) phased out in favour of D-2 (type-approved BWMS UV/electro-chlorination treatment).',
    ],
    dnsTip: 'Ships carry a Ballast Water Record Book & IBWM Certificate.',
  },
  {
    abbr: 'AFS 2001',
    fullName: 'Anti-Fouling Systems Convention',
    category: 'pollution',
    yearAdoptedAndForce: 'Adopted 2001 · In force 17 Sep 2008',
    importance: 'Bans toxic organotin (TBT) hull paints and controls cybutryne (from 2023).',
    keyDetails: ['Ships ≥400 GT carry an International Anti-Fouling System (IAFS) Certificate.'],
    dnsTip: 'TBT caused severe marine shellfish deformities; replaced by biocide-free silicone/foul-release coatings.',
  },
  {
    abbr: 'HKC',
    fullName: 'Hong Kong Convention — Safe & Environmentally Sound Recycling of Ships',
    category: 'pollution',
    yearAdoptedAndForce: 'Adopted 2009 · Entered into force 26 June 2025 (Active in 2026)',
    importance: 'Cradle-to-grave green ship recycling (crucial for Alang, Gujarat!): requires IHM & certified yards.',
    keyDetails: [
      'Applies to ships ≥500 GT on international voyages; must maintain Inventory of Hazardous Materials (IHM) Part I.',
    ],
    dnsTip: 'High-yield 2025–2026 exam topic—entered into force 26 June 2025.',
  },
  {
    abbr: 'OPRC 1990',
    fullName: 'Oil Pollution Preparedness, Response and Co-operation',
    category: 'pollution',
    yearAdoptedAndForce: 'Adopted 1990 · In force 13 May 1995',
    importance: 'Mandates SOPEP (Shipboard Oil Pollution Emergency Plan) & national spill contingency plans.',
    keyDetails: ['SOPEP required under MARPOL Annex I Reg 37 for oil tankers ≥150 GT and all other ships ≥400 GT.'],
    dnsTip: 'Remember threshold: Tankers ≥150 GT, other ships ≥400 GT.',
  },
  {
    abbr: 'Nairobi WRC 2007',
    fullName: 'Nairobi International Convention on the Removal of Wrecks',
    category: 'liability',
    yearAdoptedAndForce: 'Adopted 2007 · In force 14 Apr 2015',
    importance: 'Makes shipowners strictly liable to locate, mark & remove hazardous wrecks in the EEZ.',
    keyDetails: ['Ships ≥300 GT must carry compulsory insurance & Wreck Removal Certificate.'],
    dnsTip: 'Integrated into India’s Merchant Shipping Act 2025.',
  },
  {
    abbr: 'CLC / FUND',
    fullName: 'Civil Liability & IOPC Fund Conventions (Oil Pollution Damage)',
    category: 'liability',
    yearAdoptedAndForce: '1992 Protocols · In force 30 May 1996',
    importance: 'Strict liability on tanker owner + compulsory insurance, backed by IOPC Fund financed by oil receivers.',
    keyDetails: ['Covers persistent oil from tankers; non-tanker fuel oil spills fall under Bunker Convention 2001.'],
    dnsTip: 'Know CLC (tankers) vs Bunker Convention 2001 (ship bunkers).',
  },
  {
    abbr: 'SAR 1979',
    fullName: 'International Convention on Maritime Search and Rescue',
    category: 'safety',
    yearAdoptedAndForce: 'Adopted 1979 · In force 22 June 1985',
    importance: 'Divides oceans into global SAR Regions coordinated by MRCCs regardless of nationality.',
    keyDetails: ['Pairs with SOLAS V/33: Master’s obligation to render assistance to persons in distress at sea.'],
    dnsTip: 'IAMSAR Manual Vol III must be carried on ships.',
  },
  {
    abbr: 'Cape Town 2012',
    fullName: 'Cape Town Agreement — Safety of Fishing Vessels (≥ 24 m)',
    category: 'safety',
    yearAdoptedAndForce: 'Threshold met Feb 2026 · Enters into force 24 Feb 2027',
    importance: 'First binding global safety regime for commercial fishing vessels ≥24 m.',
    keyDetails: ['Triggered in Feb 2026 by Argentina’s accession; covers stability, fire, LSA & curbing IUU fishing.'],
    dnsTip: 'Fresh 2026 update: enters into force Feb 2027.',
  },
  {
    abbr: 'Polar Code',
    fullName: 'International Code for Ships Operating in Polar Waters',
    category: 'safety',
    yearAdoptedAndForce: 'In force 1 Jan 2017 (SOLAS & MARPOL)',
    importance: 'Ice-strengthening, Polar Water Operational Manual (PWOM), Polar Ship Certificate & zero oil/NLS discharge.',
    keyDetails: ['Categories A, B, C; Arctic & Antarctic geographical boundaries differ.'],
    dnsTip: 'Relevant to Northern Sea Route (Murmansk → Yokohama) LNG/cargo transits.',
  },
  {
    abbr: 'IMDG Code',
    fullName: 'International Maritime Dangerous Goods Code (SOLAS Ch. VII)',
    category: 'safety',
    yearAdoptedAndForce: 'Adopted 1965 · Mandatory 1 Jan 2004',
    importance: 'Regulates 9 classes of packaged dangerous goods: packing, marking, placarding, documentation & segregation.',
    keyDetails: ['Class 1 Explosives, 2 Gases, 3 Flammable Liquids, 4 Solids, 5 Oxidizers, 6 Toxic, 7 Radioactive, 8 Corrosive, 9 Misc. Includes EmS & MFAG.'],
    dnsTip: 'Know all 9 IMDG Hazard Classes!',
  },
  {
    abbr: 'IMSBC / IBC / IGC',
    fullName: 'Solid Bulk (IMSBC), Bulk Chemical (IBC) & Gas Carrier (IGC) Codes',
    category: 'safety',
    yearAdoptedAndForce: 'Mandatory 2011 / 1986 / 2016',
    importance: 'Cargo-specific mandatory safety codes under SOLAS.',
    keyDetails: [
      'IMSBC Groups: A (may liquefy—needs TML test!), B (chemical hazards), C (neither).',
      'IBC = chemical tankers (IMO Type 1/2/3); IGC = LNG/LPG gas carriers.',
    ],
    dnsTip: 'Iron ore fines / nickel ore are Group A cargoes requiring Transportable Moisture Limit (TML) verification.',
  },
  {
    abbr: 'FAL 1965 & Athens',
    fullName: 'Facilitation Convention (FAL) & Athens Passenger Convention',
    category: 'security',
    yearAdoptedAndForce: 'FAL 1965 (Single Window 2024) · Athens 1974 / 2002 Protocol',
    importance: 'FAL standardises port clearance via mandatory Maritime Single Window; Athens governs passenger liability.',
    keyDetails: ['FAL cuts port paperwork delays; Athens mandates compulsory passenger carrier insurance.'],
    dnsTip: 'Electronic Maritime Single Window is mandatory in ports under FAL.',
  },
];

export const MARPOL_ANNEXES: MarpolAnnex[] = [
  { annex: 'Annex I', title: 'Prevention of Pollution by Oil', inForce: '2 Oct 1983', keyRules: 'Double hull tankers, Oil Record Book (ORB), OWS max 15 ppm, SOPEP, ≥12 NM from land.' },
  { annex: 'Annex II', title: 'Control of Pollution by Noxious Liquid Substances (NLS)', inForce: '6 Apr 1987', keyRules: 'Categories X, Y, Z, OS; Cargo Record Book & IBC Code.' },
  { annex: 'Annex III', title: 'Harmful Substances in Packaged Form', inForce: '1 Jul 1992', keyRules: 'Links with IMDG Code—marking, labelling, packing, stowage of marine pollutants.' },
  { annex: 'Annex IV', title: 'Prevention of Pollution by Sewage from Ships', inForce: '27 Sep 2003', keyRules: 'Untreated sewage prohibited <12 NM; comminuted/disinfected ≥3 NM at ≥4 kn; STP.' },
  { annex: 'Annex V', title: 'Prevention of Pollution by Garbage from Ships', inForce: '31 Dec 1988', keyRules: 'ZERO discharge of plastics anywhere! Garbage Record Book & Placards.' },
  { annex: 'Annex VI', title: 'Prevention of Air Pollution from Ships', inForce: '19 May 2005', keyRules: '0.50% global S cap; 0.10% ECAs (Med May 2025, Arctic/Norwegian Mar 2026/27); EEXI & CII.' },
];

export const RAPID_FIRE_QA: RapidFireQA[] = [
  { q: 'Name two major ports on India’s west coast.', a: 'JNPT (Nhava Sheva, Maharashtra) and Cochin (Kerala) — plus Deendayal/Kandla, Mumbai, Mormugao, and New Mangalore.' },
  { q: 'What is special about Vizhinjam (Kerala)?', a: 'India’s first deep-draft transshipment port (18–20 m natural draft, up to 24 m), only ~10 NM off the East–West lane, Adani-operated for Kerala Govt; Phase 2 lifts capacity to 5.7 M TEU by 2028.' },
  { q: 'Port and starboard — which is which?', a: 'Facing forward, Port is left (Red light), Starboard is right (Green light). Never say left/right aboard ship.' },
  { q: 'You see a red sidelight on your starboard bow. Action?', a: 'Crossing situation (Rule 15): you are the give-way vessel—take early, substantial action, avoid crossing ahead, pass astern.' },
  { q: 'Difference between SOLAS and MARPOL?', a: 'SOLAS protects life and the ship; MARPOL protects the marine & atmospheric environment from the ship.' },
  { q: 'Why is the Strait of Hormuz vital?', a: 'Only sea exit from the Persian Gulf (~20 million bbl/day of oil & LNG). Bypasses are piped crude to Fujairah (outside Hormuz) and Yanbu.' },
  { q: 'What is Under-Keel Clearance (UKC)?', a: 'Vertical water left under the keel (Channel Depth − Draft); governs tidal windows and squat allowance in shallow channels.' },
  { q: 'Where is the forecastle and where is the engine room?', a: 'Forecastle: raised deck right forward over anchor gear. Engine room: aft below the accommodation block.' },
];

export const DNS_QUIZ_QUESTIONS: DnsQuestion[] = [
  { id: 'q1', category: 'Ports & Straits', question: 'Which strait connects the Persian Gulf with the Gulf of Oman?', options: ['Strait of Malacca', 'Strait of Hormuz', 'Bab-el-Mandeb', 'Strait of Gibraltar'], correctIndex: 1, explanation: 'Hormuz — 21 nm at its narrowest, carrying ~20 million barrels of oil a day.' },
  { id: 'q2', category: 'Ports & Straits', question: 'The Suez Canal joins which two bodies of water?', options: ['Red Sea & Arabian Sea', 'Mediterranean & Red Sea', 'Mediterranean & Black Sea', 'Persian Gulf & Red Sea'], correctIndex: 1, explanation: 'Port Said (Mediterranean) to Suez (Red Sea), 193 km, sea-level with no locks, opened 1869.' },
  { id: 'q3', category: 'Ports & Straits', question: 'Which major inter-oceanic canal has NO locks?', options: ['Panama Canal', 'Kiel Canal', 'Suez Canal', 'Corinth Canal'], correctIndex: 2, explanation: 'Suez is sea-level; Panama lifts ships 26 m into Gatun Lake through 6 lock chambers.' },
  { id: 'q4', category: 'Ports & Straits', question: 'Which was the world’s busiest container port by 2025 throughput?', options: ['Singapore', 'Rotterdam', 'Shanghai', 'Jebel Ali'], correctIndex: 2, explanation: 'Shanghai handled 55.06 million TEU in 2025 (#1); Singapore was #2 with 44.66 million TEU.' },
  { id: 'q5', category: 'India 2026', question: 'India’s first deep-draft mega transshipment port is…', options: ['Vizhinjam (Kerala)', 'Mundra (Gujarat)', 'Vadhavan (Maharashtra)', 'Galathea Bay'], correctIndex: 0, explanation: 'Vizhinjam, Thiruvananthapuram — owned by Kerala Govt (VISL), operated by Adani (AVPPL), 18–20+ m natural draft.' },
  { id: 'q6', category: 'India 2026', question: 'Vizhinjam International Seaport is operated by…', options: ['DP World', 'Adani Vizhinjam Port Pvt Ltd (AVPPL)', 'PSA International', 'Cochin Port Authority'], correctIndex: 1, explanation: 'AVPPL (APSEZ subsidiary) operates Vizhinjam on a 40-year concession from the Government of Kerala.' },
  { id: 'q7', category: 'India 2026', question: 'Which Indian Major Port is riverine, ~200 km from the open sea?', options: ['Paradip', 'Visakhapatnam', 'Syama Prasad Mookerjee Port (Kolkata)', 'Mormugao'], correctIndex: 2, explanation: 'Kolkata (SMP) sits on the Hooghly River with Haldia Dock Complex downstream.' },
  { id: 'q8', category: 'India 2026', question: 'Which is India’s largest container port among the government MAJOR ports?', options: ['Chennai', 'JNPT / Nhava Sheva', 'Kolkata', 'Mumbai'], correctIndex: 1, explanation: 'JNPT (Nhava Sheva). Mundra handles more TEUs overall but is a private non-major port.' },
  { id: 'q9', category: 'India 2026', question: 'Vizhinjam’s natural deep draft is approximately…', options: ['8–10 m', '12–14 m', '18–20 m (up to 24 m)', '35–40 m'], correctIndex: 2, explanation: '18–20+ m natural draft lets 24,000+ TEU ULCVs berth with minimal dredging.' },
  { id: 'q10', category: 'India 2026', question: 'Which is India’s largest commercial (private) port overall?', options: ['Mundra (Adani)', 'Krishnapatnam', 'Dhamra', 'Hazira'], correctIndex: 0, explanation: 'Mundra Port (Gujarat), APSEZ’s flagship.' },
  { id: 'q11', category: 'Ports & Straits', question: 'Which major bunkering hub lies OUTSIDE the Strait of Hormuz?', options: ['Jebel Ali', 'Ras Tanura', 'Fujairah', 'Bandar Abbas'], correctIndex: 2, explanation: 'Fujairah faces the Gulf of Oman—ships bunker here without entering the Strait of Hormuz.' },
  { id: 'q12', category: 'Ports & Straits', question: 'Which Arctic port stays ice-free year-round thanks to the North Atlantic Drift?', options: ['Vladivostok', 'Murmansk', 'St Petersburg', 'Arkhangelsk'], correctIndex: 1, explanation: 'Murmansk on the Barents Sea—western start of the Northern Sea Route.' },
  { id: 'q13', category: 'Ports & Straits', question: 'Bab-el-Mandeb literally translates to…', options: ['Gate of Tears', 'Gateway of Trade', 'Strait of Two Seas', 'Cape of Storms'], correctIndex: 0, explanation: '"Gate of Tears"—connects the Red Sea and Gulf of Aden, split by Perim Island.' },
  { id: 'q14', category: 'Lights & COLREGs', question: 'The port sidelight displays…', options: ['Green, 112.5°', 'Red, 112.5°', 'Red, 225°', 'White, 135°'], correctIndex: 1, explanation: 'Red to port, green to starboard, each 112.5° from dead ahead to 22.5° abaft the beam.' },
  { id: 'q15', category: 'Lights & COLREGs', question: 'A masthead light shows over an unbroken arc of…', options: ['112.5°', '135°', '225°', '360°'], correctIndex: 2, explanation: '225° forward; plus 135° sternlight completes the 360° horizon.' },
  { id: 'q16', category: 'Lights & COLREGs', question: 'Two all-round RED lights in a vertical line signify…', options: ['At anchor', 'Not under command (NUC)', 'Constrained by draft', 'Aground'], correctIndex: 1, explanation: 'NUC (Rule 27a). CBD shows 3 reds; aground shows anchor lights + 2 reds.' },
  { id: 'q17', category: 'Lights & COLREGs', question: 'GREEN over WHITE all-round lights identify a vessel…', options: ['Engaged in trawling', 'Fishing other than trawling', 'On pilotage duty', 'Restricted in manoeuvre'], correctIndex: 0, explanation: 'Trawling = Green over White; Other fishing = Red over White; Pilot = White over Red.' },
  { id: 'q18', category: 'Lights & COLREGs', question: 'At night you see both sidelights and mastheads in line dead ahead. Your action?', options: ['Alter to port', 'Alter to starboard', 'Stop engines only', 'Maintain course'], correctIndex: 1, explanation: 'Rule 14 head-on situation: both vessels alter course to starboard and pass port-to-port.' },
  { id: 'q19', category: 'Lights & COLREGs', question: 'You see only another ship’s white sternlight ahead. You are…', options: ['The stand-on vessel', 'Overtaking her — keep clear', 'Meeting head-on', 'Crossing from starboard'], correctIndex: 1, explanation: 'Rule 13 overtaking: coming up >22.5° abaft her beam, keep clear until finally past & clear.' },
  { id: 'q20', category: 'Lights & COLREGs', question: 'In fog, a power-driven vessel making way sounds…', options: ['1 prolonged blast ≤ 2 min', '2 prolonged blasts ≤ 2 min', '1 prolonged + 2 short', 'Rapid bell 5 s'], correctIndex: 0, explanation: 'Rule 35(a): 1 prolonged if making way; 2 prolonged if stopped; 1 prolonged + 2 short for NUC/RAM/CBD/Sail/Fish/Tow.' },
  { id: 'q21', category: 'Lights & COLREGs', question: 'The daytime black shape for a vessel at anchor is…', options: ['One black ball', 'Two black balls', 'One cylinder', 'Ball–diamond–ball'], correctIndex: 0, explanation: '1 ball forward = anchor; 2 balls = NUC; 3 balls = aground; cylinder = CBD.' },
  { id: 'q22', category: 'Ship & Safety', question: 'Life-saving appliances (lifeboats, lifebuoys, lifejackets) are painted…', options: ['Red', 'SOLAS Orange', 'Yellow', 'Blue'], correctIndex: 1, explanation: 'High-visibility SOLAS international orange for Search & Rescue.' },
  { id: 'q23', category: 'Ship & Safety', question: 'The General Emergency Alarm pattern on board is…', options: ['Continuous ringing', '7 short + 1 prolonged blast', '3 prolonged blasts', '5 short blasts'], correctIndex: 1, explanation: 'Seven short + one prolonged blast sends crew to muster stations.' },
  { id: 'q24', category: 'Ship & Safety', question: 'Single-letter ICS Flag Bravo (red swallow-tail) means…', options: ['Diver down', 'Dangerous cargo (loading/carrying)', 'Man overboard', 'I have a pilot on board'], correctIndex: 1, explanation: 'Bravo = Dangerous cargo; Alpha = Diver down; Oscar = MOB; Hotel = Pilot on board.' },
  { id: 'q25', category: 'Conventions & Bodies', question: 'SOLAS stands for…', options: ['Safety of Life at Sea', 'Safety of Laden Ships', 'Standards of Loading & Safety', 'Safety of Lives and Ships'], correctIndex: 0, explanation: 'International Convention for the Safety of Life at Sea (1974).' },
  { id: 'q26', category: 'Conventions & Bodies', question: 'How many MARPOL Annexes exist, and which covers Air Pollution?', options: ['4 · Annex IV', '5 · Annex V', '6 · Annex VI', '6 · Annex I'], correctIndex: 2, explanation: '6 Annexes: I Oil, II NLS, III Packaged, IV Sewage, V Garbage, VI Air Pollution.' },
  { id: 'q27', category: 'Conventions & Bodies', question: 'Which MARPOL Annex VI ECAs entered into force on 1 March 2026 (NOx Tier III)?', options: ['Red Sea & Persian Gulf', 'Canadian Arctic & Norwegian Sea', 'Bay of Bengal & Arabian Sea', 'Malacca & Singapore Straits'], correctIndex: 1, explanation: 'Med Sea ECA took effect 1 May 2025; Canadian Arctic & Norwegian Sea ECAs entered into force 1 March 2026.' },
  { id: 'q28', category: 'Conventions & Bodies', question: 'The "Seafarers’ Bill of Rights" (MLC 2006) was adopted by…', options: ['IMO', 'ILO (International Labour Organization)', 'UNCTAD', 'IACS'], correctIndex: 1, explanation: 'MLC 2006 is an ILO convention (in force 20 Aug 2013), not IMO.' },
  { id: 'q29', category: 'Conventions & Bodies', question: 'Under the ISM Code, what certificate is issued to the shipping COMPANY?', options: ['ISSC', 'DOC (Document of Compliance)', 'SMC', 'IHM'], correctIndex: 1, explanation: 'DOC is issued to the Company; SMC (Safety Management Certificate) is issued to the Ship.' },
  { id: 'q30', category: 'Conventions & Bodies', question: 'Where is IMO HQ and who is its Secretary-General in 2026?', options: ['Geneva · Kitack Lim', 'London · Arsenio Domínguez', 'London · Kitack Lim', 'Malta · Arsenio Domínguez'], correctIndex: 1, explanation: '4 Albert Embankment, London; Arsenio Domínguez (Panama), backed in Nov 2026 for a second term.' },
  { id: 'q31', category: 'India 2026', question: 'Who is India’s Union Minister of Ports, Shipping & Waterways, and what was DG Shipping renamed in June 2026?', options: ['Nitin Gadkari · DGS', 'Sarbananda Sonowal · DGMA', 'Shantanu Thakur · IMU', 'Mansukh Mandaviya · DGMA'], correctIndex: 1, explanation: 'Sarbananda Sonowal (Cabinet Minister), Shantanu Thakur (MoS), and DG Shipping became DGMA on 23 June 2026 under Shyam Jagannathan, IAS.' },
  { id: 'q32', category: 'India 2026', question: 'Which modern Act (16 Parts, 325 sections) replaced India’s Merchant Shipping Act, 1958?', options: ['MS Act 2020', 'Merchant Shipping Act, 2025', 'Maritime India Act 2024', 'Ports Authority Act 2021'], correctIndex: 1, explanation: 'The Merchant Shipping Act, 2025 (Act 24 of 2025) replaced the 1958 Act with Rules notified in 2026.' },
  { id: 'q33', category: 'Ship & Safety', question: 'The open non-magnetic deck directly above the Navigation Bridge is the…', options: ['Poop deck', 'Monkey island', 'Forecastle', 'Boat deck'], correctIndex: 1, explanation: 'Monkey island—carries Standard Magnetic Compass, radar scanners & Satcom/GPS antennas.' },
  { id: 'q34', category: 'Ship & Safety', question: 'A Capesize bulk carrier is named because…', options: ['Built at Cape Town', 'Too large for Panama/Suez laden and rounds the Cape', 'Loads only at Cape Agulhas', 'Has a cape-shaped bow'], correctIndex: 1, explanation: 'Too wide/deep for Panama & Suez laden, so it takes the Cape of Good Hope or Cape Horn.' },
  { id: 'q35', category: 'Ship & Safety', question: 'Four large spherical tanks visible on deck identify which vessel?', options: ['LPG carrier', 'LNG carrier (Moss-type)', 'Chemical tanker', 'Reefer'], correctIndex: 1, explanation: 'Moss-Rosenberg spherical LNG tanks (~−162 °C); Membrane LNG carriers have flat prismatic decks.' },

  // --- EXPANDED BANK (q36–q90) FOR NON-REPEATING ROTATING SETS ---
  // Ports & Straits (+11 -> 18 total)
  { id: 'q36', category: 'Ports & Straits', question: 'Which strait connects the South China Sea to the Andaman Sea / Indian Ocean?', options: ['Strait of Malacca', 'Lombok Strait', 'Sunda Strait', 'Taiwan Strait'], correctIndex: 0, explanation: 'Strait of Malacca (~900 km long; narrows to ~1.5–1.7 nm at Phillips Channel / Singapore Strait).' },
  { id: 'q37', category: 'Ports & Straits', question: 'Ultra-large crude carriers (>25 m draft) too deep for Malacca divert through which Indonesian strait?', options: ['Makassar & Lombok Straits', 'Bosphorus Strait', 'Strait of Dover', 'Corinth Canal'], correctIndex: 0, explanation: 'Malaccamax draft limit is ~20.5 m; deeper VLCCs take the deep-water Lombok–Makassar corridor.' },
  { id: 'q38', category: 'Ports & Straits', question: 'At the Panama Canal, which ocean entrance lies further EAST?', options: ['Atlantic entrance (Colón)', 'Pacific entrance (Balboa)', 'Both lie on the exact same meridian', 'Corinth entrance'], correctIndex: 1, explanation: 'Due to Panama’s S-curve isthmus, Pacific Balboa (79.57°W) lies east of Atlantic Colón (79.92°W).' },
  { id: 'q39', category: 'Ports & Straits', question: 'What is the maximum Neopanamax vessel beam for Panama’s 2016 expanded locks?', options: ['32.3 m', '40.0 m', '51.25 m', '68.0 m'], correctIndex: 2, explanation: 'Original Panamax locks allow 294.1 × 32.3 m; Neopanamax locks expand to 366 × 51.25 m (15.2 m TFW draft).' },
  { id: 'q40', category: 'Ports & Straits', question: 'Which strait separates Spain and Morocco and links the Atlantic Ocean to the Mediterranean Sea?', options: ['Strait of Messina', 'Strait of Gibraltar', 'Strait of Otranto', 'Dardanelles'], correctIndex: 1, explanation: 'Strait of Gibraltar (~13–14 km at its narrowest point between Spain and Morocco).' },
  { id: 'q41', category: 'Ports & Straits', question: 'Which pair of Turkish Straits links the Black Sea to the Aegean Sea via the Sea of Marmara?', options: ['Hormuz & Bab-el-Mandeb', 'Bosphorus & Dardanelles', 'Dover & Kiel', 'Bering & Tartary'], correctIndex: 1, explanation: 'Ships transit Bosphorus (Istanbul) → Sea of Marmara → Dardanelles → Aegean / Mediterranean.' },
  { id: 'q42', category: 'Ports & Straits', question: 'The Strait of Dover separates the English Channel from which sea?', options: ['Irish Sea', 'Baltic Sea', 'North Sea', 'Norwegian Sea'], correctIndex: 2, explanation: 'Strait of Dover (~33 km narrowest) joins the English Channel and North Sea, regulated by an IMO TSS.' },
  { id: 'q43', category: 'Ports & Straits', question: 'The Kiel Canal in northern Germany saves ~250 NM by linking the North Sea directly to the…', options: ['Black Sea', 'Baltic Sea', 'Adriatic Sea', 'White Sea'], correctIndex: 1, explanation: '98 km lock-operated canal from Brunsbüttel (North Sea) to Kiel-Holtenau (Baltic Sea), bypassing Jutland.' },
  { id: 'q44', category: 'Ports & Straits', question: 'Which artificial Greek waterway has a 21 m width that bars modern large merchant ships?', options: ['Suez Canal', 'Kiel Canal', 'Corinth Canal', 'Manchester Ship Canal'], correctIndex: 2, explanation: 'Corinth Canal (6.4 km, opened 1893) is only 21–24 m wide at rock level—usable only by coasters/yachts.' },
  { id: 'q45', category: 'Ports & Straits', question: 'Rotterdam (Europoort/Maasvlakte) holds which distinction in maritime trade?', options: ['World’s busiest container port', 'Europe’s largest & busiest seaport by cargo tonnage', 'Deepest canal lock in Africa', 'Primary LNG terminal in Alaska'], correctIndex: 1, explanation: 'Rotterdam (~17–20 m draft) is Europe’s #1 cargo/container gateway at the Rhine–Meuse–Scheldt delta.' },
  { id: 'q46', category: 'Ports & Straits', question: 'Cape Agulhas is geographically significant compared to the Cape of Good Hope because it is…', options: ['Further north than Cape Town', 'Africa’s true southernmost point and Atlantic–Indian boundary', 'A sea-level canal', 'Ice-bound every winter'], correctIndex: 1, explanation: 'Cape Agulhas (34°50′S) marks Africa’s southernmost point and the official Atlantic/Indian Ocean boundary.' },

  // India 2026 (+10 -> 18 total)
  { id: 'q47', category: 'India 2026', question: 'How many government-notified Major Ports exist in India with the addition of Vadhavan & Galathea Bay?', options: ['10 Major Ports', '12 Major Ports', '12 + 2 (14 Total Major Ports)', '20 Major Ports'], correctIndex: 2, explanation: 'India’s classic 12 Major Ports (11 Port Authorities + Kamarajar corporate) plus Vadhavan & Galathea Bay.' },
  { id: 'q48', category: 'India 2026', question: 'Where is India’s upcoming Vadhavan deep-draft greenfield Mega Major Port located?', options: ['Palghar, Maharashtra', 'Kutch, Gujarat', 'Tuticorin, Tamil Nadu', 'Puri, Odisha'], correctIndex: 0, explanation: 'Vadhavan (Palghar, north of Mumbai) offers ~18–20 m natural depth (~23 M TEU planned capacity).' },
  { id: 'q49', category: 'India 2026', question: 'Where is the proposed International Container Transshipment Port (ICTT) at Galathea Bay located?', options: ['Lakshadweep Islands', 'Great Nicobar Island (Andaman & Nicobar)', 'Gulf of Mannar', 'Diu Coast'], correctIndex: 1, explanation: 'Galathea Bay on Great Nicobar sits ~40 NM from the Malacca–Singapore east-west shipping trunk.' },
  { id: 'q50', category: 'India 2026', question: 'Which is India’s first corporatized Major Port (registered under the Companies Act rather than a Port Authority)?', options: ['Kamarajar Port (Ennore, TN)', 'Deendayal Port (Kandla)', 'Mormugao Port (Goa)', 'Paradip Port'], correctIndex: 0, explanation: 'Kamarajar Port Ltd (Ennore, Tamil Nadu) is India’s only corporatized Major Port (~67% Chennai Port Authority).' },
  { id: 'q51', category: 'India 2026', question: 'Deendayal Port (Kandla) in Gujarat handles massive bulk/crude cargo inside which tidal gulf?', options: ['Gulf of Khambhat', 'Gulf of Kutch', 'Gulf of Mannar', 'Palk Bay'], correctIndex: 1, explanation: 'Deendayal Port (Kandla) and Vadinar SPM sit along the Gulf of Kutch.' },
  { id: 'q52', category: 'India 2026', question: 'Which Indian Major Port sits inside an island terminal close to the Kochi–Vallarpadam ICTT channel?', options: ['Cochin Port', 'New Mangalore Port', 'V.O. Chidambaranar Port', 'Visakhapatnam Port'], correctIndex: 0, explanation: 'Cochin Port (Kerala) includes Willingdon Island and India’s first ICTT terminal at Vallarpadam.' },
  { id: 'q53', category: 'India 2026', question: 'What major milestone did Vizhinjam Port Phase 2 target as announced through 2026 updates?', options: ['1.0 M TEU by 2035', '5.7 M TEU by December 2028 (₹16,000 Cr)', 'Coal-only export berth', 'Conversion to a naval dockyard'], correctIndex: 1, explanation: 'Phase 2 (₹16,000 Cr) scales Vizhinjam capacity to ~5.7 million TEU by Dec 2028 alongside bunkering.' },
  { id: 'q54', category: 'India 2026', question: 'Who serves as India’s first Director General of Maritime Administration (DGMA) after DG Shipping was renamed in June 2026?', options: ['Arsenio Domínguez', 'Shyam Jagannathan, IAS', 'Sarbananda Sonowal', 'Amitabh Kumar'], correctIndex: 1, explanation: 'Shri Shyam Jagannathan, IAS assumed charge as first DGMA on 23 June 2026 under MS Act 2025.' },
  { id: 'q55', category: 'India 2026', question: 'What significant new capability/scope does India’s Merchant Shipping Act, 2025 introduce over the 1958 Act?', options: ['Bans coastal shipping', 'Covers MASS autonomous vessels, NRI/OCI ownership & e-registry', 'Abolishes Load Lines', 'Transfers pilotage to railway boards'], correctIndex: 1, explanation: 'MS Act 2025 (16 Parts, 325 sections) legalises electronic registry, NRI/OCI vessel ownership, and autonomous craft.' },
  { id: 'q56', category: 'India 2026', question: 'Which pair lists two major IRON ORE / COAL exporting ports on India’s East Coast?', options: ['Mundra & Hazira', 'Paradip & Visakhapatnam', 'Cochin & JNPA', 'Kandla & Veraval'], correctIndex: 1, explanation: 'Paradip (Odisha) and Visakhapatnam (Andhra Pradesh) are leading East Coast dry-bulk/iron-ore/thermal-coal hubs.' },

  // Lights & COLREGs (+10 -> 18 total)
  { id: 'q57', category: 'Lights & COLREGs', question: 'Three all-round RED lights in a vertical line identify which vessel?', options: ['Not Under Command (NUC)', 'Constrained by Her Draft (CBD)', 'Restricted in Ability to Manoeuvre', 'Pilot on duty'], correctIndex: 1, explanation: 'CBD = 3 all-round red lights by night, 1 black cylinder by day (Rule 28).' },
  { id: 'q58', category: 'Lights & COLREGs', question: 'RED–WHITE–RED all-round vertical lights (and Ball–Diamond–Ball by day) signify…', options: ['Engaged in fishing', 'Vessel Restricted in Her Ability to Manoeuvre (RAM)', 'Constrained by Draft', 'Vessel aground'], correctIndex: 1, explanation: 'RAM (Rule 27b): Red–White–Red lights vertically; Ball–Diamond–Ball day shapes.' },
  { id: 'q59', category: 'Lights & COLREGs', question: 'WHITE over RED all-round vertical lights identify which vessel at night?', options: ['Trawler', 'Vessel engaged on pilotage duty', 'Sailing vessel', 'Mineclearance vessel'], correctIndex: 1, explanation: 'Mnemonic: "White Hat over Red Face" = Pilot on duty (Rule 29).' },
  { id: 'q60', category: 'Lights & COLREGs', question: 'In a crossing situation (Rule 15) between two power-driven vessels in sight, which vessel MUST keep clear?', options: ['The vessel that has the other on her own PORT side', 'The vessel that has the other on her own STARBOARD side', 'The smaller vessel only', 'The faster vessel'], correctIndex: 1, explanation: 'Give-way vessel sees the other on her STARBOARD side (showing red sidelight); avoid crossing ahead.' },
  { id: 'q61', category: 'Lights & COLREGs', question: 'A power-driven vessel towing astern where tow length exceeds 200 m exhibits…', options: ['1 masthead light + yellow towing light', '3 vertical masthead lights + yellow towing light above sternlight', '2 all-round green lights', 'Only sidelights'], correctIndex: 1, explanation: 'Tow > 200 m shows 3 vertical mastheads (and a black diamond day shape); ≤ 200 m shows 2 vertical mastheads.' },
  { id: 'q62', category: 'Lights & COLREGs', question: 'Five or more short rapid blasts on the whistle (Rule 34d) mean…', options: ['I am operating astern propulsion', 'Doubt whether the other vessel is taking sufficient action to avoid collision', 'I am altering course to starboard', 'General Emergency Alarm'], correctIndex: 1, explanation: 'Rule 34(d): ≥5 short rapid blasts signal doubt / warning when an approaching ship’s intentions or actions are unclear.' },
  { id: 'q63', category: 'Lights & COLREGs', question: 'What is the arc of visibility of a white sternlight and a yellow towing light?', options: ['112.5°', '135° (67.5° each side from right astern)', '225°', '360°'], correctIndex: 1, explanation: 'Sternlight and towing light each cover 135° astern (225° masthead + 135° sternlight = 360°).' },
  { id: 'q64', category: 'Lights & COLREGs', question: 'Rule 5 of COLREGs mandates that every vessel shall at all times maintain…', options: ['Maximum economical speed', 'A proper look-out by sight and hearing as well as all available means', 'VHF watch on Ch 16 only', 'Autopilot engagement in TSS'], correctIndex: 1, explanation: 'Rule 5 (Look-out): requires sight, hearing, radar, ECDIS, and AIS/VHF—never rely on a single aid.' },
  { id: 'q65', category: 'Lights & COLREGs', question: 'At anchor in fog, a vessel ≥100 m in length sounds…', options: ['1 prolonged blast only', '5 s bell forward + 5 s gong aft ≤ 1 min (optionally 1S–1P–1S warning)', 'Only a horn blast every 2 min', 'Continuous whistle'], correctIndex: 1, explanation: 'Rule 35(g): rapid bell forward (5 s) followed immediately by rapid gong aft (5 s) for ships ≥100 m at intervals ≤1 min.' },
  { id: 'q66', category: 'Lights & COLREGs', question: 'How must a vessel enter or leave a Traffic Separation Scheme (Rule 10) when not using a termination?', options: ['At a 90° angle directly across lanes', 'At as small an angle as practicable to the general direction of traffic flow', 'Only against traffic', 'By stopping engines first'], correctIndex: 1, explanation: 'Enter/leave at lane terminations, or join/leave from the side at as small an angle as practicable; cross at ~90° to traffic flow.' },

  // Conventions & Bodies (+12 -> 18 total)
  { id: 'q67', category: 'Conventions & Bodies', question: 'Which convention sets minimum global training, certification, and watchkeeping standards (plus rest hours)?', options: ['SOLAS', 'STCW 1978 (with 2010 Manila Amendments)', 'Load Lines 1966', 'London Convention'], correctIndex: 1, explanation: 'STCW 1978/2010 requires minimum 10 h rest in any 24 h period and 77 h in any 7-day period.' },
  { id: 'q68', category: 'Conventions & Bodies', question: 'Under STCW Manila Amendments, minimum rest hours in any 24-hour and 7-day period are…', options: ['8 h / 60 h', '10 h / 77 h (max 2 periods, one ≥ 6 h)', '12 h / 84 h', '6 h / 48 h'], correctIndex: 1, explanation: '10 hours rest in 24 h (split into at most 2 periods, one at least 6 h) and 77 hours in 7 days.' },
  { id: 'q69', category: 'Conventions & Bodies', question: 'Which MARPOL Annex enforces an absolute ZERO-DISCHARGE ban on all plastics at sea?', options: ['Annex I (Oil)', 'Annex IV (Sewage)', 'Annex V (Garbage)', 'Annex VI (Air)'], correctIndex: 2, explanation: 'MARPOL Annex V prohibits dumping plastics (synthetics, ropes, nets, bags) anywhere at sea; record in Garbage Record Book.' },
  { id: 'q70', category: 'Conventions & Bodies', question: 'What is the maximum oil content allowed from machinery-space OWS discharge outside Special Areas under MARPOL Annex I?', options: ['5 ppm', '15 ppm (with ODMCS / alarm & auto-stop)', '50 ppm', '100 ppm'], correctIndex: 1, explanation: '15 ppm via approved 15 ppm Bilge Separator + Oil Content Meter while vessel is en route.' },
  { id: 'q71', category: 'Conventions & Bodies', question: 'What is the global MARPOL Annex VI sulphur cap outside Emission Control Areas since 1 Jan 2020?', options: ['0.10% m/m', '0.50% m/m (0.10% m/m inside ECAs)', '1.50% m/m', '3.50% m/m'], correctIndex: 1, explanation: 'IMO 2020 cut global fuel sulphur from 3.50% to 0.50% m/m (and 0.10% inside SOx ECAs).' },
  { id: 'q72', category: 'Conventions & Bodies', question: 'Under the ISPS Code (SOLAS Chapter XI-2), what are the three mandatory security officers?', options: ['CEO, CFO, COO', 'CSO (Company), SSO (Ship), PFSO (Port Facility)', 'Master, Chief Engineer, Bosun', 'PSC, FSC, ILO'], correctIndex: 1, explanation: 'CSO (shore), SSO (on board ship), and PFSO (terminal) coordinate Security Levels 1, 2, and 3.' },
  { id: 'q73', category: 'Conventions & Bodies', question: 'Which 2004 IMO treaty entered into force in 2017 to prevent invasive aquatic species via ship ballast?', options: ['AFS Convention', 'BWM Convention (Regulation D-1 exchange / D-2 BWMS)', 'Nairobi WRC', 'Intervention Convention'], correctIndex: 1, explanation: 'Ballast Water Management Convention: Regulation D-2 biological treatment became mandatory across all vessels by Sept 2024.' },
  { id: 'q74', category: 'Conventions & Bodies', question: 'Which treaty entered into force on 26 June 2025 requiring an Inventory of Hazardous Materials (IHM Part I)?', options: ['Cape Town Agreement', 'Hong Kong International Convention (Ship Recycling)', 'Bunkers Convention', 'PAL 1974'], correctIndex: 1, explanation: 'Hong Kong Convention mandates certified IHM Part I onboard ships ≥500 GT on international voyages.' },
  { id: 'q75', category: 'Conventions & Bodies', question: 'Which convention governs maritime zones: 12 NM Territorial Sea and 200 NM Exclusive Economic Zone (EEZ)?', options: ['SOLAS', 'UNCLOS 1982 ("Constitution for the Oceans")', 'MARPOL', 'SAR 1979'], correctIndex: 1, explanation: 'UNCLOS (Montego Bay, 1982; in force 1994) defines Territorial Sea (12 NM), Contiguous Zone (24 NM), and EEZ (200 NM).' },
  { id: 'q76', category: 'Conventions & Bodies', question: 'Which treaty’s compliance is checked physically on a hull’s freeboard & Plimsoll disk?', options: ['TONNAGE 1969', 'Load Lines Convention, 1966 (LL 66)', 'ISPS Code', 'MLC 2006'], correctIndex: 1, explanation: 'International Convention on Load Lines (1966) ensures reserve buoyancy, watertight integrity & seasonal draft limits.' },
  { id: 'q77', category: 'Conventions & Bodies', question: 'Under UNCLOS & SAR 1979, who carries the fundamental duty to render assistance to persons in distress at sea?', options: ['Only coast guards', 'Every ship Master, insofar as possible without serious danger to ship/crew', 'Only nuclear vessels', 'Flag State diplomats'], correctIndex: 1, explanation: 'UNCLOS Art 98 & SOLAS Ch V Reg 33 obligate every Master to proceed with all speed to assist persons in distress.' },
  { id: 'q78', category: 'Conventions & Bodies', question: 'What event triggered the adoption of the very first SOLAS Convention in 1914?', options: ['Exxon Valdez oil spill (1989)', 'Sinking of RMS Titanic (April 1912)', 'Suez Crisis (1956)', 'MV Wakashio grounding (2020)'], correctIndex: 1, explanation: 'Over 1,500 lives lost aboard RMS Titanic (1912) led to SOLAS 1914 (lifeboats for all, iceberg patrol, 24h radio watch).' },

  // Ship & Safety (+12 -> 18 total)
  { id: 'q79', category: 'Ship & Safety', question: 'Why is a Bulbous Bow fitted below a merchant ship’s waterline at the stem?', options: ['To store spare anchors', 'Creates a trough wave that cancels bow wave & cuts hull resistance ~10–15%', 'To hold drinking water', 'To spin the bow thruster'], correctIndex: 1, explanation: 'Bulbous bow’s secondary wave destructively interferes with the primary bow wave, improving fuel efficiency.' },
  { id: 'q80', category: 'Ship & Safety', question: 'Under SOLAS, electro-hydraulic steering gear must turn the rudder hard-over from 35° one side to 30° opposite within…', options: ['10 seconds', '28 seconds', '60 seconds', '2 minutes'], correctIndex: 1, explanation: 'SOLAS Ch II-1 Reg 29 requires 35° on one side to 30° on the other side in ≤28 seconds at max service speed.' },
  { id: 'q81', category: 'Ship & Safety', question: 'Why do ships moving forward in shallow water experience "Squat"?', options: ['Fuel tanks become heavier', 'Accelerated water flow under the hull drops pressure (Bernoulli), increasing draft & trim', 'Salinity spikes near ports', 'Propeller pitch reverses'], correctIndex: 1, explanation: 'Squat ≈ Cb × V² / 100 (or doubled in confined channels) reduces Under-Keel Clearance (UKC) as speed rises.' },
  { id: 'q82', category: 'Ship & Safety', question: 'What atmospheric checks are mandatory BEFORE entering any enclosed space on board?', options: ['Wind speed & visibility', 'O₂ ≥ 20.9%, Flammable gases < 1% LEL, and Toxic gases (H₂S/CO) within TLV', 'Barometric pressure only', 'Salt content check'], correctIndex: 1, explanation: 'Test bottom/middle/top layers with calibrated multi-gas meter + Enclosed Space Entry Permit + standby attendant.' },
  { id: 'q83', category: 'Ship & Safety', question: 'At what depth does a liferaft’s Hydrostatic Release Unit (HRU) automatically sever the painter if a ship sinks?', options: ['0.2 m', '1.5 m to 4.0 m depth', '15 m depth', '50 m depth'], correctIndex: 1, explanation: 'HRU pressure-activates at 1.5–4 m; liferaft floats free, inflates via painter pull, then the weak link breaks so it doesn’t sink with the ship.' },
  { id: 'q84', category: 'Ship & Safety', question: 'What frequency does a GMDSS EPIRB transmit to Cospas-Sarsat satellites in distress?', options: ['121.5 MHz only', '406 MHz (with 121.5 MHz homing)', '156.8 MHz (Ch 16)', '9 GHz X-band'], correctIndex: 1, explanation: 'EPIRB sends 406 MHz digital distress ID (+ GPS position); SART responds on 9 GHz X-band radar with 12 dots.' },
  { id: 'q85', category: 'Ship & Safety', question: 'Why MUST the Emergency Fire Pump be located outside the main Engine Room?', options: ['To cool cargo containers', 'So fire inside the main engine room cannot disable fire-main pressure', 'Because it runs on wind power', 'To pump fresh water to galley'], correctIndex: 1, explanation: 'Independent power + sea suction outside machinery space ensures continuous fire-main supply if E/R is evacuated.' },
  { id: 'q86', category: 'Ship & Safety', question: 'What does a ship’s Plimsoll Mark line "TF" stand for above "F" and "S"?', options: ['Total Fuel', 'Tropical Fresh Water', 'Thermal Freeboard', 'Tonnage Factor'], correctIndex: 1, explanation: 'TF (Tropical Fresh), F (Fresh), T (Tropical), S (Summer load line through disc centre), W (Winter), WNA (Winter North Atlantic).' },
  { id: 'q87', category: 'Ship & Safety', question: 'When moving from salt water (1.025 t/m³) into fresh river water (1.000 t/m³), a ship’s draft…', options: ['Decreases because fresh water is lighter', 'Increases because less dense water needs greater displaced volume', 'Stays unchanged', 'Drops by 10 metres'], correctIndex: 1, explanation: 'Lower density (1.000) reduces buoyancy per m³, so the hull sinks deeper by the Fresh Water Allowance (FWA = Δ / 4·TPC).' },
  { id: 'q88', category: 'Ship & Safety', question: 'What is the "Snap-Back Zone" during mooring operations on the forecastle or poop deck?', options: ['Area inside the wheelhouse', 'High-risk deck area where a parted synthetic mooring rope recoils violently', 'Fuel bunkering manifold', 'Chain locker drain'], correctIndex: 1, explanation: 'Never stand in the bight or snap-back arc of a taut hawser; synthetic lines stretch & whip lethally if parted.' },
  { id: 'q89', category: 'Ship & Safety', question: 'Single-letter ICS Flag "Oscar" (diagonal yellow/red) hoisted aboard indicates…', options: ['Pilot on board', 'Man Overboard (MOB)', 'Keep clear of diving', 'Request free pratique'], correctIndex: 1, explanation: 'Oscar = Man Overboard; Alpha = Diver down; Hotel = Pilot on board; Quebec = Vessel healthy / request free pratique.' },
  { id: 'q90', category: 'Ship & Safety', question: 'What are the three components of the Fire Triangle (and 4th element in the Fire Tetrahedron)?', options: ['Water, Foam, CO₂', 'Fuel, Heat, Oxygen (+ Chemical Chain Reaction)', 'Steam, Smoke, Ash', 'Nitrogen, Argon, Spark'], correctIndex: 1, explanation: 'Remove Heat (cooling), Oxygen (smothering), Fuel (starving), or break the Chemical Chain Reaction (dry powder/clean agent).' },

  // Ship Types & Cargo (All 10 Major Vessel Classes + Tonnage/Architecture -> 18 total)
  { id: 'q91', category: 'Ship Types & Cargo', question: 'How do ULCV Container Ships align stacked boxes safely inside deep holds against rolling?', options: ['Wooden wedges only', 'Vertical steel cell guides + twistlocks & lashing bridges', 'Loose grain boards', 'Hydraulic car ramps'], correctIndex: 1, explanation: 'Cellular holds use vertical steel cell guides below deck and lashing bridges + twistlocks above deck (TEU = 20 ft, FEU = 40 ft).' },
  { id: 'q92', category: 'Ship Types & Cargo', question: 'What cargo capacity unit describes the size of an Ultra Large Container Vessel (ULCV)?', options: ['CEU (Car Equivalent Units)', 'TEU (Twenty-foot Equivalent Units)', 'Cubic metres at −162 °C', 'Barrels per hour'], correctIndex: 1, explanation: 'TEU measures 20-foot container units; modern ULCVs exceed 24,000 TEU (~400 m LOA × 61 m beam).' },
  { id: 'q93', category: 'Ship Types & Cargo', question: 'Which mandatory IMO Code governs safe carriage of unpackaged solid bulk cargo (coal, ore, grain concentrates) on Bulk Carriers?', options: ['IGC Code', 'IMSBC Code', 'IBC Code', 'ISPS Code'], correctIndex: 1, explanation: 'IMSBC Code prevents liquefaction, self-heating, and chemical hazards in dry bulk holds.' },
  { id: 'q94', category: 'Ship Types & Cargo', question: 'How can an officer visually distinguish a Bulk Carrier from a Crude Oil Tanker on the horizon?', options: ['Bulkers have red hulls; tankers never do', 'Bulkers have raised box-like hatch covers (+ deck cranes if geared); Crude Tankers have flush decks, catwalk & pipelines', 'Tankers always have tall white floating-garage hulls', 'Bulkers carry stern ramps'], correctIndex: 1, explanation: 'Bulk carriers have tall coaming hatch covers along decks; tankers have low freeboard, flush decks, pipelines & midship manifold.' },
  { id: 'q95', category: 'Ship Types & Cargo', question: 'Why is an Inert Gas System (IGS) mandatory on Crude Oil Tankers ≥20,000 DWT?', options: ['To freeze crude cargo', 'Keeps tank O₂ below 8% by volume to prevent explosive hydrocarbon atmospheres', 'To clean sea water ballast', 'To power deck cranes'], correctIndex: 1, explanation: 'Inert flue gas or nitrogen blankets cargo tanks (O₂ < 8%, typically < 5%) so hydrocarbon vapour cannot ignite.' },
  { id: 'q96', category: 'Ship Types & Cargo', question: 'At approximately what temperature is Liquefied Natural Gas (LNG / methane) carried at near-atmospheric pressure?', options: ['0 °C', '−42 °C', '−162 °C', '−269 °C'], correctIndex: 2, explanation: 'LNG liquefies at ~−162 °C (cutting volume ~600×); many LNG carriers burn natural Boil-Off Gas (BOG) as fuel.' },
  { id: 'q97', category: 'Ship Types & Cargo', question: 'How do LNG Carriers differ from LPG Carriers in cargo temperature and tank containment?', options: ['LPG is colder (−162 °C) than LNG', 'LNG is carried near −162 °C (Moss/Membrane tanks, IGC Code); LPG propane boils around −42 °C and may use pressurised, semi-ref, or VLGC tanks', 'LPG is always solid bulk', 'Only LNG follows the IGC Code'], correctIndex: 1, explanation: 'Both follow IGC Code, but Methane/LNG needs −162 °C cryo containment while Propane/LPG boils at −42 °C.' },
  { id: 'q98', category: 'Ship Types & Cargo', question: 'What external deck feature identifies a Pure Car & Truck Carrier (PCTC / Ro-Ro)?', options: ['Giant spherical domes', 'Tall boxy white "floating-garage" superstructure & heavy quarter stern ramp', 'Longitudinal oil pipelines', 'Rotary drilling tower'], correctIndex: 1, explanation: 'PCTCs carry 2,000–9,000+ CEU on open multi-tier vehicle decks via stern/side ramps—high windage & free-surface risk.' },
  { id: 'q99', category: 'Ship Types & Cargo', question: 'Why must Chemical Tankers carry an IMO Certificate of Fitness under the IBC Code & MARPOL Annex II?', options: ['For carrying dry timber', 'Ranks toxic/reactive chemicals into IMO Type 1, 2, or 3 double-hull containment with individual Framo deepwell pumps & stainless tanks', 'To exempt them from Load Lines', 'Only for domestic river barges'], correctIndex: 1, explanation: 'IMO Type 1 (most severe hazard), Type 2, and Type 3 govern tank location/damage stability; individual stainless pumps avoid cross-contamination.' },
  { id: 'q100', category: 'Ship Types & Cargo', question: 'What defines a "Geared" General Cargo / Multipurpose (MPP) vessel compared with a Gearless ship?', options: ['Has twin-screw engines', 'Carries its own heavy-lift deck cranes & tween-decks for breakbulk/project cargo in unequipped ports', 'Can only load container ships', 'Uses stern ramps only'], correctIndex: 1, explanation: 'Geared vessels handle cargo independently with shipboard cranes/derricks; gearless vessels rely completely on shore gantry/grab cranes.' },
  { id: 'q101', category: 'Ship Types & Cargo', question: 'Which vessel type relies on insulated holds and strict controlled-atmosphere (O₂/CO₂/humidity) logs for bananas, meat & dairy?', options: ['Bulk Carrier', 'Refrigerated Cargo Ship (Reefer) / Reefer Container Vessel', 'VLCC Crude Tanker', 'AHTS Vessel'], correctIndex: 1, explanation: 'Specialized sleek white reefers maintain cargo-specific chilling (−30 °C to +14 °C) and air-renewal rates.' },
  { id: 'q102', category: 'Ship Types & Cargo', question: 'Which Offshore Support Vessel (OSV) class is specifically equipped with a stern roller, heavy winches & high Bollard Pull to tow rigs and handle anchors?', options: ['PCTC Car Carrier', 'AHTS (Anchor Handling Tug Supply)', 'Capesize Bulker', 'Moss LNG Carrier'], correctIndex: 1, explanation: 'AHTS handles deepwater rig anchors & towing; PSVs (Platform Supply) deliver mud, pipes & deck cargo—most use DP2/DP3 dynamic positioning.' },
  { id: 'q103', category: 'Ship Types & Cargo', question: 'How does Dynamic Positioning (DP1 / DP2 / DP3) hold an offshore vessel stationary near an oil platform?', options: ['Drops four concrete blocks', 'Computer-controlled thrusters + DGPS/hydroacoustic/laser sensors automatically counter wind, wave & current without anchors', 'Ties ropes to the seabed', 'Drifts freely engines-stopped'], correctIndex: 1, explanation: 'DP maintains heading and exact coordinates automatically; DP2/DP3 retain position even after any single active failure.' },
  { id: 'q104', category: 'Ship Types & Cargo', question: 'What is Deadweight Tonnage (DWT) on a merchant vessel?', options: ['Internal enclosed volume of the ship', 'Total carrying capacity in tonnes: Cargo + Fuel + Fresh Water + Ballast + Stores + Crew (Loaded Displacement − Lightship)', 'Weight of empty steel hull only', 'Net profit per voyage'], correctIndex: 1, explanation: 'DWT is weight capacity in metric tonnes (Loaded Δ − Lightship); Gross Tonnage (GT) is a dimensionless volume index.' },
  { id: 'q105', category: 'Ship Types & Cargo', question: 'Which statement about Gross Tonnage (GT) under TONNAGE 1969 is TRUE in a DNS interview?', options: ['GT is measured in metric tonnes of cargo weight', 'GT is a dimensionless index of ALL enclosed spaces, used for SOLAS/MARPOL thresholds & port dues', 'GT equals Lightship plus Ballast', 'GT is smaller than Net Tonnage'], correctIndex: 1, explanation: 'GT = K₁ × V (logarithmic volume formula, unitless). Cargo capacity is DWT; GT governs regulations (e.g., ≥500 GT SOLAS/ISM/ISPS).' },
  { id: 'q106', category: 'Ship Types & Cargo', question: 'What does Length Between Perpendiculars (LBP) measure in Naval Architecture?', options: ['Tip of bulbous bow to flagstaff', 'Horizontal distance between Forward Perpendicular (FP at bow waterline) and Aft Perpendicular (AP at rudder stock)', 'Maximum width of bridge wings', 'Height of monkey island'], correctIndex: 1, explanation: 'LOA is extreme length tip-to-tip; LBP (FP to AP) is the key hydrostatics/stability calculation length.' },
  { id: 'q107', category: 'Ship Types & Cargo', question: 'What hull structural hazard makes "Hogging" and "Sagging" peak near Midships?', options: ['Anchor windlass brake noise', 'Longitudinal bending moments when wave crests support midships (Hogging) or ends (Sagging), flexing the parallel middle body', 'Paint thickness on funnel', 'Rudder stock diameter'], correctIndex: 1, explanation: 'Loading calculators monitor Shear Force (SF) and Bending Moment (BM) limits so hull girder stresses stay safe at sea & in port.' },
  { id: 'q108', category: 'Ship Types & Cargo', question: 'A bulk cargo carrier shifting from Panamax (~52–80k DWT) to Valemax (~400k DWT VLOC) cannot load grain into partial slack holds without checking…', options: ['Freeboard letter height', 'Grain Stability & Heeling Moment (International Grain Code) / sequential hold loading stresses', 'Pilot flag colour', 'Galley oven temperature'], correctIndex: 1, explanation: 'Grain settles and flows easily—full/trimmed holds and intact stability criteria prevent catastrophic list.' },

  // Buoys, Signals, Weather & Navigation (IALA, Flares, Pipelines, Weather, Compasses -> 18 total)
  { id: 'q109', category: 'Buoys, Signals & Met', question: 'In IALA Maritime Buoyage Region A (including India, Europe, Asia, Africa), when entering harbour FROM SEAWARD, what colour & shape mark the PORT hand side?', options: ['Green Cone (point up) — "Red Right Returning"', 'Red Can / Cylindrical — Red to Port, Green to Starboard when entering', 'Yellow Cross', 'Black–Yellow–Black'], correctIndex: 1, explanation: 'Region A = Red to Port when entering from seaward. Region B (Americas/Japan/Korea/Philippines) reverses Lateral colours ("Red Right Returning").' },
  { id: 'q110', category: 'Buoys, Signals & Met', question: 'If you see a buoy painted Black–Yellow–Black with two black cones BASE-TO-BASE (Egg shape) flashing Q(3) every 10 s, where does safe water lie?', options: ['North of the mark', 'East of the mark ("East = Egg", 3 o’clock)', 'South of the mark', 'West of the mark'], correctIndex: 1, explanation: 'East Cardinal = B-Y-B bands, cones base-to-base, 3 flashes (3 o’clock). Safe water lies to the East.' },
  { id: 'q111', category: 'Buoys, Signals & Met', question: 'A West Cardinal Mark shows two black cones POINT-TO-POINT (Wineglass) and flashes how many quick white flashes?', options: ['Continuous Quick', '3 flashes (Q3)', '6 flashes + 1 long flash', '9 flashes (Q9 every 15 s — 9 o’clock)'], correctIndex: 3, explanation: 'Clock-face rule: North = continuous, East = 3, South = 6 + Long Flash, West = 9 ("West = Wineglass", Y-B-Y).' },
  { id: 'q112', category: 'Buoys, Signals & Met', question: 'An Isolated Danger Mark over a small rock pinnacle shows what day/light signature?', options: ['Red/White vertical stripes · LFl 10 s', 'Black–Red–Black bands · 2 Black Spheres vertical · White Fl(2)', 'All Yellow · "X" topmark', 'Blue/Yellow vertical stripes'], correctIndex: 1, explanation: 'BRB bands + 2 vertical black spheres + White Group Flashing (2) means navigable water surrounds a small isolated danger.' },
  { id: 'q113', category: 'Buoys, Signals & Met', question: 'What does a Red-and-White vertically striped buoy with a single Red Sphere topmark (White LFl 10 s / Morse "A") signify?', options: ['Newly sunken wreck', 'Safe Water Mark (Fairway / Mid-channel / Landfall — navigable all around)', 'Do not anchor spoil ground', 'South Cardinal hazard'], correctIndex: 1, explanation: 'Safe Water Mark indicates safe navigable water on all sides (commonly marks pilot boarding / landfall buoys).' },
  { id: 'q114', category: 'Buoys, Signals & Met', question: 'What buoy shows alternating Blue & Yellow vertical stripes and alternating Blue/Yellow light (Al.Oc.BuY) with a vertical Yellow Cross?', options: ['Special Mark for cables', 'Emergency Wreck Marking Buoy over a newly sunken uncharted wreck', 'Preferred Channel Port mark', 'Mooring buoy'], correctIndex: 1, explanation: 'Placed immediately over new wrecks until charted/removed; distinct blue-yellow flashing prevents confusion with navigation buoys.' },
  { id: 'q115', category: 'Buoys, Signals & Met', question: 'How high does a SOLAS Red Parachute Rocket Flare ascend, and what is its minimum burn duration / intensity?', options: ['50 m height · 10 s · 1,000 cd', '~300 m height · burns ≥ 40 s at 30,000 candela (visible ~20–25 NM)', '100 m height · white smoke 60 s', '10 m height · green flame'], correctIndex: 1, explanation: 'Rocket flares reach ~300 m (≥40 s, 30,000 cd); Red Hand Flares burn ≥60 s at 15,000 cd; Orange Smoke floats ≥3 min (daytime).' },
  { id: 'q116', category: 'Buoys, Signals & Met', question: 'Under ISO 14726 Engine Room pipeline colour coding, which colours identify Fire-Fighting, Fuel Oil, and Sea Water pipes?', options: ['Blue, Green, Black', 'Red (Fire), Brown (Fuel Oil), Green (Sea Water)', 'Silver, Violet, Maroon', 'Yellow, White, Grey'], correctIndex: 1, explanation: 'ISO 14726: Red = Fire main/CO₂, Brown = Fuel Oil, Green = Sea Water, Blue = Fresh Water, Yellow Ochre = Flammable Gas, Silver = Steam.' },
  { id: 'q117', category: 'Buoys, Signals & Met', question: 'On the Beaufort Wind Scale, what Force and wind speed define a "Hurricane" force storm?', options: ['Force 8 (34–40 knots)', 'Force 10 (48–55 knots)', 'Force 12 (≥ 64 knots / ≥ 118 km/h)', 'Force 6 (22–27 knots)'], correctIndex: 2, explanation: 'Beaufort Force 8 = Gale (34–40 kt); Force 10 = Storm (48–55 kt); Force 12 = Hurricane (≥64 kt, colossal seas).' },
  { id: 'q118', category: 'Buoys, Signals & Met', question: 'According to Buys Ballot’s Law in the NORTHERN Hemisphere, if you face the wind, where lies the LOW pressure centre?', options: ['Directly ahead of you', 'On your RIGHT side (8–12 points / ~90°–135° to your right)', 'On your LEFT side', 'Directly astern'], correctIndex: 1, explanation: 'Northern Hemisphere: face wind → Low pressure is on your RIGHT (air spirals counter-clockwise around lows). Southern Hemisphere reverses to LEFT.' },
  { id: 'q119', category: 'Buoys, Signals & Met', question: 'In the Northern Hemisphere, why is the RIGHT-HAND semicircle of a Tropical Revolving Storm (Cyclone) called the "Dangerous Semicircle"?', options: ['Winds blow ships away from the path cleanly', 'Cyclone forward speed adds to rotary wind speed AND winds blow vessels toward the storm track ahead', 'It always has zero waves', 'Barometer rises inside it'], correctIndex: 1, explanation: 'To escape the Dangerous Semicircle in the N. Hemisphere, keep wind on STARBOARD bow and make maximum speed away.' },
  { id: 'q120', category: 'Buoys, Signals & Met', question: 'How does "Advection Fog" (Sea Fog) form at sea?', options: ['Rapid nighttime cooling over dry inland deserts', 'Warm moist air moves over a cold ocean current (e.g., Labrador / Benguela Current) and cools below dew point', 'Cold dry air passing over frozen sea ice', 'Heavy midday tropical rain'], correctIndex: 1, explanation: 'Advection fog is the chief coastal/ocean fog hazard (persistent both day and night until wind direction changes).' },
  { id: 'q121', category: 'Buoys, Signals & Met', question: 'What is the difference between Magnetic "Variation" and Compass "Deviation"?', options: ['Both depend only on ship’s hull steel', 'Variation is Earth’s angle between True North & Magnetic North (varies by place/year); Deviation is ship’s local iron/magnetic field error (varies by heading)', 'Deviation is printed on paper charts', 'Variation is always zero'], correctIndex: 1, explanation: 'Compass → Deviation → Magnetic → Variation → True ("Can Dead Men Vote Twice At Elections").' },
  { id: 'q122', category: 'Buoys, Signals & Met', question: 'Which warm western-boundary ocean current flows northeastward off Japan, paralleling key East Asia–Pacific shipping lanes?', options: ['Humboldt Current', 'Benguela Current', 'Kuroshio Current', 'Labrador Current'], correctIndex: 2, explanation: 'Kuroshio (Pacific) and Gulf Stream (Atlantic) are strong warm currents; Agulhas flows southwest off South Africa.' },
  { id: 'q123', category: 'Buoys, Signals & Met', question: 'During Spring Tides (Full Moon & New Moon), how do Tidal Range and High Water compare to Neap Tides?', options: ['Tidal range is at a minimum', 'Sun, Moon & Earth align (syzygy), producing MAXIMUM tidal range (highest highs and lowest lows)', 'Tides stop completely for 48 hours', 'High water occurs only once a month'], correctIndex: 1, explanation: 'Syzygy aligns solar and lunar tide-generating forces → Spring tides. Quadrature (Quarter Moons) → smaller Neap tides.' },
  { id: 'q124', category: 'Buoys, Signals & Met', question: 'Which Man Overboard (MOB) recovery turn brings the ship back along her EXACT reciprocal track in poor visibility or delayed action?', options: ['Anderson (Single) Turn', 'Williamson Turn (60° toward MOB side, then hard-over opposite at heading − 60°)', 'Turning circle at idle', 'Scharnow Turn from stop'], correctIndex: 1, explanation: 'Anderson (Single) Turn is fastest when MOB is sighted immediately in clear water; Williamson Turn puts the ship cleanly back on its reciprocal track.' },
  { id: 'q125', category: 'Buoys, Signals & Met', question: 'Under SOLAS Ch V Reg 23, what is the MAXIMUM vertical climb allowed on a single flexible Pilot Ladder before a Combination Accommodation Ladder is mandatory?', options: ['3 metres', '9 metres', '18 metres', '25 metres'], correctIndex: 1, explanation: 'Pilot ladder alone is permitted only when climb from water is ≥ 1.5 m and ≤ 9 m; above 9 m freeboard, rig a combination ladder.' },
  { id: 'q126', category: 'Buoys, Signals & Met', question: 'Under COLREGs Rule 6, which factor must an Officer of the Watch (OOW) consider when determining "Safe Speed"?', options: ['Company fuel bonus only', 'Visibility, traffic density, ship stopping distance/manoeuvrability, night background shore lights & wind/sea/draft', 'Highest possible RPM regardless of fog', 'Time of crew dinner'], correctIndex: 1, explanation: 'Rule 6 requires speed suited to prevailing conditions so effective collision-avoidance action can be taken within safe distance.' },
];
