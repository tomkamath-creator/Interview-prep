import { dsaProblems } from './data/dsaData.js';
import { patternMatrix, bclVsStl, cornerCasesChecklist } from './data/cheatsheetData.js';
import { tutorialLessons } from './data/tutorialsData.js';
import { questpondTopics } from './data/questpondData.js';
import { quizQuestions, flashcards } from './data/quizData.js';
import { projectBlueprints } from './data/projectsData.js';
import { escapeHtml, renderCodeBlock, generateStudyPlan } from './utils.js';

export const uiState = {
  dsaStepFilter: 'All',
  dsaDiffFilter: 'All',
  dsaStatusFilter: 'All',
  expandedDsaId: dsaProblems[0].id,
  tutorialTrackFilter: 'All',
  activeLessonId: tutorialLessons[0].id,
  lessonQuizSelection: {}, // { [lessonId]: optionIdx }
  questpondCatFilter: 'All',
  expandedQuestpondId: questpondTopics[0].id,
  flashcardIndex: 0,
  flashcardFlipped: false,
  quizSession: null, // { track, timed, questions, current, answers, startTime, finished, timeSec }
  compiler: {
    lang: 'csharp', // 'csharp' | 'cpp' | 'javascript' | 'typescript' | 'sqlite3'
    code: `using System;\nusing System.Collections.Generic;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello from C# .NET!");\n        int[] nums = { 2, 7, 11, 15 };\n        Console.WriteLine("Sum: " + (nums[0] + nums[1]));\n    }\n}`,
    stdin: '',
    expected: '',
    running: false,
    output: '',
    error: '',
    verdict: null
  }
};

function badgeDifficulty(diff) {
  if (diff === 'Easy' || diff === 'Fundamental') return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  if (diff === 'Medium' || diff === 'Architecture') return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
}

