import { computeActiveTrack, generatePlan, todayKey, clamp, shiftDate } from './engine.js';
import { isEliteTier } from '../data/elite.js';
import { gatePaperFor } from '../data/exams.js';

const KEY = 'stepwise.v1';

function defaultState() {
  return {
    version: 1,
    onboarded: false,
    profile: {
      name: '',
      focus: 'both',
      grade: 'g1',
      term: 'a',
      dailyMinutes: 90,
      targetTier: '985',
      examDate: '',
      subjects: ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    },
    progress: {},
    plan: { date: '', tasks: [] },
    sessions: [],
    quiz: { attempts: [], wrong: [] },
    exams: [],
    videoWatched: [],
    gate: { required: false, passed: false, triggeredAt: '', passedAt: '' },
    notes: [],
    review: { items: {}, history: [] },
    chat: {
      messages: [],
      tutor: {
        mode: 'socratic',
        level: '中级',
        scenario: '',
        summary: '',
        turns: 0,
      },
    },
    settings: {
      search: {
        provider: 'auto',
      },
    },
    streak: { days: 0, last: '' },
    xp: 0,
    meta: { createdAt: new Date().toISOString(), lastRoute: 'dashboard' },
  };
}

function load() {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      plan: { ...base.plan, ...(parsed.plan || {}) },
      quiz: { ...base.quiz, ...(parsed.quiz || {}) },
      review: {
        ...base.review,
        ...(parsed.review || {}),
        items: { ...base.review.items, ...(parsed.review?.items || {}) },
        history: Array.isArray(parsed.review?.history) ? parsed.review.history : base.review.history,
      },
      gate: { ...base.gate, ...(parsed.gate || {}) },
      chat: {
        ...base.chat,
        ...(parsed.chat || {}),
        messages: (Array.isArray(parsed.chat?.messages) ? parsed.chat.messages : base.chat.messages).map(
          ({ model: _model, mode: _mode, ...message }) => message,
        ),
        tutor: { ...base.chat.tutor, ...(parsed.chat?.tutor || {}) },
      },
      settings: {
        search: {
          provider: String(parsed.settings?.search?.provider || base.settings.search.provider),
        },
      },
      streak: { ...base.streak, ...(parsed.streak || {}) },
      meta: { ...base.meta, ...(parsed.meta || {}) },
    };
  } catch {
    return base;
  }
}

export const state = load();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage may be full or blocked; the app still works for this session.
  }
}

// Older builds could leave provider credentials in localStorage. The current
// state never reads them; rewrite once so they do not linger on disk.
try {
  const stored = localStorage.getItem(KEY);
  if (stored && (stored.includes('"model"') || stored.includes('"apiKey"'))) save();
} catch {
  // Ignore inaccessible storage.
}

/* Review queue -------------------------------------------------------------
   A deliberately small spaced-repetition layer. It reuses the questions,
   modules and notes the learner already touched, instead of asking for a
   second notebook. Due dates are local dates; stages follow a 1/2/4/8/16/32/60
   day ladder. */

const REVIEW_INTERVALS = [1, 2, 4, 8, 16, 32, 60];

function ensureReviewState() {
  if (!state.review || typeof state.review !== 'object') {
    state.review = { items: {}, history: [] };
  }
  if (!state.review.items || typeof state.review.items !== 'object') {
    state.review.items = {};
  }
  if (!Array.isArray(state.review.history)) {
    state.review.history = [];
  }
  return state.review;
}

function makeReviewItem(type, targetId, due, extra = {}) {
  return {
    key: `${type}:${targetId}`,
    type,
    targetId: String(targetId),
    stage: 0,
    due: due || todayKey(),
    createdAt: new Date().toISOString(),
    lastReviewed: '',
    reps: 0,
    lapses: 0,
    ...extra,
  };
}

function daysOverdue(due, today) {
  const a = new Date(`${due}T12:00:00`).getTime();
  const b = new Date(`${today}T12:00:00`).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}

