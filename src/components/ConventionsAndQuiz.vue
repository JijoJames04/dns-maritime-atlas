<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  Award,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Landmark,
  Search,
  ShieldCheck,
  Shuffle,
  Sparkles,
  XCircle,
} from 'lucide-vue-next';
import {
  DNS_QUIZ_QUESTIONS,
  LEADERSHIP_2026,
  MARITIME_CONVENTIONS,
  MARPOL_ANNEXES,
  RAPID_FIRE_QA,
  UPDATES_2026,
  type DnsQuestion,
} from '../data/conventionsAndQuiz';

const activeTab = ref<'leaders' | 'conventions' | 'quiz'>('leaders');
const searchQuery = ref('');
const convCategory = ref<'all' | 'safety' | 'pollution' | 'people' | 'security' | 'liability'>('all');

// Quiz state (one-at-a-time interactive mode + personal records + keyboard 1-4 / Enter)
const selectedTopic = ref<string>('All');
const currentIdx = ref<number>(0);
const streak = ref<number>(0);
const answers = ref<Record<string, number>>({});
const showSummary = ref<boolean>(false);
const showReview = ref<boolean>(false);

const bestQuizScore = ref<number>(0);
const bestPortStreak = ref<number>(0);
const bestShipDrill = ref<number>(0);
const attempts = ref<number>(0);

const filteredConventions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return MARITIME_CONVENTIONS.filter((c) => {
    if (convCategory.value !== 'all' && c.category !== convCategory.value) return false;
    if (!q) return true;
    return (
      c.abbr.toLowerCase().includes(q) ||
      c.fullName.toLowerCase().includes(q) ||
      c.importance.toLowerCase().includes(q) ||
      c.keyDetails.some((d) => d.toLowerCase().includes(q))
    );
  });
});

const quizCategories = [
  'All',
  'India 2026',
  'Ports & Straits',
  'Conventions & Bodies',
  'Lights & COLREGs',
  'Ship Types & Cargo',
  'Buoys, Signals & Met',
  'Ship & Safety',
];

const topicPoolCategories = quizCategories.slice(1);
const SET_SIZE_ALL = 21;
const SET_SIZE_TOPIC = 9;
const STORAGE_SEEN_KEY = 'dns_quiz_seen_ids';
const STORAGE_SET_KEY = 'dns_quiz_set_num';

const setNumber = ref<number>(1);
const seenCount = ref<number>(0);

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

function withShuffledOptions(q: DnsQuestion): DnsQuestion {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
  const mixed = shuffleArray(indexed);
  return {
    ...q,
    options: mixed.map((o) => o.text),
    correctIndex: mixed.findIndex((o) => o.isCorrect),
  };
}

function getDeterministicInitialSet(): DnsQuestion[] {
  const picked: DnsQuestion[] = [];
  for (const cat of topicPoolCategories) {
    picked.push(...DNS_QUIZ_QUESTIONS.filter((q) => q.category === cat).slice(0, 3));
  }
  return picked.slice(0, SET_SIZE_ALL);
}

function readSeenIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_SEEN_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function writeSeenIds(seen: Set<string>) {
  seenCount.value = Math.min(seen.size, DNS_QUIZ_QUESTIONS.length);
  try {
    localStorage.setItem(STORAGE_SEEN_KEY, JSON.stringify([...seen]));
  } catch {}
}

