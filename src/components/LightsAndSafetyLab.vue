<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  AlertTriangle,
  Bell,
  Compass,
  Eye,
  EyeOff,
  Flag,
  Flame,
  Lightbulb,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-vue-next';
import {
  BOARD_ALARMS,
  CODE_FLAGS,
  IALA_BUOYS,
  MANOEUVRING_SOUND_SIGNALS,
  NAV_LIGHT_ARCS,
  SAFETY_COLORS,
  VESSEL_SCENARIOS,
  type VesselSignalScenario,
} from '../data/lightsAndSafety';

const activeTab = ref<'lights' | 'buoys' | 'safety' | 'sound' | 'flags'>('lights');
const selectedScenario = ref<VesselSignalScenario>(VESSEL_SCENARIOS[0]!);
const blindTestMode = ref<boolean>(false);
const revealed = ref<boolean>(false);
const colorFilter = ref<'All' | 'IMO / ISO Safety' | 'ISO 14726 Pipeline' | 'Pyrotechnics & LSA'>('All');

// Live Encounter Simulator controls
const targetBearing = ref<number>(45); // Bearing from you (0=Ahead, 90=Stbd Beam, 180=Astern, 270=Port Beam)
const targetHeading = ref<number>(270); // Target's true heading
const targetRangeNm = ref<number>(3.0);
const isOver50m = ref<boolean>(true);
const showArcs = ref<boolean>(true);
const soundEnabled = ref<boolean>(true);

// Web Audio API Ship Whistle & Bell synthesizer
let audioCtx: AudioContext | null = null;
function playAudioPattern(pattern: ['s' | 'l' | 'b' | 'p', number][]) {
  if (!soundEnabled.value || typeof window === 'undefined') return;
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  if (!AC) return;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  let offset = 0;
  for (const [kind, dur] of pattern) {
    if (kind === 'p') {
      offset += dur;
      continue;
    }
    const t = audioCtx.currentTime + offset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    if (kind === 's') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(505, t + dur);
    } else if (kind === 'l') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(236, t + dur);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1750, t);
      osc.frequency.exponentialRampToValueAtTime(1580, t + Math.min(dur, 0.22));
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.04);
    offset += dur;
  }
}

// Relative aspect: angle FROM target's bow clockwise TO you (line of sight = targetBearing + 180)
const relativeAspectDeg = computed(() => {
  const losFromTarget = (targetBearing.value + 180) % 360;
  return (losFromTarget - targetHeading.value + 360) % 360;
});

// Determine which sector lights are visible to YOU from that aspect
const visibleSectorLights = computed(() => {
  const sc = selectedScenario.value;
  const asp = relativeAspectDeg.value; // 0 = dead ahead of target, 90 = stbd side, 180 = astern, 270 = port side
  const showsPort = sc.hasSidelightsWhenUnderway && (asp >= 247.5 || asp <= 3);
  const showsStbd = sc.hasSidelightsWhenUnderway && (asp <= 112.5 || asp >= 357);
  const showsMasthead = sc.hasMasthead && (asp <= 112.5 || asp >= 247.5);
  const showsStern = sc.hasSidelightsWhenUnderway && asp > 112.5 && asp < 247.5;
  return { showsPort, showsStbd, showsMasthead, showsStern };
});

// Vertical/stern lights actually visible from YOUR bridge at the current relative aspect
const bridgeVerticalLights = computed(() => {
  const sc = selectedScenario.value;
  const { showsMasthead, showsStern } = visibleSectorLights.value;

  if (sc.id === 'pdv-50') {
    if (showsStern) {
      return [{ label: 'Sternlight (White)', color: 'white' as const, position: 'stern' as const }];
    }
    return sc.nightLights.filter(
      (l) =>
        (l.position === 'top' || l.position === 'mid') &&
        (isOver50m.value || l.position !== 'top') &&
        showsMasthead
    );
  }

  if (sc.id === 'towing') {
    if (showsStern) {
      return [
        { label: 'Towing Light (Yellow)', color: 'yellow' as const, position: 'top' as const },
        { label: 'Sternlight (White)', color: 'white' as const, position: 'stern' as const },
      ];
    }
    return sc.nightLights.filter((l) => l.position === 'top');
  }

  // All-round lights (NUC, RAM, CBD, Pilot, Fishing, Anchor, Aground, Mineclearance) show 360 deg
  return sc.nightLights.filter((l) =>
    ['top', 'mid', 'low', 'stern'].includes(l.position)
  );
});