export function ensureReviewQueue() {
  const review = ensureReviewState();
  const today = todayKey();
  let changed = false;

  for (const wrong of state.quiz?.wrong || []) {
    if (!wrong?.questionId) continue;
    const key = `question:${wrong.questionId}`;
    if (!review.items[key]) {
      review.items[key] = makeReviewItem(
        'question',
        wrong.questionId,
        shiftDate(wrong.lastDate || today, 1),
        { moduleId: wrong.moduleId || '' },
      );
      changed = true;
    }
  }

  for (const [moduleId, progress] of Object.entries(state.progress || {})) {
    if (!progress || !Number(progress.mastery)) continue;
    const key = `module:${moduleId}`;
    if (!review.items[key]) {
      const mastery = Number(progress.mastery) || 0;
      const interval = mastery < 40 ? 2 : mastery < 70 ? 4 : 7;
      review.items[key] = makeReviewItem(
        'module',
        moduleId,
        shiftDate(progress.lastStudied || today, interval),
      );
      changed = true;
    }
  }

  const noteIds = new Set((state.notes || []).map((note) => String(note.id)));
  for (const [key, item] of Object.entries(review.items)) {
    if (item?.type === 'note' && !noteIds.has(String(item.targetId))) {
      delete review.items[key];
      changed = true;
    }
  }

  for (const note of state.notes || []) {
    const key = `note:${note.id}`;
    if (!review.items[key]) {
      const date = String(note.updatedAt || note.createdAt || new Date().toISOString()).slice(0, 10);
      review.items[key] = makeReviewItem('note', note.id, shiftDate(date || today, 7));
      changed = true;
    }
  }

  if (changed) save();
  return review;
}

