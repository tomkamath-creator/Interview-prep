import { dsaProblems } from './data/dsaData.js';
import { tutorialLessons } from './data/tutorialsData.js';
import { questpondTopics } from './data/questpondData.js';

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderCodeBlock(code, lang, idPrefix) {
  const hlLang = lang === 'csharp' ? 'csharp' : 'cpp';
  const label = lang === 'csharp' ? 'C# (.NET 8+)' : 'C++ (C++20)';
  let highlighted = escapeHtml(code);
  if (window.hljs) {
    try {
      highlighted = window.hljs.highlight(code, { language: hlLang }).value;
    } catch {
      highlighted = escapeHtml(code);
    }
  }
  return `
    <div class="relative rounded-xl overflow-hidden border border-slate-700/60 bg-slate-950 text-slate-100 my-2">
      <div class="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400">
        <span class="font-mono font-semibold text-sky-400">${label}</span>
        <button data-copy-code="${escapeHtml(idPrefix)}" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition text-xs">
          Copy
        </button>
      </div>
      <pre class="p-3.5 overflow-x-auto text-xs sm:text-sm leading-relaxed"><code id="${escapeHtml(idPrefix)}" class="hljs language-${hlLang}">${highlighted}</code></pre>
    </div>
  `;
}

export function generateStudyPlan(config) {
  const { weeks, hoursPerWeek, difficulty, includeWeb, includeQuestpond } = config;
  const totalMinutesPerWeek = hoursPerWeek * 60;

  let poolDsa = [...dsaProblems];
  if (difficulty === 'foundation') {
    poolDsa = poolDsa.filter(p => p.difficulty !== 'Hard');
  } else if (difficulty === 'interview') {
    // Prioritize Medium/Hard first
    const order = { Hard: 0, Medium: 1, Easy: 2 };
    poolDsa.sort((a, b) => order[a.difficulty] - order[b.difficulty]);
  }

  const items = [];
  let dIdx = 0, tIdx = 0, qIdx = 0;
  const tutorials = includeWeb ? tutorialLessons : tutorialLessons.filter(t => t.track === 'C# & .NET' || t.track === 'C++');
  const qps = includeQuestpond ? questpondTopics : [];

  while (dIdx < poolDsa.length || tIdx < tutorials.length || qIdx < qps.length) {
    if (dIdx < poolDsa.length) {
      const p = poolDsa[dIdx++];
      items.push({ type: 'dsa', id: p.id, title: p.title, meta: `${p.difficulty} • ${p.pattern}`, minutes: p.minutes });
    }
    if (dIdx < poolDsa.length) {
      const p = poolDsa[dIdx++];
      items.push({ type: 'dsa', id: p.id, title: p.title, meta: `${p.difficulty} • ${p.pattern}`, minutes: p.minutes });
    }
    if (tIdx < tutorials.length) {
      const t = tutorials[tIdx++];
      items.push({ type: 'tutorial', id: t.id, title: t.title, meta: `Lesson • ${t.track}`, minutes: t.readMinutes * 2 });
    }
    if (qIdx < qps.length) {
      const q = qps[qIdx++];
      items.push({ type: 'questpond', id: q.id, title: q.question, meta: `Questpond • ${q.category}`, minutes: 15 });
    }
  }

  const plan = Array.from({ length: weeks }, (_, i) => ({
    week: i + 1,
    tasks: [],
    totalMinutes: 0
  }));

  let w = 0;
  for (const item of items) {
    while (w < weeks - 1 && plan[w].totalMinutes + item.minutes > totalMinutesPerWeek && plan[w].tasks.length > 0) {
      w++;
    }
    plan[w].tasks.push(item);
    plan[w].totalMinutes += item.minutes;
  }

  return plan;
}

export function globalSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results = [];

  for (const p of dsaProblems) {
    if (p.title.toLowerCase().includes(q) || p.pattern.toLowerCase().includes(q) || p.step.toLowerCase().includes(q)) {
      results.push({ tab: 'dsa', id: p.id, title: p.title, subtitle: `DSA • ${p.difficulty} • ${p.pattern}` });
    }
  }
  for (const t of tutorialLessons) {
    if (t.title.toLowerCase().includes(q) || t.track.toLowerCase().includes(q) || t.whyItMatters.toLowerCase().includes(q)) {
      results.push({ tab: 'tutorials', id: t.id, title: t.title, subtitle: `Tutorial • ${t.track}` });
    }
  }
  for (const qp of questpondTopics) {
    if (qp.question.toLowerCase().includes(q) || qp.category.toLowerCase().includes(q)) {
      results.push({ tab: 'questpond', id: qp.id, title: qp.question, subtitle: `Questpond • ${qp.category}` });
    }
  }
  return results.slice(0, 12);
}