function drawRotatingSet(topic: string): DnsQuestion[] {
  const seen = readSeenIds();
  const prevFirstId = activeQuestionSet.value[0]?.id;

  const pickFromPool = (pool: DnsQuestion[], count: number): DnsQuestion[] => {
    const unseen = shuffleArray(pool.filter((q) => !seen.has(q.id)));
    if (unseen.length >= count) {
      return unseen.slice(0, count);
    }
    const alreadySeen = shuffleArray(pool.filter((q) => seen.has(q.id)));
    return [...unseen, ...alreadySeen].slice(0, count);
  };

  let drawn: DnsQuestion[];
  if (topic === 'All') {
    const perCat = Math.floor(SET_SIZE_ALL / topicPoolCategories.length);
    const mixed: DnsQuestion[] = [];
    for (const cat of topicPoolCategories) {
      mixed.push(...pickFromPool(DNS_QUIZ_QUESTIONS.filter((q) => q.category === cat), perCat));
    }
    drawn = shuffleArray(mixed);
  } else {
    const catPool = DNS_QUIZ_QUESTIONS.filter((q) => q.category === topic);
    drawn = pickFromPool(catPool, Math.min(SET_SIZE_TOPIC, catPool.length));
  }

  // Ensure the first question differs from the previous set's opener when possible
  if (drawn.length > 1 && prevFirstId && drawn[0]?.id === prevFirstId) {
    drawn = [...drawn.slice(1), drawn[0]!];
  }

  // Record drawn questions and cycle cleanly once full bank is covered
  for (const q of drawn) seen.add(q.id);
  if (seen.size >= DNS_QUIZ_QUESTIONS.length) {
    const wrapped = new Set(drawn.map((q) => q.id));
    writeSeenIds(wrapped);
  } else {
    writeSeenIds(seen);
  }

  return drawn.map(withShuffledOptions);
}

const activeQuestionSet = ref<DnsQuestion[]>(getDeterministicInitialSet());
const filteredQuestions = computed(() => activeQuestionSet.value);

const currentQuestion = computed<DnsQuestion | undefined>(
  () => filteredQuestions.value[currentIdx.value]
);

const quizStats = computed(() => {
  const total = filteredQuestions.value.length;
  let answered = 0;
  let correct = 0;
  for (const q of filteredQuestions.value) {
    if (answers.value[q.id] !== undefined) {
      answered++;
      if (answers.value[q.id] === q.correctIndex) correct++;
    }
  }
  return { total, answered, correct };
});

function selectAnswer(question: DnsQuestion, idx: number) {
  if (answers.value[question.id] !== undefined) return;
  answers.value[question.id] = idx;
  if (idx === question.correctIndex) {
    streak.value++;
  } else {
    streak.value = 0;
  }
}

