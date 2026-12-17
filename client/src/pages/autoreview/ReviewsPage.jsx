import React, { useEffect, useMemo, useState } from 'react';
import { Check, X, Search } from 'lucide-react';
import { AutoReviewShell } from '../../components/autoreview/AutoReviewShell';
import { fetchReviews, updateFindingStatus } from '../../services/autoreviewService';

export function ReviewsPage({ user, onLogout }) {
  const [reviews, setReviews] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState('');
  const [language, setLanguage] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchReviews().then((res) => {
      const list = res.reviews || [];
      setReviews(list);
      if (list[0]) setSelectedId(list[0]._id);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.filter((r) => {
      if (language && r.language !== language) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (severity && !(r.findings || []).some((f) => f.severity === severity)) return false;
      if (
        q &&
        !r.prNumber.toLowerCase().includes(q) &&
        !r.repositoryName.toLowerCase().includes(q) &&
        !(r.findings || []).some((f) => f.title.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [reviews, query, severity, language, statusFilter]);

  const activeReview = filtered.find((r) => r._id === selectedId) || filtered[0] || null;

  async function handleDecision(reviewId, findingId, status) {
    const res = await updateFindingStatus(reviewId, findingId, status);
    if (res.review) {
      setReviews((prev) => prev.map((r) => (r._id === res.review._id ? res.review : r)));
    }
  }

  return (
    <AutoReviewShell
      user={user}
      title="Code Reviews"
      subtitle="Inspect AI-detected bugs, security vulnerabilities, and suggested fixes"
      onLogout={onLogout}
    >
      <div className="ar-card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <Search size={15} style={{ position: 'absolute', left: 11, top: 12, color: '#64748b' }} />
          <input
            className="ar-input"
            style={{ paddingLeft: 34 }}
            placeholder="Search PR, repo, or finding..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select className="ar-select" style={{ flex: '0 1 160px' }} value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="">All Languages</option>
          <option value="TypeScript">TypeScript</option>
          <option value="JavaScript">JavaScript</option>
          <option value="Python">Python</option>
        </select>
        <select className="ar-select" style={{ flex: '0 1 160px' }} value={severity} onChange={(e) => setSeverity(e.target.value)}>
          <option value="">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select className="ar-select" style={{ flex: '0 1 160px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="Processing">Processing</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <div className="ar-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="ar-card-title">Pull Requests ({filtered.length})</h2>
          {filtered.map((rev) => (
            <button
              key={rev._id}
              type="button"
              onClick={() => setSelectedId(rev._id)}
              style={{
                textAlign: 'left',
                padding: 12,
                borderRadius: 10,
                border:
                  activeReview?._id === rev._id
                    ? '1px solid #14b8a6'
                    : '1px solid rgba(148, 163, 184, 0.14)',
                background: activeReview?._id === rev._id ? 'rgba(20, 184, 166, 0.1)' : '#0b0f17',
                color: '#e2e8f0',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <strong>{rev.prNumber} · {rev.repositoryName}</strong>
                <span className="ar-badge ar-badge--teal">{rev.findings?.length || 0} issues</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                {rev.branch} · {rev.language} · {rev.aiAccuracy}% confidence
              </div>
            </button>
          ))}
        </div>

        <div className="ar-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="ar-card-title">
            {activeReview ? `${activeReview.prNumber} Findings` : 'Select a review'}
          </h2>
          {activeReview?.findings?.map((f) => (
            <div
              key={f._id}
              style={{
                padding: 14,
                borderRadius: 12,
                background: '#0b0f17',
                border: '1px solid rgba(148, 163, 184, 0.14)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ color: '#f8fafc' }}>{f.title}</strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span
                    className={`ar-badge ${
                      f.severity === 'Critical' || f.severity === 'High'
                        ? 'ar-badge--red'
                        : 'ar-badge--amber'
                    }`}
                  >
                    {f.severity}
                  </span>
                  <span className="ar-badge ar-badge--teal">{f.confidence}% conf</span>
                </div>
              </div>

              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                {f.agent} · {f.file}:{f.line}
              </div>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#cbd5e1' }}>{f.explanation}</p>

              {f.originalCode && (
                <pre style={{ margin: 0, padding: 10, borderRadius: 8, background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', overflowX: 'auto', fontSize: '0.78rem' }}>
                  - {f.originalCode}
                </pre>
              )}
              {f.correctedCode && (
                <pre style={{ margin: 0, padding: 10, borderRadius: 8, background: 'rgba(16, 185, 129, 0.1)', color: '#6ee7b7', overflowX: 'auto', fontSize: '0.78rem' }}>
                  + {f.correctedCode}
                </pre>
              )}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                  Fix status: <strong style={{ color: '#f8fafc' }}>{f.status}</strong>
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="ar-btn ar-btn--primary"
                    onClick={() => handleDecision(activeReview._id, f._id, 'accepted')}
                  >
                    <Check size={14} /> Accept Fix
                  </button>
                  <button
                    type="button"
                    className="ar-btn ar-btn--ghost"
                    onClick={() => handleDecision(activeReview._id, f._id, 'rejected')}
                  >
                    <X size={14} /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AutoReviewShell>
  );
}
