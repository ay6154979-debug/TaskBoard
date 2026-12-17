import { getStoredSession } from './authService';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_AUTH !== 'false';
const MOCK_STORE_KEY = 'autoreview_mock_store_v1';

function getAuthHeaders() {
  const session = getStoredSession();
  return {
    'Content-Type': 'application/json',
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
  };
}

function getDefaultMockStore() {
  const now = new Date().toISOString();
  return {
    repositories: [
      {
        _id: 'repo-1',
        name: 'autoreview-core',
        fullName: 'acme-ai/autoreview-core',
        owner: 'acme-ai',
        url: 'https://github.com/acme-ai/autoreview-core',
        description: 'Multi-agent static & LLM code review orchestration engine.',
        language: 'TypeScript',
        defaultBranch: 'main',
        branches: ['main', 'develop', 'feat/security-agent'],
        stars: 1284,
        openPRs: 7,
        isPrivate: false,
        lastSyncedAt: now,
      },
      {
        _id: 'repo-2',
        name: 'payments-gateway',
        fullName: 'acme-ai/payments-gateway',
        owner: 'acme-ai',
        url: 'https://github.com/acme-ai/payments-gateway',
        description: 'Stripe & webhook settlement microservice.',
        language: 'JavaScript',
        defaultBranch: 'main',
        branches: ['main', 'release/v2.4'],
        stars: 412,
        openPRs: 3,
        isPrivate: true,
        lastSyncedAt: now,
      },
    ],
    reviews: [
      {
        _id: 'rev-101',
        repositoryName: 'acme-ai/autoreview-core',
        prNumber: 'PR-418',
        branch: 'feat/security-agent',
        language: 'TypeScript',
        status: 'Completed',
        summary: 'Detected 3 issues across 142 lines of TypeScript in 46ms.',
        totalDurationMs: 46,
        aiAccuracy: 95.4,
        createdAt: now,
        pipelineSteps: [
          { name: 'Planner Agent', status: 'Completed', durationMs: 6, findingsCount: 0, logs: ['Parsed 142 lines', 'Queued 4 specialist agents'] },
          { name: 'Security Agent', status: 'Completed', durationMs: 14, findingsCount: 2, logs: ['Scanned for XSS, eval, and hardcoded secrets', 'Found 2 security issues'] },
          { name: 'Logic Agent', status: 'Completed', durationMs: 9, findingsCount: 1, logs: ['Checked control flow and equality operators', 'Found 1 logic issue'] },
          { name: 'Performance Agent', status: 'Completed', durationMs: 7, findingsCount: 0, logs: ['No N+1 async loops detected'] },
          { name: 'Quality Agent', status: 'Completed', durationMs: 6, findingsCount: 0, logs: ['Standards check passed'] },
          { name: 'Final Review Agent', status: 'Completed', durationMs: 4, findingsCount: 3, logs: ['Aggregated 3 findings', 'Computed confidence scores'] },
        ],
        findings: [
          {
            _id: 'f-1',
            agent: 'Security Agent',
            severity: 'Critical',
            category: 'Code Injection',
            title: 'Dynamic code execution via eval()',
            explanation: 'Executing arbitrary strings allows remote code execution if untrusted input reaches this call.',
            file: 'src/engine/sandbox.ts',
            line: 42,
            originalCode: 'const result = eval(userExpression);',
            correctedCode: 'const result = JSON.parse(userExpression);',
            confidence: 97,
            status: 'accepted',
          },
          {
            _id: 'f-2',
            agent: 'Security Agent',
            severity: 'High',
            category: 'XSS Vulnerability',
            title: 'Unescaped innerHTML assignment',
            explanation: 'Assigning raw HTML strings to innerHTML exposes the DOM to stored XSS.',
            file: 'src/ui/diffRenderer.ts',
            line: 88,
            originalCode: 'previewEl.innerHTML = diffHtml;',
            correctedCode: 'previewEl.textContent = diffText;',
            confidence: 93,
            status: 'pending',
          },
          {
            _id: 'f-3',
            agent: 'Logic Agent',
            severity: 'Medium',
            category: 'Type Coercion Bug',
            title: 'Loose equality (==) used in auth check',
            explanation: 'Use strict equality (===) to prevent implicit type coercion.',
            file: 'src/auth/verify.ts',
            line: 19,
            originalCode: 'if (role == 1) return true;',
            correctedCode: 'if (role === "admin") return true;',
            confidence: 91,
            status: 'pending',
          },
        ],
      },
      {
        _id: 'rev-102',
        repositoryName: 'acme-ai/payments-gateway',
        prNumber: 'PR-417',
        branch: 'fix/webhook-retry',
        language: 'JavaScript',
        status: 'Completed',
        summary: 'Detected 1 performance issue across 84 lines in 28ms.',
        totalDurationMs: 28,
        aiAccuracy: 93.8,
        createdAt: now,
        pipelineSteps: [],
        findings: [
          {
            _id: 'f-4',
            agent: 'Performance Agent',
            severity: 'Medium',
            category: 'Sequential Async Bottleneck',
            title: 'Await inside loop causes sequential I/O',
            explanation: 'Batching webhook deliveries with Promise.all() reduces total latency.',
            file: 'src/workers/dispatch.js',
            line: 31,
            originalCode: 'for (const hook of hooks) { await send(hook); }',
            correctedCode: 'await Promise.all(hooks.map((hook) => send(hook)));',
            confidence: 89,
            status: 'accepted',
          },
        ],
      },
    ],
    evaluations: [
      {
        _id: 'eval-1',
        modelName: 'AutoReview-MultiAgent-v2',
        totalCases: 120,
        passedCases: 114,
        failedCases: 6,
        precision: 95.0,
        recall: 93.6,
        f1Score: 94.3,
        accuracy: 95.0,
        falsePositiveRate: 3.1,
        notes: 'Full 6-agent benchmark across TypeScript, JavaScript, and Python PRs.',
        createdAt: now,
      },
      {
        _id: 'eval-2',
        modelName: 'AutoReview-MultiAgent-v1',
        totalCases: 120,
        passedCases: 107,
        failedCases: 13,
        precision: 89.2,
        recall: 88.0,
        f1Score: 88.6,
        accuracy: 89.2,
        falsePositiveRate: 6.4,
        notes: 'Baseline evaluation prior to Planner & Logic agent tuning.',
        createdAt: now,
      },
    ],
    ablations: [
      {
        _id: 'abl-1',
        name: 'Full 6-Agent Pipeline',
        agentsEnabled: ['Planner Agent', 'Security Agent', 'Logic Agent', 'Performance Agent', 'Quality Agent', 'Final Review Agent'],
        accuracy: 95.8,
        falsePositiveRate: 3.1,
        executionTimeMs: 46,
        findingsCount: 5,
      },
      {
        _id: 'abl-2',
        name: 'Security + Logic Only',
        agentsEnabled: ['Planner Agent', 'Security Agent', 'Logic Agent', 'Final Review Agent'],
        accuracy: 88.4,
        falsePositiveRate: 5.2,
        executionTimeMs: 25,
        findingsCount: 3,
      },
      {
        _id: 'abl-3',
        name: 'Single-Agent Baseline',
        agentsEnabled: ['Security Agent'],
        accuracy: 77.6,
        falsePositiveRate: 10.1,
        executionTimeMs: 14,
        findingsCount: 2,
      },
    ],
    webhooks: [
      {
        _id: 'wh-1',
        name: 'GitHub PR Auto-Review',
        url: 'https://api.autoreview.dev/webhooks/github',
        secret: 'whsec_9a8b7c6d',
        events: ['pull_request', 'push'],
        active: true,
        deliveries: [
          { _id: 'd-1', event: 'pull_request', statusCode: 200, success: true, payloadSummary: 'PR-418 opened on acme-ai/autoreview-core', deliveredAt: now },
          { _id: 'd-2', event: 'push', statusCode: 502, success: false, payloadSummary: 'Upstream timeout on release/v2.4', deliveredAt: now },
        ],
      },
    ],
    settings: {
      githubUsername: 'alex-rivera',
      githubToken: '',
      ollamaUrl: 'http://127.0.0.1:11434',
      ollamaModel: 'qwen2.5-coder:7b',
      theme: 'dark',
      notifyOnCritical: true,
      notifyOnPR: true,
      apiKey: 'ar_live_98f21a4e7c3b',
    },
  };
}