function reviewMemoryStreak(history) {
  const days = new Set(history.map((entry) => entry.date).filter(Boolean));
  let cursor = todayKey();
  if (!days.has(cursor)) cursor = shiftDate(cursor, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export function reviewSummary() {
  const review = ensureReviewQueue();
  const today = todayKey();
  const items = Object.values(review.items);
  const due = items.filter((item) => item.due <= today);
  const todayHistory = review.history.filter((entry) => entry.date === today);
  const reviewedToday = new Set(todayHistory.map((entry) => entry.key));
  const remaining = due.filter((item) => !reviewedToday.has(item.key));
  const remembered = todayHistory.filter((entry) => ['good', 'easy'].includes(entry.result)).length;
  const future = items
    .filter((item) => item.due > today)
    .sort((a, b) => a.due.localeCompare(b.due));
  const nextDate = future[0]?.due || '';
  const typeCounts = remaining.reduce(
    (acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      return acc;
    },
    { question: 0, module: 0, note: 0 },
  );

  return {
    total: items.length,
    due: remaining.length,
    dueAll: due.length,
    todayReviews: todayHistory.length,
    todayKeys: todayHistory.length,
    todayRemembered: remembered,
    memoryRate: todayHistory.length ? Math.round((remembered / todayHistory.length) * 100) : 0,
    stable: items.filter((item) => Number(item.stage) >= 3).length,
    streak: reviewMemoryStreak(review.history),
    nextDate,
    nextCount: nextDate ? future.filter((item) => item.due === nextDate).length : 0,
    typeCounts,
  };
}

export function reviewQueue(limit = 30) {
  const review = ensureReviewQueue();
  const today = todayKey();
  return Object.values(review.items)
    .filter((item) => item.type && item.targetId && item.due <= today)
    .sort((a, b) => a.due.localeCompare(b.due) || (a.stage || 0) - (b.stage || 0))
    .slice(0, limit)
    .map((item) => ({ ...item, overdue: daysOverdue(item.due, today) }));
}

export function reviewForecast(days = 7) {
  const review = ensureReviewQueue();
  const today = todayKey();
  const items = Object.values(review.items);
  return Array.from({ length: days }, (_, index) => {
    const date = shiftDate(today, index);
    const count = items.filter((item) => (index === 0 ? item.due <= date : item.due === date)).length;
    return { date, index, count };
  });
}

export function reviewHistory(limit = 12) {
  const review = ensureReviewState();
  return review.history.slice(0, limit);
}

export function gradeReview(key, result = 'good') {
  const review = ensureReviewQueue();
  const item = review.items[key];
  if (!item) return null;
  const today = todayKey();
  const previousStage = Math.max(0, Math.min(REVIEW_INTERVALS.length - 1, Number(item.stage) || 0));
  let stage = previousStage;
  let due = today;
  let label = '记得';

  if (result === 'again') {
    stage = 0;
    due = shiftDate(today, 1);
    item.lapses = (Number(item.lapses) || 0) + 1;
    label = '忘记';
  } else if (result === 'hard') {
    stage = Math.max(0, previousStage - 1);
    due = shiftDate(today, Math.max(1, Math.round(REVIEW_INTERVALS[stage] / 2)));
    label = '模糊';
  } else if (result === 'easy') {
    stage = Math.min(REVIEW_INTERVALS.length - 1, previousStage + 2);
    due = shiftDate(today, REVIEW_INTERVALS[stage]);
    label = '很熟';
  } else {
    stage = Math.min(REVIEW_INTERVALS.length - 1, previousStage + 1);
    due = shiftDate(today, REVIEW_INTERVALS[stage]);
  }

  item.stage = stage;
  item.due = due;
  item.lastReviewed = today;
  item.reps = (Number(item.reps) || 0) + 1;

  review.history = [
    {
      date: today,
      at: new Date().toISOString(),
      key: item.key,
      type: item.type,
      targetId: item.targetId,
      result: ['again', 'hard', 'good', 'easy'].includes(result) ? result : 'good',
      label,
      stage,
      due,
    },
    ...review.history,
  ].slice(0, 500);

  const gained = result === 'again' ? 2 : result === 'hard' ? 4 : result === 'easy' ? 10 : 7;
  state.xp = (Number(state.xp) || 0) + gained;

  if (item.type === 'module') {
    const progress = getProgress(item.targetId);
    progress.reviews = (Number(progress.reviews) || 0) + 1;
    progress.lastStudied = today;
    if (['good', 'easy'].includes(result)) {
      progress.mastery = clamp((Number(progress.mastery) || 0) + 2, 0, 100);
    }
  }

  state.sessions = [
    ...(state.sessions || []),
    {
      id: `${Date.now()}-review`,
      date: today,
      minutes: 2,
      moduleId: item.type === 'module' ? item.targetId : '',
      kind: 'review',
    },
  ].slice(-400);
  touchStreak();
  save();
  return { item: { ...item }, due, stage, gained, label };
}

function scheduleQuestionReview(question, correct) {
  const review = ensureReviewState();
  const key = `question:${question.id}`;
  const existing = review.items[key];
  const today = todayKey();

  if (!correct) {
    if (!existing) {
      review.items[key] = makeReviewItem('question', question.id, shiftDate(today, 1), {
        moduleId: question.moduleId || '',
      });
    } else {
      existing.stage = 0;
      existing.due = shiftDate(today, 1);
      existing.lastReviewed = today;
      existing.lapses = (Number(existing.lapses) || 0) + 1;
      existing.reps = (Number(existing.reps) || 0) + 1;
    }
    return;
  }

  if (existing && existing.due <= today) {
    const stage = Math.min(REVIEW_INTERVALS.length - 1, (Number(existing.stage) || 0) + 1);
    existing.stage = stage;
    existing.due = shiftDate(today, REVIEW_INTERVALS[stage]);
    existing.lastReviewed = today;
    existing.reps = (Number(existing.reps) || 0) + 1;
  }
}

function scheduleModuleReview(moduleId, kind='study', mastery=0) {
  if (!moduleId) return;
  const review = ensureReviewState();
  const key = `module:${moduleId}`;
  if (review.items[key]) return;
  const today = todayKey();
  const interval = kind === 'review' ? 2 : mastery < 40 ? 1 : 2;
  review.items[key] = makeReviewItem('module', moduleId, shiftDate(today, interval));
}

function scheduleNoteReview(note) {
  if (!note?.id) return;
  const review = ensureReviewState();
  const key = `note:${note.id}`;
  if (review.items[key]) return;
  const date = String(note.updatedAt || note.createdAt || new Date().toISOString()).slice(0, 10);
  review.items[key] = makeReviewItem('note', note.id, shiftDate(date || todayKey(), 7));
}

function forgetNoteReview(id) {
  const review = ensureReviewState();
  delete review.items[`note:${id}`];
}


function buildPlan(track) {
  const chosen = track || computeActiveTrack(state);
  state.plan = {
    date: todayKey(),
    track: chosen,
    tasks: generatePlan(state, todayKey(), chosen),
  };
  save();
  return state.plan;
}

export function todayPlan() {
  if (state.plan.date !== todayKey() || !state.plan.tasks?.length) {
    buildPlan(computeActiveTrack(state));
  } else {
    if (!state.plan.track) {
      state.plan.track = computeActiveTrack(state);
      save();
    }
    // Upgrade plans created before the 985/211 intensity mode was added.
    if (
      isEliteTier(state) &&
      Number(state.profile.dailyMinutes) >= 60 &&
      state.profile.focus !== 'code' &&
      !state.plan.tasks.some((task) => task.type === 'elite')
    ) {
      const doneById = new Map(state.plan.tasks.map((task) => [task.id, task.done]));
      const track = state.plan.track || computeActiveTrack(state);
      state.plan = {
        date: todayKey(),
        track,
        tasks: generatePlan(state, todayKey(), track).map((task) => ({
          ...task,
          done: Boolean(doneById.get(task.id)),
        })),
      };
      save();
    }
  }

  if (!state.gate.passed && !state.gate.required) {
    const learned = (state.sessions || []).filter((session) => session.kind === 'learn').length;
    if (learned >= 3) {
      state.gate = {
        ...state.gate,
        required: true,
        triggeredAt: new Date().toISOString(),
      };
      save();
    }
  }

  if (state.gate.required && !state.plan.tasks.some((task) => task.type === 'exam')) {
    const paper = gatePaperFor(state.profile);
    state.plan.tasks.unshift({
      id: `${todayKey()}-gate`,
      type: 'exam',
      paperId: paper.id,
      title: `阶段检测 · ${paper.title}`,
      detail: `${paper.count} 题 · ${paper.duration} 分钟 · ${paper.pass} 分及格后解锁新内容`,
      minutes: paper.duration,
      done: false,
    });
    save();
  }
  return state.plan;
}

export function regeneratePlan() {
  return buildPlan(computeActiveTrack(state));
}

export function currentStreak() {
  if (!state.streak.last) return 0;
  const today = todayKey();
  const yesterday = todayKey(new Date(Date.now() - 86400000));
  return [today, yesterday].includes(state.streak.last) ? state.streak.days : 0;
}

function touchStreak() {
  const today = todayKey();
  const yesterday = todayKey(new Date(Date.now() - 86400000));
  if (state.streak.last === today) return;
  state.streak.days = state.streak.last === yesterday ? state.streak.days + 1 : 1;
  state.streak.last = today;
}

export function getProgress(moduleId) {
  if (!state.progress[moduleId]) {
    state.progress[moduleId] = { mastery: 0, minutes: 0, lastStudied: '', reviews: 0 };
  }
  return state.progress[moduleId];
}

export function recordStudy({ moduleId, minutes = 0, delta = 0, kind = 'study' }) {
  if (!moduleId) return;
  const progress = getProgress(moduleId);
  progress.mastery = clamp(progress.mastery + delta, 0, 100);
  progress.minutes = (progress.minutes || 0) + minutes;
  progress.lastStudied = todayKey();
  if (kind === 'review') progress.reviews = (progress.reviews || 0) + 1;
  const session = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: todayKey(),
    minutes,
    moduleId,
    kind,
  };
  state.sessions = [...(state.sessions || []), session].slice(-400);
  state.xp = (Number(state.xp) || 0) + Math.max(2, Math.round(minutes / 8)) + Math.round(delta * 1.5);
  scheduleModuleReview(moduleId, kind, progress.mastery);
  touchStreak();
  save();
}

export function completeTask(taskId) {
  const plan = todayPlan();
  const task = plan.tasks.find((item) => item.id === taskId);
  if (!task || task.done) return { changed: false };
  if (task.type === 'exam') {
    return { changed: false, blocked: true, exam: true, task };
  }
  if (state.gate.required && !state.gate.passed) {
    return {
      changed: false,
      blocked: true,
      gate: true,
      task,
      gatePaperId: gatePaperFor(state.profile).id,
    };
  }
  task.done = true;
  recordStudy({
    moduleId: task.moduleId,
    minutes: task.minutes,
    delta: task.type === 'review' ? 4 : task.type === 'elite' ? 5 : 7,
    kind: task.type,
  });

  let gateTriggered = false;
  if (task.type === 'learn' && !state.gate.passed) {
    const learned = (state.sessions || []).filter((session) => session.kind === 'learn').length;
    if (learned >= 3) {
      state.gate = {
        ...state.gate,
        required: true,
        triggeredAt: new Date().toISOString(),
      };
      gateTriggered = true;
      save();
      todayPlan();
    }
  }

  const allDone = state.plan.tasks.every((item) => item.done);
  if (allDone) {
    state.xp = (Number(state.xp) || 0) + 30;
  }
  save();
  return { changed: true, allDone, task, gateTriggered };
}

export function uncompleteTask(taskId) {
  const plan = todayPlan();
  const task = plan.tasks.find((item) => item.id === taskId);
  if (!task || !task.done) return;
  task.done = false;
  save();
}

export function logFocus(minutes, moduleId) {
  const value = clamp(Math.round(Number(minutes) || 0), 1, 180);
  recordStudy({ moduleId, minutes: value, delta: moduleId ? 2 : 0, kind: 'focus' });
  return value;
}

export function addMastery(moduleId, delta = 8) {
  recordStudy({ moduleId, minutes: 10, delta, kind: 'manual' });
}

export function updateProfile(patch) {
  state.profile = { ...state.profile, ...patch };
  if (Array.isArray(patch.subjects)) {
    state.profile.subjects = [...new Set(patch.subjects)];
  }
  state.plan = { date: '', tasks: [] };
  todayPlan();
  save();
}

export function finishOnboarding(patch) {
  state.profile = { ...state.profile, ...patch };
  state.onboarded = true;
  state.plan = { date: '', tasks: [] };
  todayPlan();
  save();
}

export function recordQuizAnswer(question, correct, chosen) {
  const attempt = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: todayKey(),
    questionId: question.id,
    moduleId: question.moduleId,
    correct,
    chosen,
  };
  state.quiz.attempts = [...(state.quiz.attempts || []), attempt].slice(-600);
  const wrong = state.quiz.wrong || [];
  if (correct) {
    state.quiz.wrong = wrong.filter((item) => item.questionId !== question.id);
    const progress = getProgress(question.moduleId);
    progress.mastery = clamp(progress.mastery + 2, 0, 100);
    progress.lastStudied = todayKey();
    state.xp = (Number(state.xp) || 0) + 8;
  } else {
    const existing = wrong.find((item) => item.questionId === question.id);
    if (existing) {
      existing.times = (existing.times || 1) + 1;
      existing.lastDate = todayKey();
    } else {
      wrong.push({ questionId: question.id, times: 1, lastDate: todayKey() });
    }
    state.quiz.wrong = wrong;
    state.xp = (Number(state.xp) || 0) + 2;
  }
  scheduleQuestionReview(question, correct);
  touchStreak();
  save();
}

