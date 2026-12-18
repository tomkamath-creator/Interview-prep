import {
  getState, subscribe, setState, toggleTheme, setCodeLang, setActiveTab,
  setDsaStatus, toggleRevision, saveNote, toggleLessonComplete,
  toggleQuestpondMastered, toggleFlashcardMastered, toggleProjectStep, recordQuizResult,
  exportProgressJSON, importProgressJSON, pushToGitHubGist, pullFromGitHubGist
} from './store.js';
import {
  uiState, renderDashboard, renderDSA, renderPlanner, renderTutorials,
  renderQuestpond, renderCheatsheet, renderRevision, renderQuiz, renderSyncAndDeploy, renderProjects, renderCompiler
} from './views.js';
import { dsaProblems } from './data/dsaData.js';
import { quizQuestions, flashcards } from './data/quizData.js';
import { globalSearch, escapeHtml } from './utils.js';

const mainEl = document.getElementById('app-main');
const searchInput = document.getElementById('global-search');
const searchResultsEl = document.getElementById('search-results');

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.body.className = theme === 'dark'
    ? 'bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500/30'
    : 'bg-slate-50 text-slate-900 antialiased selection:bg-indigo-500/20';
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
}

function updateNavActive(tab) {
  document.querySelectorAll('[data-nav]').forEach(btn => {
    const active = btn.getAttribute('data-nav') === tab;
    btn.classList.toggle('bg-indigo-600', active && !btn.classList.contains('mobile-nav-btn'));
    btn.classList.toggle('text-white', active && !btn.classList.contains('mobile-nav-btn'));
    if (btn.classList.contains('mobile-nav-btn')) {
      btn.classList.toggle('text-indigo-400', active);
      btn.classList.toggle('opacity-60', !active);
    }
  });
}

function render() {
  const state = getState();
  applyTheme(state.theme);
  updateNavActive(state.activeTab);

  let html = '';
  switch (state.activeTab) {
    case 'dsa': html = renderDSA(state); break;
    case 'planner': html = renderPlanner(state); break;
    case 'tutorials': html = renderTutorials(state); break;
    case 'questpond': html = renderQuestpond(state); break;
    case 'cheatsheet': html = renderCheatsheet(state); break;
    case 'revision': html = renderRevision(state); break;
    case 'quiz': html = renderQuiz(state); break;
    case 'projects': html = renderProjects(state); break;
    case 'compiler': html = renderCompiler(); break;
    case 'sync': html = renderSyncAndDeploy(state); break;
    default: html = renderDashboard(state); break;
  }
  mainEl.innerHTML = html;
}

subscribe(render);
render();