function nextQuestion() {
  if (currentIdx.value + 1 < filteredQuestions.value.length) {
    currentIdx.value++;
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  showSummary.value = true;
  attempts.value++;
  const pct = Math.round((quizStats.value.correct / Math.max(1, quizStats.value.total)) * 100);
  if (pct > bestQuizScore.value) bestQuizScore.value = pct;
  try {
    localStorage.setItem('dns_best_quiz_pct', String(bestQuizScore.value));
    localStorage.setItem('dns_quiz_attempts', String(attempts.value));
  } catch {}
}

function rotateQuestionSet(topic = selectedTopic.value) {
  activeQuestionSet.value = drawRotatingSet(topic);
  setNumber.value++;
  try {
    localStorage.setItem(STORAGE_SET_KEY, String(setNumber.value));
  } catch {}
  answers.value = {};
  currentIdx.value = 0;
  streak.value = 0;
  showSummary.value = false;
  showReview.value = false;
}

function resetQuiz() {
  rotateQuestionSet(selectedTopic.value);
}

function changeTopic(cat: string) {
  selectedTopic.value = cat;
  rotateQuestionSet(cat);
}

function handleKeydown(e: KeyboardEvent) {
  if (activeTab.value !== 'quiz' || showSummary.value) return;
  const q = currentQuestion.value;
  if (!q) return;
  if (['1', '2', '3', '4'].includes(e.key)) {
    const idx = Number(e.key) - 1;
    if (idx < q.options.length) selectAnswer(q, idx);
  } else if (e.key === 'Enter' && answers.value[q.id] !== undefined) {
    nextQuestion();
  }
}

onMounted(() => {
  try {
    bestQuizScore.value = Number(localStorage.getItem('dns_best_quiz_pct') || '0');
    bestPortStreak.value = Number(localStorage.getItem('dns_best_port_streak') || '0');
    bestShipDrill.value = Number(localStorage.getItem('dns_best_ship_drill') || '0');
    attempts.value = Number(localStorage.getItem('dns_quiz_attempts') || '0');
    const savedSet = Number(localStorage.getItem(STORAGE_SET_KEY) || '0');
    setNumber.value = savedSet;
  } catch {}
  // Deal a freshly rotated question set automatically on each visit without SSR hydration mismatch
  rotateQuestionSet('All');
  window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <div class="space-y-8">
    <!-- Top Tabs -->
    <div class="flex flex-wrap gap-2 border-b border-sky-400/15 pb-3">
      <button
        type="button"
        @click="activeTab = 'leaders'"
        class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
        :class="activeTab === 'leaders' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
      >
        <Landmark class="w-4 h-4" />
        2026 IMO, DGMA &amp; MS Act 2025
      </button>
      <button
        type="button"
        @click="activeTab = 'conventions'"
        class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
        :class="activeTab === 'conventions' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
      >
        <BookOpen class="w-4 h-4" />
        {{ MARITIME_CONVENTIONS.length }} Conventions &amp; MARPOL
      </button>
      <button
        type="button"
        @click="activeTab = 'quiz'"
        class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2"
        :class="activeTab === 'quiz' ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'"
      >
        <Award class="w-4 h-4" />
        DNS Quiz ({{ DNS_QUIZ_QUESTIONS.length }}-Q Bank) &amp; Rapid-Fire
      </button>
    </div>

    <!-- TAB 1: 2026 LEADERSHIP, DGMA & REGULATORY UPDATES -->
    <div v-show="activeTab === 'leaders'" class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <article
          v-for="item in LEADERSHIP_2026"
          :key="item.role"
          class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/95 p-5 flex flex-col justify-between gap-3"
        >
          <div>
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                Verified {{ item.verifiedYear }}
              </span>
              <ShieldCheck class="w-4 h-4 text-sky-400 shrink-0" />
            </div>
            <p class="text-xs font-semibold text-sky-300">{{ item.role }}</p>
            <h2 class="text-lg font-bold text-white mt-1">{{ item.name }}</h2>
            <p class="text-xs text-slate-400 mt-0.5">{{ item.organization }}</p>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed bg-[#061020] rounded-xl p-3 border border-slate-800">
            {{ item.details }}
          </p>
        </article>
      </div>

      <!-- What Changed Recently (2025–2026) -->
      <div class="rounded-2xl border border-amber-400/25 bg-[#0b1628]/95 p-5 space-y-4">
        <div class="flex items-center gap-2">
          <Sparkles class="w-5 h-5 text-amber-400" />
          <h2 class="text-base sm:text-lg font-bold text-white">
            What Changed Recently — Verified 2025–2026 Maritime Updates
          </h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div
            v-for="upd in UPDATES_2026"
            :key="upd.title"
            class="rounded-xl bg-[#061020] border border-slate-800 p-3.5 space-y-1"
          >
            <h3 class="text-sm font-bold text-amber-300">{{ upd.title }}</h3>
            <p class="text-xs text-slate-300 leading-relaxed">{{ upd.summary }}</p>
          </div>
        </div>
      </div>

      <!-- India's Renamed Major Ports -->
      <div class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-5 space-y-3">
        <h2 class="text-base sm:text-lg font-bold text-white">
          India’s Renamed Major Ports (High-Frequency DNS Interview GK)
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div class="rounded-xl bg-[#061020] border border-slate-800 p-3">
            <span class="text-slate-400">Kandla Port (Gujarat)</span>
            <p class="font-bold text-sky-300 mt-1">→ Deendayal Port</p>
            <p class="text-slate-400 mt-1">Busiest major port by cargo volume.</p>
          </div>
          <div class="rounded-xl bg-[#061020] border border-slate-800 p-3">
            <span class="text-slate-400">Kolkata Port (West Bengal)</span>
            <p class="font-bold text-sky-300 mt-1">→ Syama Prasad Mookerjee Port</p>
            <p class="text-slate-400 mt-1">Only major riverine port (Hooghly).</p>
          </div>
          <div class="rounded-xl bg-[#061020] border border-slate-800 p-3">
            <span class="text-slate-400">Ennore Port (Tamil Nadu)</span>
            <p class="font-bold text-sky-300 mt-1">→ Kamarajar Port</p>
            <p class="text-slate-400 mt-1">First corporatised major port (2001).</p>
          </div>
          <div class="rounded-xl bg-[#061020] border border-slate-800 p-3">
            <span class="text-slate-400">Tuticorin Port (Tamil Nadu)</span>
            <p class="font-bold text-sky-300 mt-1">→ V.O. Chidambaranar Port</p>
            <p class="text-slate-400 mt-1">Renamed 2011; southern coastal hub.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: 22 CONVENTIONS & MARPOL -->
    <div v-show="activeTab === 'conventions'" class="space-y-8">
      <section class="rounded-2xl border border-emerald-400/25 bg-[#0b1628]/95 overflow-hidden">
        <div class="p-4 sm:p-5 border-b border-emerald-400/15 bg-emerald-500/5">
          <h2 class="text-lg font-bold text-white">MARPOL 73/78 — All 6 Annexes (Must-Memorize Order)</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Mnemonic: <strong>"O-N-P-S-G-A"</strong> → Oil, Noxious Liquids, Packaged Goods, Sewage, Garbage, Air Pollution.
          </p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm">
            <thead class="bg-[#061020] text-emerald-300 uppercase text-[11px]">
              <tr>
                <th class="px-4 py-3">Annex</th>
                <th class="px-4 py-3">Scope &amp; Full Title</th>
                <th class="px-4 py-3">In Force</th>
                <th class="px-4 py-3">Key DNS Interview Rules</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800">
              <tr v-for="m in MARPOL_ANNEXES" :key="m.annex" class="hover:bg-white/[0.02]">
                <td class="px-4 py-3 font-mono font-bold text-emerald-300 whitespace-nowrap">{{ m.annex }}</td>
                <td class="px-4 py-3 font-semibold text-white">{{ m.title }}</td>
                <td class="px-4 py-3 text-slate-400 whitespace-nowrap">{{ m.inForce }}</td>
                <td class="px-4 py-3 text-slate-300">{{ m.keyRules }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="cat in (['all', 'safety', 'pollution', 'people', 'security', 'liability'] as const)"
              :key="cat"
              type="button"
              @click="convCategory = cat"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-colors"
              :class="convCategory === cat ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-300'"
            >
              {{ cat }}
            </button>
          </div>
          <div class="relative w-full lg:w-80">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Search SOLAS, BWM, Polar, IMDG, Load Line..."
              class="w-full rounded-xl border border-sky-400/25 bg-[#061020] pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <article
            v-for="conv in filteredConventions"
            :key="conv.abbr"
            class="rounded-2xl border border-sky-400/20 bg-[#0b1628]/90 p-5 flex flex-col justify-between gap-3"
          >
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/35 font-mono text-xs font-bold text-sky-200">
                  {{ conv.abbr }}
                </span>
                <span class="text-[11px] text-slate-400">{{ conv.yearAdoptedAndForce }}</span>
              </div>
              <h3 class="text-base font-bold text-white">{{ conv.fullName }}</h3>
              <p class="text-xs text-emerald-200 font-medium">{{ conv.importance }}</p>
              <ul class="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                <li v-for="(detail, i) in conv.keyDetails" :key="i">{{ detail }}</li>
              </ul>
            </div>
            <div class="rounded-xl bg-[#061020] border border-amber-400/20 p-3 text-xs text-amber-100">
              <strong class="text-amber-300">Interview Tip:</strong> {{ conv.dnsTip }}
            </div>
          </article>
        </div>
      </section>
    </div>

    <!-- TAB 3: ROTATING DNS QUIZ BANK & RAPID-FIRE INTERVIEW Q&A -->
    <div v-show="activeTab === 'quiz'" class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <div class="xl:col-span-8 space-y-4">
        <!-- Topic Bar -->
        <div class="rounded-2xl border border-sky-400/20 bg-[#0b1628] p-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="cat in quizCategories"
              :key="cat"
              type="button"
              @click="changeTopic(cat)"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
              :class="selectedTopic === cat ? 'bg-sky-500/20 border-sky-400/50 text-sky-200' : 'bg-slate-900 border-slate-700 text-slate-300'"
            >
              {{ cat }}
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="text-[11px] font-mono text-slate-400 hidden sm:inline">Keys 1–4 answer · Enter advances</span>
            <button
              type="button"
              @click="rotateQuestionSet()"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 inline-flex items-center gap-1.5 transition-colors"
              title="Deal a fresh non-repeating question set"
            >
              <Shuffle class="w-3.5 h-3.5" />
              New Question Set
            </button>
          </div>
        </div>

        <!-- Question Card -->
        <div v-if="!showSummary && currentQuestion" class="rounded-2xl border border-sky-400/25 bg-[#0b1628] p-5 sm:p-6 space-y-4 shadow-2xl">
          <div class="flex items-center justify-between gap-2 text-xs font-mono">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-400/30">
                {{ currentQuestion.category }}
              </span>
              <span class="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-400/30">
                Set #{{ setNumber }}
              </span>
            </div>
            <span class="text-slate-400">
              Question {{ currentIdx + 1 }} / {{ filteredQuestions.length }}
            </span>
          </div>

          <div class="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-300"
              :style="{ width: `${((currentIdx + 1) / filteredQuestions.length) * 100}%` }"
            ></div>
          </div>

          <h2 class="text-lg sm:text-xl font-bold text-white leading-snug">
            {{ currentQuestion.question }}
          </h2>

          <div class="space-y-2.5">
            <button
              v-for="(opt, optIdx) in currentQuestion.options"
              :key="optIdx"
              type="button"
              :disabled="answers[currentQuestion.id] !== undefined"
              @click="selectAnswer(currentQuestion, optIdx)"
              class="w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-3"
              :class="
                answers[currentQuestion.id] === undefined
                  ? 'bg-[#061020] border-slate-700 text-slate-200 hover:border-sky-400/50 hover:bg-sky-500/10'
                  : optIdx === currentQuestion.correctIndex
                  ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200 font-semibold'
                  : answers[currentQuestion.id] === optIdx
                  ? 'bg-rose-500/15 border-rose-400/60 text-rose-200'
                  : 'bg-[#061020]/60 border-slate-800 text-slate-500'
              "
            >
              <span class="flex items-center gap-3">
                <kbd class="w-6 h-6 rounded bg-slate-800 border border-slate-600 text-[11px] font-mono flex items-center justify-center shrink-0">
                  {{ optIdx + 1 }}
                </kbd>
                <span>{{ opt }}</span>
              </span>
              <CheckCircle2 v-if="answers[currentQuestion.id] !== undefined && optIdx === currentQuestion.correctIndex" class="w-4 h-4 text-emerald-400 shrink-0" />
              <XCircle v-else-if="answers[currentQuestion.id] === optIdx && optIdx !== currentQuestion.correctIndex" class="w-4 h-4 text-rose-400 shrink-0" />
            </button>
          </div>

          <div
            v-if="answers[currentQuestion.id] !== undefined"
            class="rounded-xl bg-[#061020] border border-sky-400/20 p-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed"
          >
            <strong class="text-sky-300">Explanation:</strong> {{ currentQuestion.explanation }}
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
            <span class="font-mono text-slate-300">
              Score <strong class="text-emerald-400">{{ quizStats.correct }}</strong> / {{ quizStats.answered }} · Streak <strong class="text-amber-300">{{ streak }}</strong>
            </span>
            <button
              type="button"
              :disabled="answers[currentQuestion.id] === undefined"
              @click="nextQuestion"
              class="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-bold transition-colors"
            >
              {{ currentIdx + 1 < filteredQuestions.length ? 'Next →' : 'Finish Quiz →' }}
            </button>
          </div>
        </div>

        <!-- Quiz Complete Summary -->
        <div v-else class="rounded-2xl border border-emerald-400/30 bg-[#0b1628] p-6 text-center space-y-4">
          <h2 class="text-2xl font-extrabold text-white">
            Quiz Complete: {{ quizStats.correct }} / {{ quizStats.total }}
          </h2>
          <p class="text-sm text-slate-300">
            Accuracy: {{ Math.round((quizStats.correct / Math.max(1, quizStats.total)) * 100) }}%
          </p>
          <div class="flex flex-wrap justify-center gap-3">
            <button type="button" @click="resetQuiz" class="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors">
              <Shuffle class="w-4 h-4" />
              New Question Set →
            </button>
            <button type="button" @click="showReview = !showReview" class="px-4 py-2 rounded-xl bg-slate-800 text-white border border-slate-600 text-xs font-semibold">
              {{ showReview ? 'Hide Review' : 'Review All Answers' }}
            </button>
          </div>
          <div v-if="showReview" class="text-left max-h-96 overflow-y-auto space-y-2 pt-3 border-t border-slate-800">
            <div v-for="(q, idx) in filteredQuestions" :key="q.id" class="rounded-xl bg-[#061020] border border-slate-800 p-3 text-xs">
              <p class="font-bold text-white">Q{{ idx + 1 }}: {{ q.question }}</p>
              <p class="text-emerald-300 mt-1">Answer: {{ q.options[q.correctIndex] }}</p>
              <p class="text-slate-400 mt-0.5">{{ q.explanation }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Sidebar: Personal Record & Rapid-Fire Interview Accordions -->
      <div class="xl:col-span-4 space-y-4">
        <div class="rounded-2xl border border-sky-400/20 bg-[#0b1628] p-4 space-y-2.5 text-xs">
          <h3 class="text-[11px] font-mono uppercase tracking-wider text-sky-300 font-bold">Your Study Record</h3>
          <div class="flex justify-between py-1.5 border-b border-slate-800">
            <span class="text-slate-400">Best Quiz Accuracy</span>
            <strong class="font-mono text-emerald-300">{{ bestQuizScore ? `${bestQuizScore}%` : '—' }}</strong>
          </div>
          <div class="flex justify-between py-1.5 border-b border-slate-800">
            <span class="text-slate-400">Best Map Port-Drill Streak</span>
            <strong class="font-mono text-amber-300">{{ bestPortStreak || '—' }}</strong>
          </div>
          <div class="flex justify-between py-1.5 border-b border-slate-800">
            <span class="text-slate-400">Best 3D Ship-Part Drill</span>
            <strong class="font-mono text-sky-300">{{ bestShipDrill ? `${bestShipDrill}/8` : '—' }}</strong>
          </div>
          <div class="flex justify-between py-1.5 border-b border-slate-800">
            <span class="text-slate-400">Quiz Attempts</span>
            <strong class="font-mono text-white">{{ attempts }}</strong>
          </div>
          <div class="flex justify-between py-1.5">
            <span class="text-slate-400">Bank Coverage</span>
            <strong class="font-mono text-violet-300">{{ seenCount }} / {{ DNS_QUIZ_QUESTIONS.length }} Qs</strong>
          </div>
          <div class="rounded-xl bg-amber-500/10 border border-amber-400/25 p-3 text-[11px] text-amber-100 mt-2">
            <strong class="text-amber-300 block mb-0.5">DNS Answer Format</strong>
            Name · Join · Number. e.g., <em>"Hormuz — Persian Gulf to Gulf of Oman, 21 nm wide, ~20% of world oil."</em> Then stop talking.
          </div>
        </div>

        <div class="rounded-2xl border border-sky-400/20 bg-[#0b1628] p-4 space-y-2.5">
          <h3 class="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <HelpCircle class="w-4 h-4" />
            Rapid-Fire DNS Viva Questions
          </h3>
          <details
            v-for="item in RAPID_FIRE_QA"
            :key="item.q"
            class="rounded-xl border border-slate-800 bg-[#061020] overflow-hidden"
          >
            <summary class="px-3 py-2.5 text-xs font-semibold text-white cursor-pointer hover:text-sky-300">
              {{ item.q }}
            </summary>
            <p class="px-3 pb-3 pt-1 text-xs text-slate-300 border-t border-slate-800/70 leading-relaxed">
              {{ item.a }}
            </p>
          </details>
        </div>
      </div>
    </div>
  </div>
</template>