export function finishQuiz({ count, correct }) {
  state.xp = (Number(state.xp) || 0) + Math.round((correct / Math.max(count, 1)) * 40);
  state.sessions = [
    ...(state.sessions || []),
    {
      id: `${Date.now()}-quiz`,
      date: todayKey(),
      minutes: Math.max(5, count * 2),
      moduleId: '',
      kind: 'quiz',
    },
  ].slice(-400);
  touchStreak();
  save();
}

export function finishExam({ paper, score, correct, total }) {
  const passed = score >= (paper.pass || 60);
  state.exams = [
    ...(state.exams || []),
    {
      id: `${Date.now()}-exam`,
      paperId: paper.id,
      paperTitle: paper.title,
      type: paper.type,
      date: todayKey(),
      score,
      correct,
      total,
      passed,
      gate: Boolean(paper.gate),
    },
  ].slice(-100);
  state.sessions = [
    ...(state.sessions || []),
    {
      id: `${Date.now()}-exam`,
      date: todayKey(),
      minutes: Math.max(10, Math.round((paper.duration || 30) * 0.6)),
      moduleId: '',
      kind: 'exam',
    },
  ].slice(-400);
  state.xp = (Number(state.xp) || 0) + (passed ? 50 : 10);

  if (paper.gate) {
    if (passed) {
      state.gate = {
        ...state.gate,
        required: false,
        passed: true,
        passedAt: new Date().toISOString(),
      };
      state.plan.tasks = (state.plan.tasks || []).filter((task) => task.type !== 'exam');
    } else {
      state.gate = {
        ...state.gate,
        required: true,
        passed: false,
      };
    }
  }

  touchStreak();
  save();
  return { passed, score };
}