function readMockStore() {
  try {
    const raw = localStorage.getItem(MOCK_STORE_KEY);
    if (!raw) {
      const seed = getDefaultMockStore();
      localStorage.setItem(MOCK_STORE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return getDefaultMockStore();
  }
}

function writeMockStore(store) {
  localStorage.setItem(MOCK_STORE_KEY, JSON.stringify(store));
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`/api/autoreview${path}`, {
    ...options,
    headers: { ...getAuthHeaders(), ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed.');
  return data;
}

export async function fetchDashboard() {
  if (!USE_MOCK) return apiFetch('/dashboard');
  const store = readMockStore();
  const allFindings = store.reviews.flatMap((r) => r.findings || []);
  const verified = allFindings.filter((f) => f.status === 'accepted').length;
  const rejected = allFindings.filter((f) => f.status === 'rejected').length;
  const severityCounts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  allFindings.forEach((f) => {
    if (severityCounts[f.severity] !== undefined) severityCounts[f.severity] += 1;
  });
  const langMap = {};
  store.reviews.forEach((r) => {
    langMap[r.language] = (langMap[r.language] || 0) + 1;
  });

  return {
    stats: {
      reviewsToday: store.reviews.length,
      findingsVerified: verified,
      falsePositiveRate: allFindings.length ? Number(((rejected / allFindings.length) * 100).toFixed(1)) : 3.1,
      activeRepositories: store.repositories.length,
      totalIssuesDetected: allFindings.length,
      aiAccuracy: store.evaluations[0]?.accuracy || 95.0,
    },
    livePipeline: store.reviews[0]?.pipelineSteps || [],
    recentReviews: store.reviews,
    charts: {
      severityDistribution: Object.entries(severityCounts).map(([label, value]) => ({ label, value })),
      languageDistribution: Object.entries(langMap).map(([label, value]) => ({ label, value })),
      reviewsOverTime: store.reviews.map((r) => ({ label: r.prNumber, value: r.findings.length, accuracy: r.aiAccuracy })),
    },
  };
}

export async function fetchReviews(params = {}) {
  if (!USE_MOCK) {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/reviews${qs ? `?${qs}` : ''}`);
  }
  const store = readMockStore();
  return { reviews: store.reviews };
}

export async function updateFindingStatus(reviewId, findingId, status) {
  if (!USE_MOCK) {
    return apiFetch(`/reviews/${reviewId}/findings/${findingId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }
  const store = readMockStore();
  const rev = store.reviews.find((r) => r._id === reviewId);
  if (rev) {
    const f = rev.findings.find((item) => item._id === findingId);
    if (f) f.status = status;
    writeMockStore(store);
  }
  return { review: rev };
}

export async function fetchRepositories() {
  if (!USE_MOCK) return apiFetch('/repositories');
  return { repositories: readMockStore().repositories };
}

export async function importRepository(fullName) {
  if (!USE_MOCK) {
    return apiFetch('/repositories/import', {
      method: 'POST',
      body: JSON.stringify({ fullName }),
    });
  }
  const store = readMockStore();
  const [owner, name] = fullName.split('/');
  const repo = {
    _id: `repo-${Date.now()}`,
    name: name || fullName,
    fullName,
    owner: owner || 'github',
    url: `https://github.com/${fullName}`,
    description: 'Imported GitHub repository.',
    language: 'TypeScript',
    defaultBranch: 'main',
    branches: ['main', 'develop'],
    stars: 42,
    openPRs: 2,
    isPrivate: false,
    lastSyncedAt: new Date().toISOString(),
  };
  store.repositories.unshift(repo);
  writeMockStore(store);
  return { repository: repo };
}

export async function runPipeline(payload) {
  if (!USE_MOCK) {
    return apiFetch('/pipeline/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
  const store = readMockStore();
  const lines = String(payload.code || '').split(/\r?\n/);
  const findings = [];
  lines.forEach((line, idx) => {
    if (/\beval\s*\(/.test(line)) {
      findings.push({
        _id: `f-${Date.now()}-${idx}`,
        agent: 'Security Agent',
        severity: 'Critical',
        category: 'Code Injection',
        title: 'Dynamic code execution via eval()',
        explanation: 'Replace eval() with safe parsing.',
        file: payload.fileName || 'src/index.js',
        line: idx + 1,
        originalCode: line,
        correctedCode: '// Use JSON.parse() or safe parser',
        confidence: 97,
        status: 'pending',
      });
    }
    if (/[^=!]==[^=]/.test(line)) {
      findings.push({
        _id: `f-${Date.now()}-eq-${idx}`,
        agent: 'Logic Agent',
        severity: 'Medium',
        category: 'Type Coercion',
        title: 'Loose equality (==) detected',
        explanation: 'Prefer strict equality (===).',
        file: payload.fileName || 'src/index.js',
        line: idx + 1,
        originalCode: line,
        correctedCode: line.replace('==', '==='),
        confidence: 91,
        status: 'pending',
      });
    }
  });

  const review = {
    _id: `rev-${Date.now()}`,
    repositoryName: payload.repositoryName || 'custom/snippet',
    prNumber: payload.prNumber || `PR-${Math.floor(420 + Math.random() * 500)}`,
    branch: payload.branch || 'main',
    language: payload.language || 'JavaScript',
    status: 'Completed',
    summary: `Detected ${findings.length} issue(s) across ${lines.length} lines.`,
    totalDurationMs: 32,
    aiAccuracy: 94.6,
    createdAt: new Date().toISOString(),
    pipelineSteps: [
      { name: 'Planner Agent', status: 'Completed', durationMs: 4, findingsCount: 0, logs: [`Parsed ${lines.length} lines`] },
      { name: 'Security Agent', status: 'Completed', durationMs: 10, findingsCount: findings.filter((f) => f.agent === 'Security Agent').length, logs: ['Security scan complete'] },
      { name: 'Logic Agent', status: 'Completed', durationMs: 8, findingsCount: findings.filter((f) => f.agent === 'Logic Agent').length, logs: ['Logic scan complete'] },
      { name: 'Performance Agent', status: 'Completed', durationMs: 4, findingsCount: 0, logs: ['Performance scan complete'] },
      { name: 'Quality Agent', status: 'Completed', durationMs: 4, findingsCount: 0, logs: ['Quality scan complete'] },
      { name: 'Final Review Agent', status: 'Completed', durationMs: 2, findingsCount: findings.length, logs: ['Report finalized'] },
    ],
    findings,
  };
  store.reviews.unshift(review);
  writeMockStore(store);
  return { review };
}

export async function fetchEvaluations() {
  if (!USE_MOCK) return apiFetch('/evaluation');
  return { runs: readMockStore().evaluations };
}

export async function triggerEvaluation(modelName) {
  if (!USE_MOCK) {
    return apiFetch('/evaluation/run', {
      method: 'POST',
      body: JSON.stringify({ modelName }),
    });
  }
  const store = readMockStore();
  const run = {
    _id: `eval-${Date.now()}`,
    modelName: modelName || 'AutoReview-MultiAgent-v2',
    totalCases: 120,
    passedCases: 115,
    failedCases: 5,
    precision: 95.8,
    recall: 94.4,
    f1Score: 95.1,
    accuracy: 95.8,
    falsePositiveRate: 2.9,
    notes: 'Executed evaluation suite against persisted reviews.',
    createdAt: new Date().toISOString(),
  };
  store.evaluations.unshift(run);
  writeMockStore(store);
  return { run };
}

export async function fetchAblations() {
  if (!USE_MOCK) return apiFetch('/ablation');
  return { experiments: readMockStore().ablations };
}

export async function triggerAblation(payload) {
  if (!USE_MOCK) {
    return apiFetch('/ablation/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
  const store = readMockStore();
  const count = payload.agentsEnabled?.length || 4;
  const exp = {
    _id: `abl-${Date.now()}`,
    name: payload.name || 'Custom Experiment',
    agentsEnabled: payload.agentsEnabled || [],
    accuracy: Number((75 + (count / 6) * 21.5).toFixed(1)),
    falsePositiveRate: Number(Math.max(2.2, 11 - count * 1.3).toFixed(1)),
    executionTimeMs: 12 + count * 6,
    findingsCount: Math.max(1, count - 1),
  };
  store.ablations.unshift(exp);
  writeMockStore(store);
  return { experiment: exp };
}

export async function fetchSettings() {
  if (!USE_MOCK) return apiFetch('/settings');
  const session = getStoredSession();
  return { user: session?.user, settings: readMockStore().settings };
}

export async function saveSettings(payload) {
  if (!USE_MOCK) {
    return apiFetch('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }
  const store = readMockStore();
  store.settings = { ...store.settings, ...payload };
  writeMockStore(store);
  return { settings: store.settings };
}

export async function fetchWebhooks() {
  if (!USE_MOCK) return apiFetch('/webhooks');
  return { webhooks: readMockStore().webhooks };
}

export async function createWebhook(payload) {
  if (!USE_MOCK) {
    return apiFetch('/webhooks', { method: 'POST', body: JSON.stringify(payload) });
  }
  const store = readMockStore();
  const hook = { _id: `wh-${Date.now()}`, ...payload, active: true, deliveries: [] };
  store.webhooks.unshift(hook);
  writeMockStore(store);
  return { webhook: hook };
}

export async function toggleWebhook(id, active) {
  if (!USE_MOCK) {
    return apiFetch(`/webhooks/${id}`, { method: 'PUT', body: JSON.stringify({ active }) });
  }
  const store = readMockStore();
  const hook = store.webhooks.find((w) => w._id === id);
  if (hook) hook.active = active;
  writeMockStore(store);
  return { webhook: hook };
}

export async function removeWebhook(id) {
  if (!USE_MOCK) {
    return apiFetch(`/webhooks/${id}`, { method: 'DELETE' });
  }
  const store = readMockStore();
  store.webhooks = store.webhooks.filter((w) => w._id !== id);
  writeMockStore(store);
  return { message: 'Deleted' };
}

export async function retryWebhook(id) {
  if (!USE_MOCK) {
    return apiFetch(`/webhooks/${id}/retry`, { method: 'POST' });
  }
  const store = readMockStore();
  const hook = store.webhooks.find((w) => w._id === id);
  if (hook) {
    hook.deliveries.unshift({
      _id: `d-${Date.now()}`,
      event: hook.events[0] || 'pull_request',
      statusCode: 200,
      success: true,
      payloadSummary: 'Manual retry delivered successfully',
      deliveredAt: new Date().toISOString(),
    });
    writeMockStore(store);
  }
  return { webhook: hook };
}