export function renderDashboard(state) {
  const solvedCount = dsaProblems.filter(p => state.dsaStatus[p.id] === 'solved').length;
  const attemptedCount = dsaProblems.filter(p => state.dsaStatus[p.id] === 'attempted').length;
  const lessonsDone = state.completedLessons.length;
  const qpDone = state.masteredQuestpond.length;
  const revCount = state.revisionIds.length;

  const dsaPct = Math.round((solvedCount / dsaProblems.length) * 100);
  const tutPct = Math.round((lessonsDone / tutorialLessons.length) * 100);
  const qpPct = Math.round((qpDone / questpondTopics.length) * 100);

  const lastQuiz = state.quizHistory[0];

  return `
    <div class="space-y-6">
      <div class="rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-indigo-600/20 via-sky-500/10 to-emerald-500/10 border border-indigo-500/25">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-2">
              🔥 ${state.streakDays} Day Study Streak
            </span>
            <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">DevPrep Hub — C# .NET &amp; C++ Mastery</h1>
            <p class="text-sm opacity-80 mt-1">
              Grind 75 + Striver A2Z + JS/TS/React/FullStackOpen + Questpond .NET Interview Prep — all in one mobile-ready workspace.
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button data-nav="planner" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition shadow-sm">
              Open Study Plan
            </button>
            <button data-nav="quiz" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium border border-slate-700 transition">
              Take Mock Test
            </button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl border border-slate-700/50 bg-slate-900/40 dark:bg-slate-900/60">
          <div class="text-xs opacity-70 font-medium">DSA Sheet (C# &amp; C++)</div>
          <div class="text-2xl font-bold mt-1">${solvedCount} <span class="text-sm font-normal opacity-60">/ ${dsaProblems.length}</span></div>
          <div class="w-full h-2 rounded-full bg-slate-800 mt-3 overflow-hidden">
            <div class="h-full bg-emerald-500 rounded-full" style="width:${dsaPct}%"></div>
          </div>
          <div class="text-xs opacity-60 mt-1.5">${attemptedCount} attempted • ${dsaPct}% solved</div>
        </div>

        <div class="p-4 rounded-2xl border border-slate-700/50 bg-slate-900/40 dark:bg-slate-900/60">
          <div class="text-xs opacity-70 font-medium">Interactive Tutorials</div>
          <div class="text-2xl font-bold mt-1">${lessonsDone} <span class="text-sm font-normal opacity-60">/ ${tutorialLessons.length}</span></div>
          <div class="w-full h-2 rounded-full bg-slate-800 mt-3 overflow-hidden">
            <div class="h-full bg-sky-500 rounded-full" style="width:${tutPct}%"></div>
          </div>
          <div class="text-xs opacity-60 mt-1.5">C#, C++, JS/TS, React</div>
        </div>

        <div class="p-4 rounded-2xl border border-slate-700/50 bg-slate-900/40 dark:bg-slate-900/60">
          <div class="text-xs opacity-70 font-medium">Questpond .NET Prep</div>
          <div class="text-2xl font-bold mt-1">${qpDone} <span class="text-sm font-normal opacity-60">/ ${questpondTopics.length}</span></div>
          <div class="w-full h-2 rounded-full bg-slate-800 mt-3 overflow-hidden">
            <div class="h-full bg-violet-500 rounded-full" style="width:${qpPct}%"></div>
          </div>
          <div class="text-xs opacity-60 mt-1.5">DI, SOLID, SQL, EF Core</div>
        </div>

        <div class="p-4 rounded-2xl border border-slate-700/50 bg-slate-900/40 dark:bg-slate-900/60">
          <div class="text-xs opacity-70 font-medium">Revision &amp; Tests</div>
          <div class="text-2xl font-bold mt-1">${revCount} <span class="text-sm font-normal opacity-60">starred</span></div>
          <div class="text-xs opacity-70 mt-3">
            ${lastQuiz ? `Last Quiz: <strong>${lastQuiz.score}/${lastQuiz.total}</strong> (${lastQuiz.track})` : 'No mock tests taken yet'}
          </div>
          <button data-nav="revision" class="text-xs text-amber-400 hover:underline mt-1">Open Revision Hub →</button>
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        <div class="p-5 rounded-2xl border border-slate-700/50 bg-slate-900/30">
          <h2 class="font-semibold text-base mb-3">Quick Jump — Core Tracks</h2>
          <div class="grid grid-cols-2 gap-2.5 text-sm">
            <button data-nav="dsa" class="p-3 rounded-xl border border-slate-700/60 hover:border-emerald-500/50 text-left transition">
              <div class="font-semibold text-emerald-400">DSA Sheet</div>
              <div class="text-xs opacity-70 mt-0.5">Grind 75 + Striver A2Z</div>
            </button>
            <button data-nav="tutorials" class="p-3 rounded-xl border border-slate-700/60 hover:border-sky-500/50 text-left transition">
              <div class="font-semibold text-sky-400">Tutorials</div>
              <div class="text-xs opacity-70 mt-0.5">C#, C++, JS/TS, React</div>
            </button>
            <button data-nav="questpond" class="p-3 rounded-xl border border-slate-700/60 hover:border-violet-500/50 text-left transition">
              <div class="font-semibold text-violet-400">Questpond .NET</div>
              <div class="text-xs opacity-70 mt-0.5">CLR, DI, SOLID, SQL</div>
            </button>
            <button data-nav="cheatsheet" class="p-3 rounded-xl border border-slate-700/60 hover:border-amber-500/50 text-left transition">
              <div class="font-semibold text-amber-400">Cheatsheet</div>
              <div class="text-xs opacity-70 mt-0.5">Patterns &amp; C#/C++ STL</div>
            </button>
          </div>
        </div>

        <div class="p-5 rounded-2xl border border-slate-700/50 bg-slate-900/30">
          <h2 class="font-semibold text-base mb-3">Study Anywhere (Phone + Laptop)</h2>
          <p class="text-xs opacity-80 leading-relaxed mb-3">
            Your progress is saved automatically on this device. To sync seamlessly between your phone and laptop, connect a free <strong>GitHub Gist</strong> or export a JSON backup anytime.
          </p>
          <div class="flex flex-wrap gap-2">
            <button data-nav="sync" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium border border-slate-700">
              ☁️ Setup Cloud Sync &amp; Free Hosting
            </button>
            <button data-export-json class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium border border-slate-700">
              ⬇ Export JSON Backup
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderDSA(state) {
  const steps = ['All', ...new Set(dsaProblems.map(p => p.step))];
  const filtered = dsaProblems.filter(p => {
    if (uiState.dsaStepFilter !== 'All' && p.step !== uiState.dsaStepFilter) return false;
    if (uiState.dsaDiffFilter !== 'All' && p.difficulty !== uiState.dsaDiffFilter) return false;
    const st = state.dsaStatus[p.id] || 'todo';
    if (uiState.dsaStatusFilter === 'revision') return state.revisionIds.includes(p.id);
    if (uiState.dsaStatusFilter !== 'All' && st !== uiState.dsaStatusFilter) return false;
    return true;
  });

  return `
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">DSA Sheet (Grind 75 + Striver A2Z)</h1>
          <p class="text-xs opacity-75">Every problem includes optimal <strong>C# (.NET 8+)</strong> and <strong>C++20</strong> solutions, intuition, and edge cases.</p>
        </div>
        <div class="inline-flex rounded-xl p-1 bg-slate-900 border border-slate-700/70 self-start">
          <button data-set-lang="csharp" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition ${state.codeLang === 'csharp' ? 'bg-indigo-600 text-white' : 'opacity-70 hover:opacity-100'}">C# (.NET)</button>
          <button data-set-lang="cpp" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition ${state.codeLang === 'cpp' ? 'bg-indigo-600 text-white' : 'opacity-70 hover:opacity-100'}">C++ (STL)</button>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 p-3 rounded-2xl border border-slate-700/50 bg-slate-900/30">
        <select data-filter="dsaStepFilter" class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs">
          ${steps.map(s => `<option value="${escapeHtml(s)}" ${uiState.dsaStepFilter === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
        </select>
        <select data-filter="dsaDiffFilter" class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs">
          ${['All', 'Easy', 'Medium', 'Hard'].map(d => `<option value="${d}" ${uiState.dsaDiffFilter === d ? 'selected' : ''}>Difficulty: ${d}</option>`).join('')}
        </select>
        <select data-filter="dsaStatusFilter" class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs">
          <option value="All" ${uiState.dsaStatusFilter === 'All' ? 'selected' : ''}>Status: All</option>
          <option value="todo" ${uiState.dsaStatusFilter === 'todo' ? 'selected' : ''}>Todo</option>
          <option value="attempted" ${uiState.dsaStatusFilter === 'attempted' ? 'selected' : ''}>Attempted</option>
          <option value="solved" ${uiState.dsaStatusFilter === 'solved' ? 'selected' : ''}>Solved</option>
          <option value="revision" ${uiState.dsaStatusFilter === 'revision' ? 'selected' : ''}>⭐ Needs Revision</option>
        </select>
        <span class="ml-auto text-xs opacity-60 self-center">${filtered.length} problems shown</span>
      </div>

      <div class="space-y-2.5">
        ${filtered.map(p => {
          const st = state.dsaStatus[p.id] || 'todo';
          const isRev = state.revisionIds.includes(p.id);
          const isOpen = uiState.expandedDsaId === p.id;
          const noteVal = state.notes[p.id] || '';
          const code = state.codeLang === 'csharp' ? p.csharp : p.cpp;

          return `
            <div class="rounded-2xl border ${isOpen ? 'border-indigo-500/50 bg-slate-900/60' : 'border-slate-700/50 bg-slate-900/30'} overflow-hidden transition">
              <div class="p-3.5 sm:p-4 flex flex-wrap items-center gap-2.5 cursor-pointer" data-toggle-dsa="${p.id}">
                <select data-dsa-status="${p.id}" onclick="event.stopPropagation()" class="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs font-medium">
                  <option value="todo" ${st === 'todo' ? 'selected' : ''}>⬜ Todo</option>
                  <option value="attempted" ${st === 'attempted' ? 'selected' : ''}>🟨 Attempted</option>
                  <option value="solved" ${st === 'solved' ? 'selected' : ''}>✅ Solved</option>
                </select>
                <div class="flex-1 min-w-[180px]">
                  <div class="font-semibold text-sm sm:text-base">${escapeHtml(p.title)}</div>
                  <div class="text-xs opacity-65">${escapeHtml(p.step)} • ${escapeHtml(p.pattern)} • ~${p.minutes}m</div>
                </div>
                <span class="px-2 py-0.5 rounded-md text-xs font-medium border ${badgeDifficulty(p.difficulty)}">${p.difficulty}</span>
                <button data-toggle-rev="${p.id}" onclick="event.stopPropagation()" title="Mark for Revision" class="p-1.5 rounded-lg hover:bg-slate-800 text-sm">
                  ${isRev ? '⭐' : '☆'}
                </button>
              </div>

              ${isOpen ? `
                <div class="px-4 pb-4 pt-2 border-t border-slate-800/80 space-y-3">
                  <div class="flex flex-wrap items-center gap-2 text-xs">
                    <span class="px-2.5 py-1 rounded-lg bg-slate-800/80">Time: <strong>${escapeHtml(p.timeComplexity)}</strong></span>
                    <span class="px-2.5 py-1 rounded-lg bg-slate-800/80">Space: <strong>${escapeHtml(p.spaceComplexity)}</strong></span>
                    <button data-run-dsa="${p.id}" class="px-2.5 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30 font-medium">⚡ Open in Compiler</button>
                    <a href="${escapeHtml(p.leetcodeUrl)}" target="_blank" rel="noopener" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:underline">Practice on LeetCode ↗</a>
                  </div>

                  <div class="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs sm:text-sm leading-relaxed">
                    <div class="font-semibold text-sky-400 mb-1">💡 Intuition</div>
                    ${escapeHtml(p.intuition)}
                  </div>

                  <div class="text-xs">
                    <span class="font-semibold text-amber-400">⚠️ Edge Cases: </span>
                    <span class="opacity-80">${p.edgeCases.map(escapeHtml).join(' • ')}</span>
                  </div>

                  ${renderCodeBlock(code, state.codeLang, `dsa-code-${p.id}`)}

                  <div>
                    <label class="block text-xs font-medium opacity-70 mb-1">Personal Notes (saved &amp; synced)</label>
                    <textarea data-note-id="${p.id}" rows="2" placeholder="Write your key takeaway or mistake to avoid..." class="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs focus:outline-none focus:border-indigo-500">${escapeHtml(noteVal)}</textarea>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderPlanner(state) {
  const cfg = state.plannerConfig;
  const plan = generateStudyPlan(cfg);

  const isTaskDone = (task) => {
    if (task.type === 'dsa') return state.dsaStatus[task.id] === 'solved';
    if (task.type === 'tutorial') return state.completedLessons.includes(task.id);
    if (task.type === 'questpond') return state.masteredQuestpond.includes(task.id);
    return false;
  };

  return `
    <div class="space-y-5">
      <div>
        <h1 class="text-2xl font-bold">Customizable Study Plan (Grind 75 + Planly Style)</h1>
        <p class="text-xs opacity-75">Adjust your weeks and hours/week — your schedule updates live and links directly to your progress.</p>
      </div>

      <div class="p-4 sm:p-5 rounded-2xl border border-slate-700/50 bg-slate-900/40 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label class="text-xs font-medium opacity-80">Duration: <strong>${cfg.weeks} weeks</strong></label>
          <input type="range" min="2" max="16" value="${cfg.weeks}" data-plan-cfg="weeks" class="w-full mt-2 accent-indigo-500">
        </div>
        <div>
          <label class="text-xs font-medium opacity-80">Commitment: <strong>${cfg.hoursPerWeek} hrs / week</strong></label>
          <input type="range" min="3" max="30" value="${cfg.hoursPerWeek}" data-plan-cfg="hoursPerWeek" class="w-full mt-2 accent-indigo-500">
        </div>
        <div>
          <label class="text-xs font-medium opacity-80 block mb-1">Focus Mode</label>
          <select data-plan-cfg="difficulty" class="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs">
            <option value="foundation" ${cfg.difficulty === 'foundation' ? 'selected' : ''}>Foundation (Easy + Medium)</option>
            <option value="balanced" ${cfg.difficulty === 'balanced' ? 'selected' : ''}>Balanced (All Difficulties)</option>
            <option value="interview" ${cfg.difficulty === 'interview' ? 'selected' : ''}>Interview Sprint (Hard/Med First)</option>
          </select>
        </div>
        <div class="flex flex-col justify-center gap-2 text-xs">
          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" data-plan-toggle="includeWeb" ${cfg.includeWeb ? 'checked' : ''} class="accent-indigo-500">
            Include JS / TS / React / FullStack
          </label>
          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" data-plan-toggle="includeQuestpond" ${cfg.includeQuestpond ? 'checked' : ''} class="accent-indigo-500">
            Include Questpond C# / .NET / SQL
          </label>
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        ${plan.map(w => {
          const doneCount = w.tasks.filter(isTaskDone).length;
          const pct = w.tasks.length ? Math.round((doneCount / w.tasks.length) * 100) : 0;
          return `
            <div class="p-4 rounded-2xl border border-slate-700/50 bg-slate-900/30 space-y-3">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-bold text-base">Week ${w.week}</h3>
                  <div class="text-xs opacity-65">${w.tasks.length} items • ~${(w.totalMinutes / 60).toFixed(1)} hrs</div>
                </div>
                <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300">${doneCount}/${w.tasks.length} (${pct}%)</span>
              </div>
              <div class="space-y-1.5">
                ${w.tasks.length === 0 ? `<div class="text-xs opacity-50 italic">Buffer / Revision Week</div>` : w.tasks.map(t => {
                  const done = isTaskDone(t);
                  return `
                    <div data-open-item="${t.type}:${t.id}" class="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-800/60 cursor-pointer transition text-xs">
                      <span>${done ? '✅' : '⬜'}</span>
                      <div class="flex-1 min-w-0">
                        <div class="font-medium truncate ${done ? 'line-through opacity-60' : ''}">${escapeHtml(t.title)}</div>
                        <div class="text-[11px] opacity-60">${escapeHtml(t.meta)} • ${t.minutes}m</div>
                      </div>
                      <span class="opacity-50">→</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderTutorials(state) {
  const tracks = ['All', ...new Set(tutorialLessons.map(t => t.track))];
  const filtered = tutorialLessons.filter(t => uiState.tutorialTrackFilter === 'All' || t.track === uiState.tutorialTrackFilter);
  const active = filtered.find(t => t.id === uiState.activeLessonId) || filtered[0];
  const isDone = active && state.completedLessons.includes(active.id);
  const isRev = active && state.revisionIds.includes(active.id);
  const selectedOpt = active ? uiState.lessonQuizSelection[active.id] : undefined;

  return `
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">Interactive Tutorials</h1>
          <p class="text-xs opacity-75">JavaScript.info, React.dev, TypeScript Handbook &amp; FullStackOpen style — with <strong>C# &amp; C++</strong> examples.</p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${tracks.map(tr => `
            <button data-tut-track="${escapeHtml(tr)}" class="px-3 py-1.5 rounded-xl text-xs font-medium border transition ${uiState.tutorialTrackFilter === tr ? 'bg-indigo-600 text-white border-indigo-500' : 'border-slate-700 bg-slate-900/50 opacity-80 hover:opacity-100'}">
              ${escapeHtml(tr)}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="grid lg:grid-cols-12 gap-4">
        <div class="lg:col-span-4 space-y-2">
          ${filtered.map(t => {
            const done = state.completedLessons.includes(t.id);
            const selected = active && active.id === t.id;
            return `
              <button data-select-lesson="${t.id}" class="w-full text-left p-3.5 rounded-2xl border transition ${selected ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700/50 bg-slate-900/30 hover:bg-slate-800/50'}">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[11px] font-semibold text-sky-400">${escapeHtml(t.track)}</span>
                  <span class="text-xs">${done ? '✅' : `${t.readMinutes}m`}</span>
                </div>
                <div class="font-semibold text-sm mt-1">${escapeHtml(t.title)}</div>
              </button>
            `;
          }).join('')}
        </div>

        ${active ? `
          <div class="lg:col-span-8 p-5 rounded-2xl border border-slate-700/50 bg-slate-900/40 space-y-4">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span class="text-xs font-semibold text-sky-400">${escapeHtml(active.track)} • ${active.readMinutes} min read</span>
                <h2 class="text-xl font-bold mt-0.5">${escapeHtml(active.title)}</h2>
              </div>
              <div class="flex items-center gap-2">
                <button data-toggle-rev="${active.id}" class="px-3 py-1.5 rounded-xl border border-slate-700 text-xs hover:bg-slate-800">
                  ${isRev ? '⭐ Starred' : '☆ Revise Later'}
                </button>
                <button data-toggle-lesson="${active.id}" class="px-3 py-1.5 rounded-xl text-xs font-semibold ${isDone ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700 border border-slate-700'}">
                  ${isDone ? '✅ Completed' : 'Mark Complete'}
                </button>
              </div>
            </div>

            <div class="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-xs sm:text-sm leading-relaxed">
              <strong class="text-indigo-300">Why this matters: </strong>${escapeHtml(active.whyItMatters)}
            </div>

            ${active.sections.map(sec => `
              <div>
                <h3 class="font-semibold text-sm sm:text-base mb-1">${escapeHtml(sec.heading)}</h3>
                <p class="text-xs sm:text-sm opacity-85 leading-relaxed">${escapeHtml(sec.body)}</p>
              </div>
            `).join('')}

            <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs leading-relaxed">
              <strong class="text-amber-300">⚠️ Watch out: </strong>${escapeHtml(active.watchOut)}
            </div>

            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs font-semibold opacity-80">Code Comparison</span>
                <div class="inline-flex rounded-lg p-0.5 bg-slate-950 border border-slate-800">
                  <button data-set-lang="csharp" class="px-2.5 py-1 rounded text-xs ${state.codeLang === 'csharp' ? 'bg-indigo-600 text-white' : 'opacity-70'}">C#</button>
                  <button data-set-lang="cpp" class="px-2.5 py-1 rounded text-xs ${state.codeLang === 'cpp' ? 'bg-indigo-600 text-white' : 'opacity-70'}">C++</button>
                </div>
              </div>
              ${renderCodeBlock(state.codeLang === 'csharp' ? active.csharp : active.cpp, state.codeLang, `tut-code-${active.id}`)}
            </div>

            <div class="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
              <div class="text-xs font-bold text-emerald-400">🧠 Check Your Understanding</div>
              <div class="text-xs sm:text-sm font-medium">${escapeHtml(active.checkQuestion.prompt)}</div>
              <div class="space-y-1.5">
                ${active.checkQuestion.options.map((opt, idx) => {
                  let cls = 'border-slate-800 bg-slate-900/60 hover:bg-slate-800';
                  if (selectedOpt !== undefined) {
                    if (idx === active.checkQuestion.correctIndex) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-300';
                    else if (idx === selectedOpt) cls = 'border-rose-500 bg-rose-500/15 text-rose-300';
                  }
                  return `
                    <button data-lesson-ans="${active.id}:${idx}" class="w-full text-left px-3 py-2 rounded-lg border text-xs transition ${cls}">
                      ${escapeHtml(opt)}
                    </button>
                  `;
                }).join('')}
              </div>
              ${selectedOpt !== undefined ? `
                <div class="text-xs opacity-85 pt-1 border-t border-slate-800">
                  <strong>Explanation:</strong> ${escapeHtml(active.checkQuestion.explanation)}
                </div>
              ` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

export function renderQuestpond(state) {
  const cats = ['All', ...new Set(questpondTopics.map(q => q.category))];
  const filtered = questpondTopics.filter(q => uiState.questpondCatFilter === 'All' || q.category === uiState.questpondCatFilter);

  return `
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">Questpond Style — C# / .NET / SQL Interview Prep</h1>
          <p class="text-xs opacity-75">Practical, scenario-driven interview questions inspired by Questpond YouTube deep-dives.</p>
        </div>
        <div class="inline-flex rounded-xl p-1 bg-slate-900 border border-slate-700/70 self-start">
          <button data-set-lang="csharp" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${state.codeLang === 'csharp' ? 'bg-indigo-600 text-white' : 'opacity-70'}">C# (.NET)</button>
          <button data-set-lang="cpp" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${state.codeLang === 'cpp' ? 'bg-indigo-600 text-white' : 'opacity-70'}">C++</button>
        </div>
      </div>

      <div class="flex flex-wrap gap-1.5">
        ${cats.map(c => `
          <button data-qp-cat="${escapeHtml(c)}" class="px-3 py-1.5 rounded-xl text-xs font-medium border transition ${uiState.questpondCatFilter === c ? 'bg-violet-600 text-white border-violet-500' : 'border-slate-700 bg-slate-900/50 opacity-80'}">
            ${escapeHtml(c)}
          </button>
        `).join('')}
      </div>

      <div class="space-y-3">
        ${filtered.map(q => {
          const isOpen = uiState.expandedQuestpondId === q.id;
          const isMastered = state.masteredQuestpond.includes(q.id);
          const isRev = state.revisionIds.includes(q.id);
          return `
            <div class="rounded-2xl border ${isOpen ? 'border-violet-500/50 bg-slate-900/60' : 'border-slate-700/50 bg-slate-900/30'} overflow-hidden">
              <div class="p-4 flex flex-wrap items-center gap-3 cursor-pointer" data-toggle-qp="${q.id}">
                <button data-master-qp="${q.id}" onclick="event.stopPropagation()" class="text-sm">${isMastered ? '✅' : '⬜'}</button>
                <div class="flex-1 min-w-[200px]">
                  <div class="text-[11px] font-semibold text-violet-400">${escapeHtml(q.category)}</div>
                  <div class="font-semibold text-sm sm:text-base">${escapeHtml(q.question)}</div>
                </div>
                <span class="px-2 py-0.5 rounded-md text-xs border ${badgeDifficulty(q.difficulty)}">${escapeHtml(q.difficulty)}</span>
                <button data-toggle-rev="${q.id}" onclick="event.stopPropagation()" class="p-1.5 rounded-lg hover:bg-slate-800 text-sm">${isRev ? '⭐' : '☆'}</button>
              </div>
              ${isOpen ? `
                <div class="px-4 pb-4 pt-2 border-t border-slate-800 space-y-3">
                  <div class="p-3 rounded-xl bg-violet-500/10 border border-violet-500/25 text-xs sm:text-sm">
                    <strong>TL;DR: </strong>${escapeHtml(q.summary)}
                  </div>
                  <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm opacity-85">
                    ${q.deepDive.map(pt => `<li>${escapeHtml(pt)}</li>`).join('')}
                  </ul>
                  ${renderCodeBlock(state.codeLang === 'csharp' ? q.csharp : q.cpp, state.codeLang, `qp-code-${q.id}`)}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderCheatsheet() {
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold">Algorithm &amp; C# / C++ Study Cheatsheet</h1>
        <p class="text-xs opacity-75">Tech Interview Handbook style quick reference for pattern recognition, STL vs .NET BCL, and corner cases.</p>
      </div>

      <div class="rounded-2xl border border-slate-700/50 bg-slate-900/30 overflow-hidden">
        <div class="px-4 py-3 border-b border-slate-800 font-semibold text-sm">1. Pattern Recognition Matrix ("See X -> Use Y")</div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-900/80 text-slate-400">
              <tr>
                <th class="p-3">Problem Clue</th>
                <th class="p-3">Pattern</th>
                <th class="p-3">Time</th>
                <th class="p-3">Interview Tip</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              ${patternMatrix.map(row => `
                <tr class="hover:bg-slate-800/30">
                  <td class="p-3 font-medium">${escapeHtml(row.clue)}</td>
                  <td class="p-3 text-sky-400 font-semibold">${escapeHtml(row.pattern)}</td>
                  <td class="p-3 font-mono">${escapeHtml(row.complexity)}</td>
                  <td class="p-3 opacity-80">${escapeHtml(row.tip)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-700/50 bg-slate-900/30 overflow-hidden">
        <div class="px-4 py-3 border-b border-slate-800 font-semibold text-sm">2. C# (.NET BCL) vs C++ (STL) Data Structures</div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-900/80 text-slate-400">
              <tr>
                <th class="p-3">Structure</th>
                <th class="p-3">C# (.NET 8+)</th>
                <th class="p-3">C++20 STL</th>
                <th class="p-3">Complexity</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/70">
              ${bclVsStl.map(row => `
                <tr class="hover:bg-slate-800/30">
                  <td class="p-3 font-medium">${escapeHtml(row.concept)}</td>
                  <td class="p-3 font-mono text-emerald-400">${escapeHtml(row.csharp)}</td>
                  <td class="p-3 font-mono text-amber-400">${escapeHtml(row.cpp)}</td>
                  <td class="p-3 opacity-80">${escapeHtml(row.complexity)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10">
        <div class="font-semibold text-sm text-amber-300 mb-2">3. Corner Cases Checklist (Mention before coding!)</div>
        <ul class="grid sm:grid-cols-2 gap-1.5 text-xs opacity-90 list-disc pl-5">
          ${cornerCasesChecklist.map(c => `<li>${escapeHtml(c)}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;
}

export function renderRevision(state) {
  const fc = flashcards[uiState.flashcardIndex % flashcards.length];
  const isFcMastered = state.flashcardMastered.includes(fc.id);

  const starredDsa = dsaProblems.filter(p => state.revisionIds.includes(p.id));
  const starredTut = tutorialLessons.filter(t => state.revisionIds.includes(t.id));
  const starredQp = questpondTopics.filter(q => state.revisionIds.includes(q.id));

  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold">Revision Hub &amp; Flashcards</h1>
        <p class="text-xs opacity-75">Active recall flashcards + all items you starred with ☆ across DSA, Tutorials, and Questpond.</p>
      </div>

      <div class="p-5 rounded-2xl border border-indigo-500/30 bg-slate-900/50 space-y-4">
        <div class="flex items-center justify-between text-xs">
          <span class="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold">${escapeHtml(fc.tag)}</span>
          <span class="opacity-70">Card ${uiState.flashcardIndex + 1} of ${flashcards.length} (${state.flashcardMastered.length} mastered)</span>
        </div>

        <div data-flip-card class="min-h-[160px] flex flex-col items-center justify-center text-center p-6 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-indigo-500/50 transition">
          <div class="text-[11px] uppercase tracking-wider opacity-50 mb-2">${uiState.flashcardFlipped ? 'Answer (Tap to flip)' : 'Question (Tap to reveal)'}</div>
          <div class="text-sm sm:text-base font-medium leading-relaxed whitespace-pre-line">
            ${escapeHtml(uiState.flashcardFlipped ? fc.back : fc.front)}
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-2">
            <button data-fc-prev class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium">← Prev</button>
            <button data-fc-next class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium">Next →</button>
          </div>
          <button data-fc-master="${fc.id}" class="px-4 py-2 rounded-xl text-xs font-semibold ${isFcMastered ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}">
            ${isFcMastered ? '✅ Mastered' : 'Mark Mastered'}
          </button>
        </div>
      </div>

      <div class="space-y-3">
        <h2 class="font-semibold text-base">Starred for Revision (${state.revisionIds.length})</h2>
        ${state.revisionIds.length === 0 ? `
          <div class="p-6 rounded-2xl border border-slate-800 text-center text-xs opacity-60">
            No starred items yet! Click ☆ on any DSA problem, Tutorial, or Questpond Q&amp;A to queue it here for revision.
          </div>
        ` : `
          <div class="grid sm:grid-cols-2 gap-2.5">
            ${starredDsa.map(p => `
              <div data-open-item="dsa:${p.id}" class="p-3.5 rounded-xl border border-slate-700/60 bg-slate-900/40 cursor-pointer hover:border-indigo-500/50 flex items-center justify-between">
                <div>
                  <div class="text-xs text-emerald-400 font-semibold">DSA • ${p.difficulty}</div>
                  <div class="text-sm font-medium">${escapeHtml(p.title)}</div>
                </div>
                <span class="text-xs opacity-60">Open →</span>
              </div>
            `).join('')}
            ${starredTut.map(t => `
              <div data-open-item="tutorial:${t.id}" class="p-3.5 rounded-xl border border-slate-700/60 bg-slate-900/40 cursor-pointer hover:border-sky-500/50 flex items-center justify-between">
                <div>
                  <div class="text-xs text-sky-400 font-semibold">Tutorial • ${escapeHtml(t.track)}</div>
                  <div class="text-sm font-medium">${escapeHtml(t.title)}</div>
                </div>
                <span class="text-xs opacity-60">Open →</span>
              </div>
            `).join('')}
            ${starredQp.map(q => `
              <div data-open-item="questpond:${q.id}" class="p-3.5 rounded-xl border border-slate-700/60 bg-slate-900/40 cursor-pointer hover:border-violet-500/50 flex items-center justify-between">
                <div>
                  <div class="text-xs text-violet-400 font-semibold">Questpond • ${escapeHtml(q.category)}</div>
                  <div class="text-sm font-medium line-clamp-1">${escapeHtml(q.question)}</div>
                </div>
                <span class="text-xs opacity-60">Open →</span>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

export function renderQuiz(state) {
  const tracks = ['All', ...new Set(quizQuestions.map(q => q.track))];
  const s = uiState.quizSession;

  if (!s) {
    return `
      <div class="space-y-6">
        <div>
          <h1 class="text-2xl font-bold">Interview Mock Tests &amp; Quizzes</h1>
          <p class="text-xs opacity-75">Test your knowledge across C#/.NET, C++, DSA, JS/TS/React, and Questpond Architecture.</p>
        </div>

        <div class="p-5 rounded-2xl border border-slate-700/50 bg-slate-900/40 space-y-4">
          <div class="font-semibold text-sm">Start a New Mock Test</div>
          <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            ${tracks.map(tr => {
              const count = tr === 'All' ? quizQuestions.length : quizQuestions.filter(q => q.track === tr).length;
              return `
                <button data-start-quiz="${escapeHtml(tr)}" class="p-4 rounded-xl border border-slate-700/60 bg-slate-950/60 hover:border-indigo-500 text-left transition">
                  <div class="font-semibold text-sm">${escapeHtml(tr)}</div>
                  <div class="text-xs opacity-65 mt-1">${count} questions • Instant explanations</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${state.quizHistory.length > 0 ? `
          <div class="p-4 rounded-2xl border border-slate-700/50 bg-slate-900/30">
            <h2 class="font-semibold text-sm mb-3">Recent Test History</h2>
            <div class="space-y-2">
              ${state.quizHistory.slice(0, 6).map(h => `
                <div class="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-950/50 border border-slate-800">
                  <span><strong>${escapeHtml(h.track)}</strong> • ${new Date(h.date).toLocaleDateString()}</span>
                  <span class="font-semibold ${h.score / h.total >= 0.7 ? 'text-emerald-400' : 'text-amber-400'}">${h.score} / ${h.total} (${Math.round((h.score / h.total) * 100)}%) • ${h.timeSec}s</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  if (s.finished) {
    const score = s.questions.reduce((acc, q, idx) => acc + (s.answers[idx] === q.correctIndex ? 1 : 0), 0);
    const pct = Math.round((score / s.questions.length) * 100);
    return `
      <div class="space-y-5">
        <div class="p-6 rounded-2xl border border-indigo-500/40 bg-slate-900/50 text-center space-y-2">
          <div class="text-3xl font-bold">${score} / ${s.questions.length} (${pct}%)</div>
          <div class="text-xs opacity-75">Track: ${escapeHtml(s.track)} • Completed in ${s.timeSec}s</div>
          <button data-reset-quiz class="mt-3 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
            Back to Quiz Menu
          </button>
        </div>
        <div class="space-y-3">
          ${s.questions.map((q, idx) => {
            const chosen = s.answers[idx];
            const ok = chosen === q.correctIndex;
            return `
              <div class="p-4 rounded-2xl border ${ok ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-rose-500/40 bg-rose-500/5'} space-y-1.5 text-xs">
                <div class="font-semibold text-sm">${idx + 1}. ${escapeHtml(q.question)}</div>
                <div>Your answer: <strong class="${ok ? 'text-emerald-400' : 'text-rose-400'}">${chosen !== undefined ? escapeHtml(q.options[chosen]) : 'Skipped'}</strong></div>
                ${!ok ? `<div>Correct answer: <strong class="text-emerald-400">${escapeHtml(q.options[q.correctIndex])}</strong></div>` : ''}
                <div class="opacity-80 pt-1">${escapeHtml(q.explanation)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  const q = s.questions[s.current];
  const chosen = s.answers[s.current];

  return `
    <div class="space-y-4 max-w-2xl mx-auto">
      <div class="flex items-center justify-between text-xs">
        <span class="font-semibold text-indigo-400">${escapeHtml(s.track)} • Question ${s.current + 1} / ${s.questions.length}</span>
        <button data-reset-quiz class="opacity-70 hover:opacity-100">Exit Quiz</button>
      </div>
      <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <div class="h-full bg-indigo-500" style="width:${Math.round(((s.current + 1) / s.questions.length) * 100)}%"></div>
      </div>
      <div class="p-5 rounded-2xl border border-slate-700/60 bg-slate-900/50 space-y-4">
        <div class="text-sm sm:text-base font-semibold whitespace-pre-line">${escapeHtml(q.question)}</div>
        <div class="space-y-2">
          ${q.options.map((opt, idx) => {
            let cls = 'border-slate-700 bg-slate-950/60 hover:bg-slate-800';
            if (chosen !== undefined) {
              if (idx === q.correctIndex) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-300';
              else if (idx === chosen) cls = 'border-rose-500 bg-rose-500/15 text-rose-300';
            }
            return `
              <button data-quiz-ans="${idx}" class="w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition ${cls}">
                ${escapeHtml(opt)}
              </button>
            `;
          }).join('')}
        </div>
        ${chosen !== undefined ? `
          <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs opacity-90">
            <strong>Explanation: </strong>${escapeHtml(q.explanation)}
          </div>
          <div class="flex justify-end">
            <button data-quiz-next class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
              ${s.current + 1 < s.questions.length ? 'Next Question →' : 'Finish & See Score'}
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

export function renderSyncAndDeploy(state) {
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold">Cloud Sync &amp; Free Hosting Guide</h1>
        <p class="text-xs opacity-75">Sync your study progress between phone &amp; laptop for free, and host this site anywhere with zero backend.</p>
      </div>

      <div class="p-5 rounded-2xl border border-slate-700/50 bg-slate-900/40 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-semibold text-base">☁️ GitHub Gist Cloud Sync (Free)</h2>
          <span class="text-xs opacity-65">${state.gistConfig.lastSynced ? `Last synced: ${new Date(state.gistConfig.lastSynced).toLocaleString()}` : 'Not synced yet'}</span>
        </div>
        <p class="text-xs opacity-80 leading-relaxed">
          Create a GitHub Personal Access Token (classic) with only the <code>gist</code> scope, paste it below, and click <strong>Push</strong> on your laptop. On your phone, enter the same Token &amp; Gist ID and click <strong>Pull</strong>!
        </p>
        <div class="grid sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs opacity-70 mb-1">GitHub Token (stored only in your browser)</label>
            <input type="password" id="gist-token" value="${escapeHtml(state.gistConfig.token)}" placeholder="ghp_xxxxxxxxxxxx" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs">
          </div>
          <div>
            <label class="block text-xs opacity-70 mb-1">Gist ID (auto-created on first Push)</label>
            <input type="text" id="gist-id" value="${escapeHtml(state.gistConfig.gistId)}" placeholder="Leave blank on first push" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs">
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button data-gist-push class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">⬆ Push Progress to Cloud</button>
          <button data-gist-pull class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-slate-700">⬇ Pull Progress from Cloud</button>
          <button data-export-json class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-slate-700">💾 Export JSON</button>
          <label class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-slate-700 cursor-pointer">
            📂 Import JSON
            <input type="file" id="import-json-input" accept=".json" class="hidden">
          </label>
        </div>
        <div id="sync-status-msg" class="text-xs"></div>
      </div>

      <div class="p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-3">
        <h2 class="font-semibold text-base text-emerald-400">🚀 Where to Host for Free (Use on Phone &amp; Laptop Anywhere)</h2>
        <div class="grid sm:grid-cols-3 gap-3 text-xs">
          <div class="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
            <div class="font-bold text-sm">1. GitHub Pages (100% Free)</div>
            <p class="opacity-80">Push this folder to a GitHub repo → Settings → Pages → Deploy from <code>main</code> branch. You get <code>https://username.github.io/repo/</code>.</p>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
            <div class="font-bold text-sm">2. Cloudflare Pages (Fastest)</div>
            <p class="opacity-80">Unlimited bandwidth for free. Connect your GitHub repo or drag-and-drop this folder in the Cloudflare dashboard.</p>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
            <div class="font-bold text-sm">3. Vercel / Netlify Drop</div>
            <p class="opacity-80">Drag this entire folder onto <code>app.netlify.com/drop</code> or import the GitHub repo on Vercel — live in 20 seconds!</p>
          </div>
        </div>
        <p class="text-xs opacity-80">
          📱 <strong>Phone App Tip:</strong> Once hosted, open the URL in Chrome (Android) or Safari (iPhone) and tap <strong>"Add to Home Screen"</strong> — this site includes a PWA manifest so it opens full-screen like a native app!
        </p>
      </div>
    </div>
  `;
}

export function renderProjects(state) {
  const doneList = state.completedProjectSteps || [];
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold">Resume Portfolio Projects (.NET 9, YARP, C++20, React)</h1>
        <p class="text-xs opacity-75">
          Tailored to your FinTech / .NET 8–9 / YARP / Security / C++ background — build these for public GitHub proof + copy-ready resume bullets.
        </p>
      </div>

      <div class="space-y-5">
        ${projectBlueprints.map(proj => {
          const doneCount = proj.steps.filter(s => doneList.includes(s.id)).length;
          const pct = Math.round((doneCount / proj.steps.length) * 100);
          return `
            <div class="p-5 rounded-2xl border border-slate-700/60 bg-slate-900/40 space-y-4">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-1.5">${escapeHtml(proj.badge)}</span>
                  <h2 class="text-lg sm:text-xl font-bold">${escapeHtml(proj.title)}</h2>
                  <p class="text-xs opacity-80 mt-1">${escapeHtml(proj.whyItFits)}</p>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  ${doneCount}/${proj.steps.length} steps (${pct}%)
                </span>
              </div>

              <div class="flex flex-wrap gap-1.5">
                ${proj.stack.map(t => `<span class="px-2 py-0.5 rounded-md bg-slate-800 text-[11px] font-mono text-sky-300">${escapeHtml(t)}</span>`).join('')}
              </div>

              <pre class="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] sm:text-xs font-mono overflow-x-auto text-emerald-300 leading-relaxed">${escapeHtml(proj.architecture)}</pre>

              <div class="space-y-2">
                <div class="text-xs font-semibold opacity-80">Step-by-Step Build Checklist</div>
                ${proj.steps.map(st => {
                  const isDone = doneList.includes(st.id);
                  return `
                    <div data-proj-step="${st.id}" class="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-800 bg-slate-950/50 hover:bg-slate-800/50 cursor-pointer transition text-xs">
                      <span class="mt-0.5">${isDone ? '✅' : '⬜'}</span>
                      <div>
                        <div class="font-semibold ${isDone ? 'line-through opacity-60' : ''}">${escapeHtml(st.title)}</div>
                        <div class="opacity-75 mt-0.5">${escapeHtml(st.detail)}</div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="grid md:grid-cols-2 gap-3 pt-1">
                <div class="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                  <div class="text-xs font-bold text-amber-400">📄 Resume Bullet Points</div>
                  <ul class="list-disc pl-4 space-y-1 text-xs opacity-85">
                    ${proj.resumeBullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
                  </ul>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                  <div class="text-xs font-bold text-violet-400">🎤 Likely Interview Questions</div>
                  <ul class="list-disc pl-4 space-y-1 text-xs opacity-85">
                    ${proj.interviewQuestions.map(q => `<li>${escapeHtml(q)}</li>`).join('')}
                  </ul>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderCompiler() {
  const c = uiState.compiler;
  const langs = [
    { id: 'csharp', label: 'C# (.NET)' },
    { id: 'cpp', label: 'C++ (GCC)' },
    { id: 'sqlite3', label: 'SQL (SQLite)' },
    { id: 'javascript', label: 'JavaScript' },
    { id: 'typescript', label: 'TypeScript' }
  ];

  return `
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">Live Code &amp; SQL Compiler</h1>
          <p class="text-xs opacity-75">Run <strong>C#, C++, SQL, JS, and TypeScript</strong> directly in your browser and check expected output.</p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${langs.map(l => `
            <button data-comp-lang="${l.id}" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${c.lang === l.id ? 'bg-indigo-600 text-white border-indigo-500' : 'border-slate-700 bg-slate-900/50 opacity-80 hover:opacity-100'}">
              ${l.label}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="grid lg:grid-cols-12 gap-4">
        <div class="lg:col-span-8 space-y-2">
          <div class="flex items-center justify-between text-xs">
            <span class="font-semibold opacity-80">Source Code</span>
            <button data-comp-sample class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs">Load Sample</button>
          </div>
          <textarea id="compiler-code" rows="16" spellcheck="false" class="w-full rounded-2xl bg-slate-950 border border-slate-800 p-3.5 font-mono text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-indigo-500 leading-relaxed">${escapeHtml(c.code)}</textarea>
          <div class="flex flex-wrap items-center gap-2">
            <button data-comp-run ${c.running ? 'disabled' : ''} class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition">
              ${c.running ? '⏳ Running...' : '▶ Run & Check Code'}
            </button>
            <span class="text-[11px] opacity-60">Powered by Piston Sandbox API (requires internet)</span>
          </div>
        </div>

        <div class="lg:col-span-4 space-y-3">
          <div>
            <label class="block text-xs font-semibold opacity-80 mb-1">Custom Stdin (Input)</label>
            <textarea id="compiler-stdin" rows="3" placeholder="Optional input passed to stdin..." class="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 font-mono text-xs focus:outline-none focus:border-indigo-500">${escapeHtml(c.stdin)}</textarea>
          </div>
          <div>
            <label class="block text-xs font-semibold opacity-80 mb-1">Expected Output (Optional Check)</label>
            <textarea id="compiler-expected" rows="3" placeholder="Paste expected stdout to auto-verify..." class="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 font-mono text-xs focus:outline-none focus:border-indigo-500">${escapeHtml(c.expected)}</textarea>
          </div>
          <div class="rounded-2xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold opacity-80">Output Console</span>
              ${c.verdict === 'pass' ? '<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">✅ PASSED</span>' : ''}
              ${c.verdict === 'fail' ? '<span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold">❌ MISMATCH</span>' : ''}
            </div>
            <pre class="text-xs font-mono whitespace-pre-wrap break-words text-emerald-300 max-h-56 overflow-y-auto">${c.output ? escapeHtml(c.output) : '<span class="opacity-40">Click "Run & Check Code" to see output...</span>'}</pre>
            ${c.error ? `<pre class="text-xs font-mono whitespace-pre-wrap break-words text-rose-400 border-t border-slate-800 pt-2 max-h-40 overflow-y-auto">${escapeHtml(c.error)}</pre>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
}