export function markVideoWatched({ creator, topic, url, moduleId = '' }) {
  const entry = {
    id: `${Date.now()}-video`,
    date: todayKey(),
    creator,
    topic,
    url,
    moduleId,
    minutes: 10,
  };
  state.videoWatched = [entry, ...(state.videoWatched || [])].slice(0, 80);
  state.sessions = [
    ...(state.sessions || []),
    {
      id: `${Date.now()}-video-session`,
      date: todayKey(),
      minutes: 10,
      moduleId,
      kind: 'video',
    },
  ].slice(-400);
  state.xp = (Number(state.xp) || 0) + 5;
  touchStreak();
  save();
  return entry;
}

export function addNote({ title, body, tags = [], sourceUrl = '' }) {
  const note = {
    id:
      globalThis.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: String(title || '未命名笔记').slice(0, 120),
    body: String(body || '').slice(0, 8000),
    tags,
    sourceUrl,
    createdAt: new Date().toISOString(),
  };
  state.notes = [note, ...(state.notes || [])].slice(0, 100);
  state.xp = (Number(state.xp) || 0) + 5;
  scheduleNoteReview(note);
  save();
  return note;
}

export function updateNote(id, patch = {}) {
  state.notes = (state.notes || []).map((note) =>
    note.id === id
      ? {
          ...note,
          ...patch,
          title: String(patch.title ?? note.title).slice(0, 120),
          body: String(patch.body ?? note.body).slice(0, 8000),
          tags: patch.tags ?? note.tags,
          sourceUrl: patch.sourceUrl ?? note.sourceUrl,
          updatedAt: new Date().toISOString(),
        }
      : note,
  );
  const updated = state.notes.find((note) => note.id === id);
  if (updated) scheduleNoteReview(updated);
  save();
}