// Global Navigation & Action Delegation
document.addEventListener('click', async (e) => {
  const target = e.target.closest('button, [data-nav], [data-toggle-dsa], [data-toggle-qp], [data-open-item], [data-flip-card], [data-search-jump], [data-proj-step]');
  if (!target) return;

  if (target.hasAttribute('data-nav')) {
    setActiveTab(target.getAttribute('data-nav'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (target.id === 'theme-toggle') {
    toggleTheme();
    return;
  }

  if (target.hasAttribute('data-set-lang')) {
    setCodeLang(target.getAttribute('data-set-lang'));
    return;
  }

  if (target.hasAttribute('data-copy-code')) {
    const id = target.getAttribute('data-copy-code');
    const codeEl = document.getElementById(id);
    if (codeEl) {
      await navigator.clipboard.writeText(codeEl.textContent || '');
      const orig = target.textContent;
      target.textContent = 'Copied!';
      setTimeout(() => { target.textContent = orig; }, 1200);
    }
    return;
  }

  if (target.hasAttribute('data-toggle-dsa')) {
    const id = target.getAttribute('data-toggle-dsa');
    uiState.expandedDsaId = uiState.expandedDsaId === id ? null : id;
    render();
    return;
  }

  if (target.hasAttribute('data-toggle-rev')) {
    toggleRevision(target.getAttribute('data-toggle-rev'));
    return;
  }

  if (target.hasAttribute('data-tut-track')) {
    uiState.tutorialTrackFilter = target.getAttribute('data-tut-track');
    render();
    return;
  }

  if (target.hasAttribute('data-select-lesson')) {
    uiState.activeLessonId = target.getAttribute('data-select-lesson');
    render();
    return;
  }

  if (target.hasAttribute('data-toggle-lesson')) {
    toggleLessonComplete(target.getAttribute('data-toggle-lesson'));
    return;
  }

  if (target.hasAttribute('data-lesson-ans')) {
    const [lid, idx] = target.getAttribute('data-lesson-ans').split(':');
    uiState.lessonQuizSelection[lid] = Number(idx);
    render();
    return;
  }

  if (target.hasAttribute('data-qp-cat')) {
    uiState.questpondCatFilter = target.getAttribute('data-qp-cat');
    render();
    return;
  }

  if (target.hasAttribute('data-toggle-qp')) {
    const id = target.getAttribute('data-toggle-qp');
    uiState.expandedQuestpondId = uiState.expandedQuestpondId === id ? null : id;
    render();
    return;
  }

  if (target.hasAttribute('data-master-qp')) {
    toggleQuestpondMastered(target.getAttribute('data-master-qp'));
    return;
  }

  if (target.hasAttribute('data-flip-card')) {
    uiState.flashcardFlipped = !uiState.flashcardFlipped;
    render();
    return;
  }

  if (target.hasAttribute('data-fc-prev')) {
    uiState.flashcardIndex = (uiState.flashcardIndex - 1 + flashcards.length) % flashcards.length;
    uiState.flashcardFlipped = false;
    render();
    return;
  }

  if (target.hasAttribute('data-fc-next')) {
    uiState.flashcardIndex = (uiState.flashcardIndex + 1) % flashcards.length;
    uiState.flashcardFlipped = false;
    render();
    return;
  }

  if (target.hasAttribute('data-fc-master')) {
    toggleFlashcardMastered(target.getAttribute('data-fc-master'));
    return;
  }

const compilerSamples = {
  csharp: `using System;\nusing System.Collections.Generic;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello from C# .NET!");\n        int[] nums = { 2, 7, 11, 15 };\n        Console.WriteLine("Sum: " + (nums[0] + nums[1]));\n    }\n}`,
  cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {2, 7, 11, 15};\n    cout << "Hello from C++! Sum: " << (nums[0] + nums[1]) << endl;\n    return 0;\n}`,
  sqlite3: `CREATE TABLE Employees (EmpName TEXT, DeptId INT, Salary INT);\nINSERT INTO Employees VALUES ('Asha', 1, 95000), ('Vignesh', 1, 120000), ('Rohan', 1, 120000), ('Meera', 2, 110000);\n\nWITH Ranked AS (\n  SELECT EmpName, DeptId, Salary,\n         DENSE_RANK() OVER (PARTITION BY DeptId ORDER BY Salary DESC) AS rnk\n  FROM Employees\n)\nSELECT * FROM Ranked WHERE rnk <= 2;`,
  javascript: `const arr = [2, 7, 11, 15];\nconsole.log("JS Sum:", arr[0] + arr[1]);`,
  typescript: `const greet = (name: string): string => \`Hello, \${name} from TypeScript!\`;\nconsole.log(greet("Vignesh"));`
};

async function runCompilerCode() {
  const c = uiState.compiler;
  c.running = true;
  c.output = '';
  c.error = '';
  c.verdict = null;
  render();

  const pistonLangMap = {
    csharp: { language: 'csharp.net', version: '*', file: 'Program.cs' },
    cpp: { language: 'c++', version: '*', file: 'main.cpp' },
    sqlite3: { language: 'sqlite3', version: '*', file: 'query.sql' },
    javascript: { language: 'javascript', version: '*', file: 'index.js' },
    typescript: { language: 'typescript', version: '*', file: 'index.ts' }
  };
  const cfg = pistonLangMap[c.lang] || pistonLangMap.csharp;

  try {
    const res = await fetch('https://emkc.org/api/v2/piston/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: cfg.language,
        version: cfg.version,
        files: [{ name: cfg.file, content: c.code }],
        stdin: c.stdin
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `Compiler API error (${res.status})`);
    const compileErr = data.compile?.stderr || '';
    const runOut = data.run?.stdout || '';
    const runErr = data.run?.stderr || '';
    c.output = runOut.trimEnd();
    c.error = [compileErr, runErr].filter(Boolean).join('\n').trim();
    if (c.expected.trim()) {
      c.verdict = c.output.trim() === c.expected.trim() ? 'pass' : 'fail';
    }
  } catch (err) {
    c.error = err.message || 'Failed to execute code.';
  } finally {
    c.running = false;
    render();
  }
}

  if (target.hasAttribute('data-proj-step')) {
    toggleProjectStep(target.getAttribute('data-proj-step'));
    return;
  }

  if (target.hasAttribute('data-comp-lang')) {
    const lang = target.getAttribute('data-comp-lang');
    uiState.compiler.lang = lang;
    uiState.compiler.code = compilerSamples[lang] || '';
    uiState.compiler.output = '';
    uiState.compiler.error = '';
    uiState.compiler.verdict = null;
    render();
    return;
  }

  if (target.hasAttribute('data-comp-sample')) {
    uiState.compiler.code = compilerSamples[uiState.compiler.lang] || '';
    render();
    return;
  }

  if (target.hasAttribute('data-comp-run')) {
    runCompilerCode();
    return;
  }

  if (target.hasAttribute('data-run-dsa')) {
    const id = target.getAttribute('data-run-dsa');
    const prob = dsaProblems.find(p => p.id === id);
    if (prob) {
      const lang = getState().codeLang;
      uiState.compiler.lang = lang;
      uiState.compiler.code = lang === 'csharp'
        ? `using System;\nusing System.Collections.Generic;\nusing System.Linq;\n\nclass Solution {\n${prob.csharp}\n\n    static void Main() {\n        Console.WriteLine("Ready to test: ${prob.title}");\n        // Call your Solution method here!\n    }\n}`
        : `#include <bits/stdc++.h>\nusing namespace std;\n\n${prob.cpp}\n\nint main() {\n    cout << "Ready to test: ${prob.title}" << endl;\n    return 0;\n}`;
      uiState.compiler.output = '';
      uiState.compiler.error = '';
      uiState.compiler.verdict = null;
      setActiveTab('compiler');
    }
    return;
  }

  if (target.hasAttribute('data-open-item')) {
    const [type, id] = target.getAttribute('data-open-item').split(':');
    if (type === 'dsa') { uiState.expandedDsaId = id; setActiveTab('dsa'); }
    else if (type === 'tutorial') { uiState.activeLessonId = id; setActiveTab('tutorials'); }
    else if (type === 'questpond') { uiState.expandedQuestpondId = id; setActiveTab('questpond'); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (target.hasAttribute('data-start-quiz')) {
    const track = target.getAttribute('data-start-quiz');
    const pool = track === 'All' ? [...quizQuestions] : quizQuestions.filter(q => q.track === track);
    // Shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    uiState.quizSession = {
      track,
      questions: pool,
      current: 0,
      answers: {},
      startTime: Date.now(),
      finished: false,
      timeSec: 0
    };
    render();
    return;
  }

  if (target.hasAttribute('data-quiz-ans')) {
    const s = uiState.quizSession;
    if (!s || s.answers[s.current] !== undefined) return;
    s.answers[s.current] = Number(target.getAttribute('data-quiz-ans'));
    render();
    return;
  }

  if (target.hasAttribute('data-quiz-next')) {
    const s = uiState.quizSession;
    if (!s) return;
    if (s.current + 1 < s.questions.length) {
      s.current++;
      render();
    } else {
      s.finished = true;
      s.timeSec = Math.max(1, Math.round((Date.now() - s.startTime) / 1000));
      const score = s.questions.reduce((acc, q, idx) => acc + (s.answers[idx] === q.correctIndex ? 1 : 0), 0);
      recordQuizResult({
        date: new Date().toISOString(),
        track: s.track,
        score,
        total: s.questions.length,
        timeSec: s.timeSec
      });
    }
    return;
  }

  if (target.hasAttribute('data-reset-quiz')) {
    uiState.quizSession = null;
    render();
    return;
  }

  if (target.hasAttribute('data-export-json')) {
    exportProgressJSON();
    return;
  }

  if (target.hasAttribute('data-gist-push') || target.hasAttribute('data-gist-pull')) {
    const tokenEl = document.getElementById('gist-token');
    const gistEl = document.getElementById('gist-id');
    const msgEl = document.getElementById('sync-status-msg');
    setState(s => ({
      ...s,
      gistConfig: { ...s.gistConfig, token: tokenEl?.value.trim() || '', gistId: gistEl?.value.trim() || '' }
    }));
    try {
      if (msgEl) msgEl.innerHTML = '<span class="text-sky-400">Syncing with GitHub Gist...</span>';
      if (target.hasAttribute('data-gist-push')) {
        const id = await pushToGitHubGist();
        if (msgEl) msgEl.innerHTML = `<span class="text-emerald-400">✅ Pushed! Gist ID: <code>${escapeHtml(id)}</code> (use this ID on your phone)</span>`;
      } else {
        await pullFromGitHubGist();
        if (msgEl) msgEl.innerHTML = '<span class="text-emerald-400">✅ Pulled latest progress from GitHub Gist!</span>';
      }
    } catch (err) {
      if (msgEl) msgEl.innerHTML = `<span class="text-rose-400">❌ ${escapeHtml(err.message)}</span>`;
    }
    return;
  }

  if (target.hasAttribute('data-search-jump')) {
    const [tab, id] = target.getAttribute('data-search-jump').split(':');
    if (tab === 'dsa') uiState.expandedDsaId = id;
    if (tab === 'tutorials') uiState.activeLessonId = id;
    if (tab === 'questpond') uiState.expandedQuestpondId = id;
    setActiveTab(tab);
    searchResultsEl.classList.add('hidden');
    searchInput.value = '';
  }
});

// Change / Input Delegation
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.hasAttribute('data-dsa-status')) {
    setDsaStatus(el.getAttribute('data-dsa-status'), el.value);
  } else if (el.hasAttribute('data-filter')) {
    uiState[el.getAttribute('data-filter')] = el.value;
    render();
  } else if (el.hasAttribute('data-plan-cfg')) {
    const key = el.getAttribute('data-plan-cfg');
    const val = key === 'difficulty' ? el.value : Number(el.value);
    setState(s => ({ ...s, plannerConfig: { ...s.plannerConfig, [key]: val } }));
  } else if (el.hasAttribute('data-plan-toggle')) {
    const key = el.getAttribute('data-plan-toggle');
    setState(s => ({ ...s, plannerConfig: { ...s.plannerConfig, [key]: el.checked } }));
  } else if (el.id === 'import-json-input' && el.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importProgressJSON(reader.result);
        alert('Progress restored successfully!');
      } catch {
        alert('Invalid JSON backup file.');
      }
    };
    reader.readAsText(el.files[0]);
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'compiler-code') {
    uiState.compiler.code = el.value;
  } else if (el.id === 'compiler-stdin') {
    uiState.compiler.stdin = el.value;
  } else if (el.id === 'compiler-expected') {
    uiState.compiler.expected = el.value;
  } else if (el.hasAttribute('data-note-id')) {
    saveNote(el.getAttribute('data-note-id'), el.value);
  } else if (el.hasAttribute('data-plan-cfg') && el.type === 'range') {
    const key = el.getAttribute('data-plan-cfg');
    setState(s => ({ ...s, plannerConfig: { ...s.plannerConfig, [key]: Number(el.value) } }));
  }
});

// Global Search
if (searchInput && searchResultsEl) {
  searchInput.addEventListener('input', () => {
    const res = globalSearch(searchInput.value);
    if (!res.length) {
      searchResultsEl.classList.add('hidden');
      searchResultsEl.innerHTML = '';
      return;
    }
    searchResultsEl.classList.remove('hidden');
    searchResultsEl.innerHTML = res.map(r => `
      <button data-search-jump="${r.tab}:${r.id}" class="w-full text-left px-3.5 py-2.5 hover:bg-slate-800 border-b border-slate-800/70 last:border-0">
        <div class="text-xs font-semibold">${escapeHtml(r.title)}</div>
        <div class="text-[11px] opacity-65">${escapeHtml(r.subtitle)}</div>
      </button>
    `).join('');
  });

  document.addEventListener('keydown', (e) => {
    if (e.target?.id === 'compiler-code' && e.key === 'Tab') {
      e.preventDefault();
      const ta = e.target;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      ta.value = ta.value.substring(0, start) + '  ' + ta.value.substring(end);
      ta.selectionStart = ta.selectionEnd = start + 2;
      uiState.compiler.code = ta.value;
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput.focus();
    }
  });
}

// Register PWA Service Worker
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