// Live COLREGs Verdict based on encounter geometry & vessel status
const encounterVerdict = computed(() => {
  const sc = selectedScenario.value;
  if (sc.id === 'nuc' || sc.id === 'ram' || sc.id === 'cbd' || sc.id === 'trawling' || sc.id === 'fishing-other' || sc.id === 'sailing' || sc.id === 'mineclearance') {
    return {
      rule: `COLREGs Rule 18 (${sc.colregRule})`,
      action: 'Keep Clear / Do Not Impede',
      detail: `As a power-driven vessel, you must keep out of the way of ${sc.title}.`,
    };
  }
  if (sc.id === 'anchor' || sc.id === 'aground') {
    return {
      rule: sc.colregRule,
      action: 'Give Wide Berth',
      detail: 'Stationary vessel; keep clear of anchorage / shoal danger.',
    };
  }
  const b = targetBearing.value;
  const { showsPort, showsStbd, showsStern } = visibleSectorLights.value;
  if (showsStern && !showsPort && !showsStbd) {
    return {
      rule: 'COLREGs Rule 13 — Overtaking',
      action: 'YOU are Overtaking — Keep Clear',
      detail: 'You are approaching >22.5° abaft her beam (sternlight seen). Keep clear until finally past & clear.',
    };
  }
  if ((b <= 10 || b >= 350) && showsPort && showsStbd) {
    return {
      rule: 'COLREGs Rule 14 — Head-On Situation',
      action: 'BOTH Alter Course to Starboard',
      detail: 'Both sidelights & mastheads nearly in line ahead. Alter to Starboard and pass port-to-port.',
    };
  }
  if (b > 0 && b <= 112.5 && showsPort) {
    return {
      rule: 'COLREGs Rule 15 — Crossing (Give-Way)',
      action: 'YOU Give Way (Alter Starboard / Astern)',
      detail: '"If to Starboard Red appear, ’tis your duty to keep clear." Do not cross ahead of her!',
    };
  }
  if (b >= 247.5 && b < 360 && showsStbd) {
    return {
      rule: 'COLREGs Rule 15 & 17 — Crossing (Stand-On)',
      action: 'YOU Stand On (Monitor Closely)',
      detail: 'She has you on her starboard bow and must give way. Keep course & speed; take action if she fails to act.',
    };
  }
  return {
    rule: 'COLREGs Rule 5 & 7 — Lookout & Risk Assessment',
    action: 'Monitor Bearing & CPA',
    detail: 'Take systematic compass bearings; if bearing does not appreciably change, risk of collision exists.',
  };
});

function applyEncounterPreset(preset: 'headon' | 'cross-stbd' | 'cross-port' | 'overtake' | 'nuc') {
  if (preset === 'headon') {
    selectedScenario.value = VESSEL_SCENARIOS[0]!;
    targetBearing.value = 0;
    targetHeading.value = 180;
  } else if (preset === 'cross-stbd') {
    selectedScenario.value = VESSEL_SCENARIOS[0]!;
    targetBearing.value = 45;
    targetHeading.value = 270;
  } else if (preset === 'cross-port') {
    selectedScenario.value = VESSEL_SCENARIOS[0]!;
    targetBearing.value = 315;
    targetHeading.value = 90;
  } else if (preset === 'overtake') {
    selectedScenario.value = VESSEL_SCENARIOS[0]!;
    targetBearing.value = 0;
    targetHeading.value = 0;
  } else if (preset === 'nuc') {
    selectedScenario.value = VESSEL_SCENARIOS[1]!;
    targetBearing.value = 25;
    targetHeading.value = 240;
  }
}

