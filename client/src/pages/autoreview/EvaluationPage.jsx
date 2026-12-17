import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { AutoReviewShell } from '../../components/autoreview/AutoReviewShell';
import { fetchEvaluations, triggerEvaluation } from '../../services/autoreviewService';

export function EvaluationPage({ user, onLogout }) {
  const [runs, setRuns] = useState([]);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    fetchEvaluations().then((res) => setRuns(res.runs || []));
  }, []);

  async function handleRun() {
    setRunning(true);
    try {
      const res = await triggerEvaluation('AutoReview-MultiAgent-v2');
      if (res.run) setRuns((prev) => [res.run, ...prev]);
    } finally {
      setRunning(false);
    }
  }

  const latest = runs[0] || {
    totalCases: 0,
    passedCases: 0,
    failedCases: 0,
    precision: 0,
    recall: 0,
    f1Score: 0,
    accuracy: 0,
    falsePositiveRate: 0,
  };

  const metrics = [
    { label: 'Total Test Cases', value: latest.totalCases },
    { label: 'Passed Tests', value: latest.passedCases },
    { label: 'Failed Tests', value: latest.failedCases },
    { label: 'Precision', value: `${latest.precision}%` },
    { label: 'Recall', value: `${latest.recall}%` },
    { label: 'F1 Score', value: `${latest.f1Score}%` },
    { label: 'Accuracy', value: `${latest.accuracy}%` },
    { label: 'False-Positive Rate', value: `${latest.falsePositiveRate}%` },
  ];

  return (
    <AutoReviewShell
      user={user}
      title="Model Evaluation"
      subtitle="Precision, recall, F1 score, and false-positive benchmarks"
      onLogout={onLogout}
      actions={
        <button type="button" className="ar-btn ar-btn--primary" onClick={handleRun} disabled={running}>
          <Play size={15} />
          <span>{running ? 'Evaluating...' : 'Run Evaluation'}</span>
        </button>
      }
    >
      <section className="ar-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
        {metrics.map((m) => (
          <div key={m.label} className="ar-stat-card">
            <span className="ar-stat-card__label">{m.label}</span>
            <strong className="ar-stat-card__value">{m.value}</strong>
          </div>
        ))}
      </section>

      <section className="ar-card">
        <h2 className="ar-card-title">Evaluation History</h2>
        <div className="ar-table-wrap">
          <table className="ar-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Cases</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1</th>
                <th>Accuracy</th>
                <th>FP Rate</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r._id}>
                  <td><strong>{r.modelName}</strong></td>
                  <td>{r.passedCases}/{r.totalCases}</td>
                  <td>{r.precision}%</td>
                  <td>{r.recall}%</td>
                  <td>{r.f1Score}%</td>
                  <td><span className="ar-badge ar-badge--teal">{r.accuracy}%</span></td>
                  <td>{r.falsePositiveRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AutoReviewShell>
  );
}
