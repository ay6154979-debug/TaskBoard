import React, { useState } from 'react';
import { Play, CheckCircle2, Clock } from 'lucide-react';
import { AutoReviewShell } from '../../components/autoreview/AutoReviewShell';
import { runPipeline } from '../../services/autoreviewService';

const SAMPLE_CODE = `var apiKey = "sk-hardcoded-demo-987654";
function processOrders(orders) {
  for (let i = 0; i < orders.length; i++) {
    if (orders[i].status == 1) {
      eval(orders[i].formula);
    }
  }
}`;

export function AgentPipelinePage({ user, onLogout }) {
  const [code, setCode] = useState(SAMPLE_CODE);
  const [language, setLanguage] = useState('JavaScript');
  const [fileName, setFileName] = useState('src/orders.js');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  async function handleRun(e) {
    e.preventDefault();
    setRunning(true);
    try {
      const res = await runPipeline({ code, language, fileName });
      setResult(res.review);
    } finally {
      setRunning(false);
    }
  }

  return (
    <AutoReviewShell
      user={user}
      title="Agent Pipeline"
      subtitle="Execute the 6-agent AI code review workflow on source code"
      onLogout={onLogout}
    >
      <form className="ar-card" onSubmit={handleRun} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <input
            className="ar-input"
            style={{ flex: '1 1 200px' }}
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="File path"
          />
          <select className="ar-select" style={{ flex: '0 1 160px' }} value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="JavaScript">JavaScript</option>
            <option value="TypeScript">TypeScript</option>
            <option value="Python">Python</option>
          </select>
          <button type="submit" className="ar-btn ar-btn--primary" disabled={running}>
            <Play size={15} />
            <span>{running ? 'Running 6 Agents...' : 'Run 6-Agent Pipeline'}</span>
          </button>
        </div>

        <textarea
          className="ar-textarea"
          rows={8}
          style={{ fontFamily: 'monospace' }}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </form>

      {result && (
        <div className="ar-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <h2 className="ar-card-title" style={{ margin: 0 }}>
              Execution Report · {result.prNumber}
            </h2>
            <span className="ar-badge ar-badge--teal">
              {result.totalDurationMs}ms · {result.aiAccuracy}% confidence
            </span>
          </div>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.88rem' }}>{result.summary}</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {(result.pipelineSteps || []).map((step) => (
              <div
                key={step.name}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: '#0b0f17',
                  border: '1px solid rgba(148, 163, 184, 0.14)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: '0.84rem', color: '#f8fafc' }}>{step.name}</strong>
                  {step.status === 'Completed' ? <CheckCircle2 size={14} color="#10b981" /> : <Clock size={14} color="#fbbf24" />}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginBottom: 6 }}>
                  {step.durationMs}ms · {step.findingsCount} findings
                </div>
                {(step.logs || []).map((log, idx) => (
                  <div key={idx} style={{ fontSize: '0.73rem', color: '#64748b' }}>
                    • {log}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </AutoReviewShell>
  );
}