const filteredColors = computed(() =>
  colorFilter.value === 'All'
    ? SAFETY_COLORS
    : SAFETY_COLORS.filter((c) => c.category === colorFilter.value)
);

function selectScenario(sc: VesselSignalScenario) {
  selectedScenario.value = sc;
  revealed.value = false;
}

function lightHex(color: 'white' | 'red' | 'green' | 'yellow') {
  if (color === 'red') return '#ef4444';
  if (color === 'green') return '#10b981';
  if (color === 'yellow') return '#facc15';
  return '#f8fafc';
}

// Target XY coordinates on 240x160 plan SVG (own ship at 120, 80)
const targetPlanXY = computed(() => {
  const rad = ((targetBearing.value - 90) * Math.PI) / 180;
  const r = 46;
  return {
    x: 120 + Math.cos(rad) * r,
    y: 80 + Math.sin(rad) * r,
  };
});
</script>

<template>
  <div class="space-y-8">
    <!-- Section Tabs -->
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 pb-3">
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          @click="activeTab = 'lights'"
          class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
          :class="activeTab === 'lights' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
        >
          <Lightbulb class="w-4 h-4" />
          Encounter Simulator &amp; Lights ({{ VESSEL_SCENARIOS.length }})
        </button>
        <button
          type="button"
          @click="activeTab = 'buoys'"
          class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
          :class="activeTab === 'buoys' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
        >
          <AlertTriangle class="w-4 h-4" />
          IALA Buoyage
        </button>
        <button
          type="button"
          @click="activeTab = 'safety'"
          class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
          :class="activeTab === 'safety' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
        >
          <Flame class="w-4 h-4" />
          Safety &amp; 12 ISO Pipes
        </button>
        <button
          type="button"
          @click="activeTab = 'sound'"
          class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
          :class="activeTab === 'sound' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
        >
          <Volume2 class="w-4 h-4" />
          Audible Signals &amp; Alarms
        </button>
        <button
          type="button"
          @click="activeTab = 'flags'"
          class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
          :class="activeTab === 'flags' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
        >
          <Flag class="w-4 h-4" />
          Code Flags
        </button>
      </div>

      <button
        type="button"
        @click="soundEnabled = !soundEnabled"
        class="px-3 py-1.5 rounded-xl border text-xs font-mono inline-flex items-center gap-1.5"
        :class="soundEnabled ? 'bg-lime-500/15 border-lime-400/40 text-lime-300' : 'bg-slate-900 border-slate-700 text-slate-400'"
      >
        <component :is="soundEnabled ? Volume2 : VolumeX" class="w-3.5 h-3.5" />
        {{ soundEnabled ? 'AUDIO ON' : 'MUTED' }}
      </button>
    </div>

    <!-- TAB 1: COLREGS LIGHTS & ENCOUNTER SIMULATOR -->
    <div v-show="activeTab === 'lights'" class="space-y-8">
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <!-- Left Rail: Vessel Status + Encounter Controls -->
        <div class="xl:col-span-5 space-y-4">
          <div class="rounded-2xl border border-sky-400/20 bg-[#0b1628] p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="text-xs font-bold uppercase tracking-wider text-sky-300">
                COLREGs Encounter Geometry
              </h2>
              <button
                type="button"
                @click="blindTestMode = !blindTestMode; revealed = false"
                class="px-2.5 py-1 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5"
                :class="blindTestMode ? 'bg-amber-500/20 border-amber-400/40 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-300'"
              >
                <component :is="blindTestMode ? EyeOff : Eye" class="w-3.5 h-3.5" />
                {{ blindTestMode ? 'Self-Test ON' : 'Self-Test Mode' }}
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label for="sim-bearing" class="flex justify-between text-slate-300 mb-1">
                  <span>Bearing</span>
                  <strong class="font-mono text-sky-300">{{ String(targetBearing).padStart(3, '0') }}°</strong>
                </label>
                <input id="sim-bearing" v-model.number="targetBearing" type="range" min="0" max="359" class="w-full accent-sky-400" />
              </div>
              <div>
                <label for="sim-heading" class="flex justify-between text-slate-300 mb-1">
                  <span>Her Heading</span>
                  <strong class="font-mono text-amber-300">{{ String(targetHeading).padStart(3, '0') }}°</strong>
                </label>
                <input id="sim-heading" v-model.number="targetHeading" type="range" min="0" max="359" class="w-full accent-amber-400" />
              </div>
              <div>
                <label for="sim-range" class="flex justify-between text-slate-300 mb-1">
                  <span>Range</span>
                  <strong class="font-mono text-emerald-300">{{ targetRangeNm }} nm</strong>
                </label>
                <input id="sim-range" v-model.number="targetRangeNm" type="range" min="0.5" max="8" step="0.5" class="w-full accent-emerald-400" />
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <button type="button" @click="applyEncounterPreset('headon')" class="px-2 py-1 rounded bg-slate-800 hover:bg-sky-500/20 text-[11px] text-slate-200 border border-slate-700">Head-On</button>
              <button type="button" @click="applyEncounterPreset('cross-stbd')" class="px-2 py-1 rounded bg-slate-800 hover:bg-sky-500/20 text-[11px] text-slate-200 border border-slate-700">Cross Starboard</button>
              <button type="button" @click="applyEncounterPreset('cross-port')" class="px-2 py-1 rounded bg-slate-800 hover:bg-sky-500/20 text-[11px] text-slate-200 border border-slate-700">Cross Port</button>
              <button type="button" @click="applyEncounterPreset('overtake')" class="px-2 py-1 rounded bg-slate-800 hover:bg-sky-500/20 text-[11px] text-slate-200 border border-slate-700">Overtaking</button>
              <button type="button" @click="applyEncounterPreset('nuc')" class="px-2 py-1 rounded bg-slate-800 hover:bg-sky-500/20 text-[11px] text-slate-200 border border-slate-700">NUC</button>
              <label class="inline-flex items-center gap-1.5 text-[11px] text-slate-300 ml-auto cursor-pointer">
                <input v-model="isOver50m" type="checkbox" class="rounded bg-slate-900" />
                <span>≥ 50 m</span>
              </label>
              <label class="inline-flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                <input v-model="showArcs" type="checkbox" class="rounded bg-slate-900" />
                <span>Arcs</span>
              </label>
            </div>
          </div>

          <!-- Vessel Status Selector -->
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
            <button
              v-for="(sc, i) in VESSEL_SCENARIOS"
              :key="sc.id"
              type="button"
              @click="selectScenario(sc)"
              class="text-left px-3.5 py-2.5 rounded-xl border transition-all"
              :class="
                selectedScenario.id === sc.id
                  ? 'bg-sky-500/20 border-sky-400/60 text-white'
                  : 'bg-[#0b1628] border-sky-400/15 text-slate-300 hover:border-sky-400/35'
              "
            >
              <div class="flex items-center justify-between text-xs font-semibold">
                <span>{{ blindTestMode && !(selectedScenario.id === sc.id && revealed) ? `Mystery Vessel #${i + 1}` : sc.title }}</span>
                <span class="font-mono text-[10px] text-sky-400">{{ blindTestMode && !(selectedScenario.id === sc.id && revealed) ? '?' : sc.colregRule }}</span>
              </div>
            </button>
          </div>
        </div>

        <!-- Right Visual Simulator Display -->
        <div class="xl:col-span-7 rounded-2xl border border-sky-400/25 bg-[#0b1628] p-5 space-y-4 shadow-2xl">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="text-[11px] font-mono uppercase tracking-wider text-sky-400">
                {{ blindTestMode && !revealed ? 'COLREGs Identification Drill' : selectedScenario.colregRule }}
              </span>
              <h3 class="text-lg sm:text-xl font-bold text-white">
                {{ blindTestMode && !revealed ? 'Identify these lights / day shape!' : selectedScenario.title }}
              </h3>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="playAudioPattern(selectedScenario.audioPattern)"
                class="px-3 py-1.5 rounded-lg bg-lime-500/20 hover:bg-lime-500/30 border border-lime-400/40 text-lime-200 font-semibold text-xs inline-flex items-center gap-1.5"
              >
                <Play class="w-3.5 h-3.5" />
                Play Fog Signal
              </button>
              <button
                v-if="blindTestMode && !revealed"
                type="button"
                @click="revealed = true"
                class="px-3.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400"
              >
                Reveal Answer
              </button>
            </div>
          </div>

          <!-- Dual Simulator: Plan View + Bridge Horizon View -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Plan View: Bearing & Arcs -->
            <div class="rounded-xl border border-sky-400/20 bg-[#030b16] p-3 flex flex-col items-center justify-between min-h-[250px]">
              <span class="self-start text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-sky-300">
                Plan View · Bearing {{ String(targetBearing).padStart(3, '0') }}° · Heading {{ String(targetHeading).padStart(3, '0') }}°
              </span>
              <svg viewBox="0 0 240 160" class="w-full h-44" role="img" aria-label="Encounter plan view">
                <circle cx="120" cy="80" r="56" fill="none" stroke="#1e3a5f" stroke-dasharray="3 3" />
                <line x1="120" y1="80" :x2="targetPlanXY.x" :y2="targetPlanXY.y" stroke="#38bdf8" stroke-width="1" stroke-dasharray="3 3" />
                <!-- Own Ship (Heading 000 Up) -->
                <polygon points="120,66 126,84 120,89 114,84" fill="#38bdf8" />
                <text x="120" y="102" text-anchor="middle" fill="#94a3b8" font-size="8" font-family="monospace">OWN SHIP (000°)</text>
                <!-- Target Ship rotated by targetHeading -->
                <g :transform="`translate(${targetPlanXY.x}, ${targetPlanXY.y}) rotate(${targetHeading})`">
                  <template v-if="showArcs && selectedScenario.hasSidelightsWhenUnderway">
                    <path d="M0,0 L0,-34 A34,34 0 0,0 -31,13 Z" fill="rgba(239,68,68,0.22)" stroke="#ef4444" stroke-width="0.8" />
                    <path d="M0,0 L0,-34 A34,34 0 0,1 31,13 Z" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="0.8" />
                  </template>
                  <polygon points="0,-10 5,6 0,9 -5,6" fill="#f59e0b" stroke="#fff" stroke-width="0.8" />
                </g>
              </svg>
              <div class="text-[11px] text-slate-300 text-center">
                Sidelights visible to you:
                <strong v-if="visibleSectorLights.showsPort && visibleSectorLights.showsStbd" class="text-amber-300">BOTH (Red + Green)</strong>
                <strong v-else-if="visibleSectorLights.showsPort" class="text-rose-400">PORT (Red)</strong>
                <strong v-else-if="visibleSectorLights.showsStbd" class="text-emerald-400">STARBOARD (Green)</strong>
                <strong v-else-if="visibleSectorLights.showsStern" class="text-slate-100">STERNLIGHT (White)</strong>
                <strong v-else class="text-slate-300">All-Round Only</strong>
              </div>
            </div>

            <!-- Bridge Sighting View (Night Mast + Aspect) -->
            <div class="rounded-xl border border-slate-700 bg-[#020611] p-3 flex flex-col items-center justify-between min-h-[250px] relative overflow-hidden">
              <span class="self-start text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-amber-300">
                As Seen From Your Bridge ({{ targetRangeNm }} nm)
              </span>

              <div class="relative flex flex-col items-center justify-center my-2 h-36 w-full">
                <div class="w-0.5 h-32 bg-slate-700/70 absolute"></div>
                <div class="relative z-10 flex flex-col items-center gap-3">
                  <span
                    v-for="(l, idx) in bridgeVerticalLights"
                    :key="idx"
                    class="w-4 h-4 rounded-full border border-white/60"
                    :style="{
                      backgroundColor: lightHex(l.color),
                      boxShadow: `0 0 18px 5px ${lightHex(l.color)}`,
                    }"
                  ></span>
                </div>

                <!-- Yardarm lights (Mineclearance) -->
                <div
                  v-if="selectedScenario.nightLights.some((x) => x.position === 'yard-port')"
                  class="absolute top-9 w-24 flex justify-between"
                >
                  <span class="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white/60" style="box-shadow: 0 0 14px 4px #10b981"></span>
                  <span class="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white/60" style="box-shadow: 0 0 14px 4px #10b981"></span>
                </div>

                <!-- Aspect-driven Port / Starboard Sidelights -->
                <div class="absolute bottom-3 w-32 flex justify-between px-3">
                  <span
                    v-if="visibleSectorLights.showsPort"
                    class="w-3.5 h-3.5 rounded-full bg-red-500 border border-white/50"
                    style="box-shadow: 0 0 14px 4px #ef4444"
                    title="Port Sidelight (Red)"
                  ></span>
                  <span v-else class="w-3.5"></span>
                  <span
                    v-if="visibleSectorLights.showsStbd"
                    class="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white/50"
                    style="box-shadow: 0 0 14px 4px #10b981"
                    title="Starboard Sidelight (Green)"
                  ></span>
                </div>
              </div>

              <!-- Day Shape Inline Badge -->
              <div class="flex flex-wrap items-center justify-center gap-2 text-[10px]">
                <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-200">
                  Day Shape: <strong>{{ selectedScenario.dayShape.label }}</strong>
                </span>
              </div>
            </div>
          </div>

          <!-- Live COLREGs Verdict -->
          <div v-if="!blindTestMode || revealed" class="space-y-3">
            <div class="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3.5">
              <span class="text-[10px] font-mono uppercase tracking-wider text-emerald-300">{{ encounterVerdict.rule }}</span>
              <h4 class="text-sm sm:text-base font-bold text-white mt-0.5">{{ encounterVerdict.action }}</h4>
              <p class="text-xs text-slate-200 mt-1">{{ encounterVerdict.detail }}</p>
            </div>
            <div class="rounded-xl bg-amber-500/10 border border-amber-400/25 p-3 text-xs text-amber-100">
              <strong class="text-amber-300">Memory Trick:</strong> {{ selectedScenario.mnemonic }}
            </div>
          </div>
        </div>
      </div>

      <!-- Light Sectors 360° Arc Reference -->
      <div class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-5">
        <h2 class="text-lg font-bold text-white mb-4">COLREGs Rule 21 &amp; 22 — Light Visibility Arcs &amp; Ranges</h2>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div class="lg:col-span-5 flex justify-center">
            <svg viewBox="0 0 280 280" class="w-64 h-64 sm:w-72 sm:h-72" role="img" aria-label="Ship navigation light sectors">
              <path d="M140,140 L29,186 A120,120 0 1,1 251,186 Z" fill="rgba(248,250,252,0.12)" stroke="#f8fafc" stroke-width="1.5" stroke-dasharray="4 3" />
              <path d="M140,140 L251,186 A120,120 0 0,1 29,186 Z" fill="rgba(250,204,21,0.12)" stroke="#facc15" stroke-width="1.5" />
              <path d="M140,140 L140,40 A100,100 0 0,0 48,178 Z" fill="rgba(239,68,68,0.28)" stroke="#ef4444" stroke-width="2" />
              <path d="M140,140 L140,40 A100,100 0 0,1 232,178 Z" fill="rgba(16,185,129,0.28)" stroke="#10b981" stroke-width="2" />
              <polygon points="140,98 154,125 154,178 126,178 126,125" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />
              <text x="140" y="24" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">MASTHEAD 225° (6 nm)</text>
              <text x="68" y="138" text-anchor="middle" fill="#fca5a5" font-size="10" font-weight="700">PORT 112.5°</text>
              <text x="212" y="138" text-anchor="middle" fill="#6ee7b7" font-size="10" font-weight="700">STBD 112.5°</text>
              <text x="140" y="252" text-anchor="middle" fill="#fde047" font-size="10" font-weight="700">STERN / TOW 135°</text>
            </svg>
          </div>
          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div v-for="arc in NAV_LIGHT_ARCS" :key="arc.name" class="rounded-xl border border-sky-400/15 bg-[#061020] p-3.5 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-sm text-white flex items-center gap-2">
                  <span class="w-3 h-3 rounded-full" :style="{ backgroundColor: arc.hex }"></span>
                  {{ arc.name }}
                </span>
                <span class="font-mono text-xs font-bold text-sky-300">{{ arc.arcDeg }}°</span>
              </div>
              <p class="text-[11px] text-amber-200">{{ arc.arcDesc }}</p>
              <p class="text-[11px] text-slate-400">{{ arc.rule }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: IALA BUOYAGE -->
    <div v-show="activeTab === 'buoys'" class="space-y-4">
      <div class="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-xs sm:text-sm text-emerald-100">
        <strong>Crucial DNS Exam Rule:</strong> India, Europe, Africa, Australia &amp; most of Asia use <strong>IALA Region A</strong> (entering harbour from seaward: <strong>Port = Red Can</strong>, <strong>Starboard = Green Cone</strong>). Americas, Japan, Korea &amp; Philippines use <strong>Region B</strong> ("Red Right Returning").
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <article v-for="buoy in IALA_BUOYS" :key="buoy.id" class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-4 space-y-3">
          <div class="flex items-start justify-between gap-3">
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-sky-400">{{ buoy.regionNote }}</span>
              <h3 class="text-sm font-bold text-white mt-0.5">{{ buoy.name }}</h3>
            </div>
            <div class="w-6 h-12 rounded-md overflow-hidden border border-slate-500/50 flex flex-col shrink-0">
              <div v-for="(c, i) in buoy.colors" :key="i" class="flex-1 w-full" :style="{ backgroundColor: c }"></div>
            </div>
          </div>
          <p class="text-xs text-slate-300"><strong class="text-amber-300">Topmark:</strong> {{ buoy.topmark }}</p>
          <p class="text-xs text-slate-300"><strong class="text-sky-300">Light:</strong> {{ buoy.lightCharacteristic }}</p>
          <p class="text-xs text-slate-200 bg-[#061020] rounded-lg p-2.5 border border-slate-800">{{ buoy.meaning }}</p>
        </article>
      </div>
    </div>

    <!-- TAB 3: SAFETY & ALL 12 ISO 14726 PIPELINE COLOURS -->
    <div v-show="activeTab === 'safety'" class="space-y-4">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="cat in (['All', 'IMO / ISO Safety', 'ISO 14726 Pipeline', 'Pyrotechnics & LSA'] as const)"
          :key="cat"
          type="button"
          @click="colorFilter = cat"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
          :class="colorFilter === cat ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-300'"
        >
          {{ cat }}
        </button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <article v-for="item in filteredColors" :key="item.colorName" class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-4 flex gap-3.5 items-start">
          <div class="w-11 h-11 rounded-xl shrink-0 border-2 border-white/30 shadow-lg" :style="{ backgroundColor: item.hex }"></div>
          <div class="space-y-1">
            <span class="text-[10px] uppercase tracking-wider font-semibold text-sky-400">{{ item.category }}</span>
            <h3 class="text-sm font-bold text-white">{{ item.colorName }}</h3>
            <p class="text-xs font-medium text-amber-200">{{ item.meaning }}</p>
            <p class="text-xs text-slate-300 leading-relaxed">{{ item.examples }}</p>
          </div>
        </article>
      </div>
    </div>

    <!-- TAB 4: PLAYABLE SOUND SIGNALS & ALARMS -->
    <div v-show="activeTab === 'sound'" class="space-y-6">
      <div class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 overflow-hidden">
        <div class="p-4 sm:p-5 border-b border-sky-400/15">
          <h2 class="text-lg font-bold text-white">Audible Whistle &amp; Bell Signals (Click Play to Hear)</h2>
          <p class="text-xs text-slate-400 mt-0.5">Short blast (•) ≈ 1 s · Prolonged blast (—) ≈ 4–6 s. Fog signals every ≤ 2 min (anchor ≤ 1 min).</p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm">
            <thead class="bg-[#061020] text-sky-300 uppercase text-[11px]">
              <tr>
                <th class="px-4 py-3">Pattern</th>
                <th class="px-4 py-3">Situation</th>
                <th class="px-4 py-3">Meaning</th>
                <th class="px-4 py-3">Audio</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              <tr v-for="s in MANOEUVRING_SOUND_SIGNALS" :key="s.signal" class="hover:bg-white/[0.02]">
                <td class="px-4 py-3 font-mono font-bold text-amber-300 whitespace-nowrap">{{ s.signal }}</td>
                <td class="px-4 py-3 text-slate-300">{{ s.situation }}</td>
                <td class="px-4 py-3 text-white font-medium">{{ s.meaning }}</td>
                <td class="px-4 py-3">
                  <button
                    type="button"
                    @click="playAudioPattern(s.audioPattern)"
                    class="px-2.5 py-1 rounded-lg bg-lime-500/15 hover:bg-lime-500/25 border border-lime-400/40 text-lime-200 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Play class="w-3 h-3" />
                    Play
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="rounded-2xl border border-rose-400/25 bg-[#0b1628]/90 p-5 space-y-3">
        <h2 class="text-lg font-bold text-white flex items-center gap-2">
          <Bell class="w-5 h-5 text-rose-400" />
          Shipboard Emergency Alarms &amp; Drill Rules
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div v-for="a in BOARD_ALARMS" :key="a.name" class="rounded-xl bg-[#061020] border border-slate-800 p-3.5">
            <h3 class="text-sm font-bold text-rose-300">{{ a.name }}</h3>
            <p class="text-xs text-slate-200 mt-1 leading-relaxed">{{ a.signalAndRule }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 5: INTERNATIONAL CODE FLAGS -->
    <div v-show="activeTab === 'flags'" class="space-y-4">
      <div class="rounded-xl border border-sky-400/20 bg-[#0b1628]/90 p-4 text-xs text-slate-300">
        High-frequency International Code of Signals (ICS) single-letter flags asked in DNS sponsorship interviews:
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <article v-for="fl in CODE_FLAGS" :key="fl.letter" class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-4 flex items-center gap-4">
          <svg viewBox="0 0 60 40" class="w-20 h-14 rounded border border-slate-600 shrink-0" v-html="fl.svgInner" role="img" :aria-label="`Flag ${fl.phonetic}`"></svg>
          <div>
            <span class="font-mono text-xs font-bold text-sky-300">Flag {{ fl.letter }} · {{ fl.phonetic }}</span>
            <p class="text-xs sm:text-sm font-semibold text-white mt-0.5">{{ fl.meaning }}</p>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>