export function deleteNote(id) {
  state.notes = (state.notes || []).filter((note) => note.id !== id);
  forgetNoteReview(id);
  save();
}

export function updateSettings(patch) {
  state.settings = {
    search: {
      provider: String(patch?.search?.provider || state.settings.search.provider || 'auto'),
    },
  };
  save();
}

export function updateChat(messages) {
  state.chat = { ...state.chat, messages: messages.slice(-40) };
  save();
}

export function updateTutorState(patch) {
  state.chat = {
    ...state.chat,
    tutor: { ...(state.chat?.tutor || {}), ...(patch || {}) },
  };
  save();
  return state.chat.tutor;
}

export function clearChat() {
  state.chat = {
    messages: [],
    tutor: {
      mode: 'socratic',
      level: '中级',
      scenario: '',
      summary: '',
      turns: 0,
    },
  };
  save();
}

export function exportData() {
  return JSON.stringify(state, null, 2);
}

export function importData(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
    throw new Error('这不是有效的拾阶备份文件。');
  }
  const base = defaultState();
  const merged = {
    ...base,
    ...parsed,
    profile: { ...base.profile, ...parsed.profile },
    chat: {
      ...base.chat,
      ...(parsed.chat || {}),
      messages: (Array.isArray(parsed.chat?.messages) ? parsed.chat.messages : base.chat.messages).map(
        ({ model: _model, mode: _mode, ...message }) => message,
      ),
      tutor: { ...base.chat.tutor, ...(parsed.chat?.tutor || {}) },
    },
    settings: {
      search: {
        provider: String(parsed.settings?.search?.provider || base.settings.search.provider),
      },
    },
  };
  localStorage.setItem(KEY, JSON.stringify(merged));
}

export function resetAll() {
  localStorage.removeItem(KEY);
}

export function rememberRoute(route) {
  state.meta.lastRoute = route;
  save();
}

// Build today's plan on first load and whenever the date changes.
todayPlan();
