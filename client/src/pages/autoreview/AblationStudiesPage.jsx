import React, { useEffect, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { AutoReviewShell } from '../../components/autoreview/AutoReviewShell';
import { fetchAblations, triggerAblation } from '../../services/autoreviewService';

const ALL_AGENTS = [
  'Planner Agent',
  'Security Agent',
  'Logic Agent',
  'Performance Agent',
  'Quality Agent',
  'Final Review Agent',
];

export function AblationStudiesPage({ user, onLogout }) {
  const [experiments, setExperiments] = useState([]);
  const [name, setName] = useState('Security + Performance Study');
  const [selectedAgents, setSelectedAgents] = useState([
    'Planner Agent',
    'Security Agent',
    'Performance Agent',
    'Final Review Agent',
  ]);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    fetchAblations().then((res) => setExperiments(res.experiments || []));
  }, []);

  function toggleAgent(agent) {
    setSelectedAgents((prev) =>
      prev.includes(agent) ? prev.filter((a) => a !== agent) : [...prev, agent]
    );
  }

  async function handleRun(e) {
    e.preventDefault();
    if (selectedAgents.length === 0) return;
    setRunning(true);
    try {
      const res = await triggerAblation({ name, agentsEnabled: selectedAgents });
      if (res.experiment) setExperiments((prev) => [res.experiment, ...prev]);
    } finally {
      setRunning(false);
    }
  }

  return (
    <AutoReviewShell
      user={user}
      title="Ablation Studies"
      subtitle="Compare individual agents and combinations across accuracy, latency, and false positives"
      onLogout={onLogout}
    >
      <form className="ar-card" onSubmit={handleRun} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 className="ar-card-title" style={{ margin: 0 }}>Run New Ablation Experiment</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <input
            className="ar-input"
            style={{ flex: '1 1 240px' }}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Experiment name"
          />
          <button type="submit" className="ar-btn ar-btn--primary" disabled={running || selectedAgents.length === 0}>
            <FlaskConical size={15} />
            <span>{running ? 'Running...' : 'Run Experiment'}</span>
          </button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ALL_AGENTS.map((agent) => {
            const active = selectedAgents.includes(agent);
            return (
              <button
                key={agent}
                type="button"
                className={`ar-btn ${active ? 'ar-btn--primary' : 'ar-btn--ghost'}`}
                onClick={() => toggleAgent(agent)}
              >
                {agent}
              </button>
            );
          })}
        </div>
      </form>

      <section className="ar-card">
        <h2 className="ar-card-title">Experiment Comparison</h2>
        <div className="ar-table-wrap">
          <table className="ar-table">
            <thead>
              <tr>
                <th>Experiment</th>
                <th>Agents Enabled</th>
                <th>Accuracy</th>
                <th>False-Positive Rate</th>
                <th>Execution Time</th>
                <th>Findings</th>
              </tr>
            </thead>
            <tbody>
              {experiments.map((exp) => (
                <tr key={exp._id}>
                  <td><strong>{exp.name}</strong></td>
                  <td>{exp.agentsEnabled?.length || 0} / 6</td>
                  <td><span className="ar-badge ar-badge--teal">{exp.accuracy}%</span></td>
                  <td>{exp.falsePositiveRate}%</td>
                  <td>{exp.executionTimeMs}ms</td>
                  <td>{exp.findingsCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AutoReviewShell>
  );
}
