import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Cpu, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { AutoReviewShell } from '../../components/autoreview/AutoReviewShell';
import { fetchDashboard } from '../../services/autoreviewService';

export function AutoReviewDashboardPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const pipeline = data?.livePipeline || [];
  const reviews = data?.recentReviews || [];
  const charts = data?.charts || {};

  const statCards = [
    { label: 'Reviews Today', value: stats.reviewsToday ?? 0, delta: 'Last 24h' },
    { label: 'Findings Verified', value: stats.findingsVerified ?? 0, delta: 'Accepted fixes' },
    {
      label: 'False-Positive Rate',
      value: stats.falsePositiveRate !== null && stats.falsePositiveRate !== undefined ? `${stats.falsePositiveRate}%` : '—',
      delta: 'Rejected / total',
    },
    { label: 'Active Repositories', value: stats.activeRepositories ?? 0, delta: 'Connected' },
    { label: 'Total Issues Detected', value: stats.totalIssuesDetected ?? 0, delta: 'Across all PRs' },
    {
      label: 'AI Accuracy',
      value: stats.aiAccuracy !== null && stats.aiAccuracy !== undefined ? `${stats.aiAccuracy}%` : '—',
      delta: 'Latest evaluation',
    },
  ];

  const maxSev = Math.max(1, ...(charts.severityDistribution || []).map((s) => s.value));
  const maxLang = Math.max(1, ...(charts.languageDistribution || []).map((l) => l.value));

  return (
    <AutoReviewShell
      user={user}
      title="Dashboard"
      subtitle="Real-time AI code review telemetry, agent pipeline, and accuracy analytics"
      onLogout={onLogout}
    >
      {loading ? (
        <div className="ar-card">Loading AutoReview telemetry...</div>
      ) : (
        <>
          <section className="ar-stats-grid" aria-label="Key metrics">
            {statCards.map((card) => (
              <div key={card.label} className="ar-stat-card">
                <span className="ar-stat-card__label">{card.label}</span>
                <strong className="ar-stat-card__value">{card.value}</strong>
                <span className="ar-stat-card__delta">{card.delta}</span>
              </div>
            ))}
          </section>

          <section className="ar-card">
            <h2 className="ar-card-title">Live 6-Agent Pipeline</h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: 10,
              }}
            >
              {pipeline.map((step) => (
                <div
                  key={step.name}
                  style={{
                    padding: '12px',
                    borderRadius: 10,
                    background: '#0b0f17',
                    border: '1px solid rgba(148, 163, 184, 0.14)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f8fafc' }}>
                      {step.name}
                    </span>
                    {step.status === 'Completed' ? (
                      <CheckCircle2 size={15} color="#10b981" />
                    ) : step.status === 'Failed' ? (
                      <AlertTriangle size={15} color="#f87171" />
                    ) : (
                      <Clock size={15} color="#fbbf24" />
                    )}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#94a3b8' }}>
                    <span>{step.status}</span>
                    <span>{step.durationMs}ms</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 16,
            }}
          >
            <div className="ar-card">
              <h2 className="ar-card-title">Issues by Severity</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(charts.severityDistribution || []).map((item) => (
                  <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                    <div style={{ height: 7, borderRadius: 99, background: '#1e293b', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${(item.value / maxSev) * 100}%`,
                          background:
                            item.label === 'Critical'
                              ? '#ef4444'
                              : item.label === 'High'
                              ? '#f59e0b'
                              : '#14b8a6',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="ar-card">
              <h2 className="ar-card-title">Language Distribution</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(charts.languageDistribution || []).map((item) => (
                  <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span>{item.label}</span>
                      <strong>{item.value} PRs</strong>
                    </div>
                    <div style={{ height: 7, borderRadius: 99, background: '#1e293b', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${(item.value / maxLang) * 100}%`,
                          background: '#10b981',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="ar-card">
              <h2 className="ar-card-title">AI Accuracy &amp; Reviews Trend</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(charts.reviewsOverTime || []).map((pt) => (
                  <div key={pt.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8rem' }}>
                    <span style={{ width: 64, color: '#94a3b8' }}>{pt.label}</span>
                    <div style={{ flex: 1, height: 7, borderRadius: 99, background: '#1e293b', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pt.accuracy}%`, background: '#14b8a6' }} />
                    </div>
                    <strong style={{ color: '#34d399' }}>{pt.accuracy}%</strong>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="ar-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 className="ar-card-title" style={{ margin: 0 }}>Recent Reviews</h2>
              <button
                type="button"
                className="ar-btn ar-btn--ghost"
                onClick={() => navigate('/pipeline')}
              >
                <Cpu size={15} />
                <span>Run New Review</span>
              </button>
            </div>
            <div className="ar-table-wrap">
              <table className="ar-table">
                <thead>
                  <tr>
                    <th>PR ID</th>
                    <th>Repository</th>
                    <th>Branch</th>
                    <th>Language</th>
                    <th>Issues</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((rev) => (
                    <tr key={rev._id}>
                      <td><strong>{rev.prNumber}</strong></td>
                      <td>{rev.repositoryName}</td>
                      <td><code>{rev.branch}</code></td>
                      <td>{rev.language}</td>
                      <td>{rev.findings?.length || 0}</td>
                      <td>
                        <span className="ar-badge ar-badge--teal">{rev.status}</span>
                      </td>
                      <td>{new Date(rev.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          type="button"
                          className="ar-btn ar-btn--ghost"
                          onClick={() => navigate('/reviews')}
                        >
                          <Eye size={14} />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </AutoReviewShell>
  );
}
