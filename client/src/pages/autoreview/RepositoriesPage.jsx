import React, { useEffect, useState } from 'react';
import { FolderGit2, GitBranch, Star, GitPullRequest, Plus } from 'lucide-react';
import { AutoReviewShell } from '../../components/autoreview/AutoReviewShell';
import { fetchRepositories, importRepository } from '../../services/autoreviewService';

export function RepositoriesPage({ user, onLogout }) {
  const [repos, setRepos] = useState([]);
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    fetchRepositories().then((res) => setRepos(res.repositories || []));
  }, []);

  async function handleImport(e) {
    e.preventDefault();
    if (!fullName.trim()) return;
    setError('');
    setImporting(true);
    try {
      const res = await importRepository(fullName.trim());
      if (res.repository) {
        setRepos((prev) => [res.repository, ...prev]);
        setFullName('');
      }
    } catch (err) {
      setError(err.message || 'Failed to import repository.');
    } finally {
      setImporting(false);
    }
  }

  return (
    <AutoReviewShell
      user={user}
      title="Repositories"
      subtitle="Connect GitHub repositories, inspect branches, and track pull requests"
      onLogout={onLogout}
    >
      <form className="ar-card" onSubmit={handleImport} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <input
          className="ar-input"
          style={{ flex: '1 1 260px' }}
          placeholder="Import GitHub repository (e.g., vercel/next.js)"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <button type="submit" className="ar-btn ar-btn--primary" disabled={importing}>
          <Plus size={16} />
          <span>{importing ? 'Importing...' : 'Import from GitHub'}</span>
        </button>
        {error && <span style={{ color: '#f87171', fontSize: '0.84rem', width: '100%' }}>{error}</span>}
      </form>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {repos.map((repo) => (
          <article key={repo._id} className="ar-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FolderGit2 size={18} color="#14b8a6" />
                <strong style={{ color: '#f8fafc' }}>{repo.fullName}</strong>
              </div>
              <span className="ar-badge ar-badge--teal">{repo.language}</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#94a3b8' }}>
              {repo.description || 'Connected GitHub repository.'}
            </p>
            <div style={{ display: 'flex', gap: 14, fontSize: '0.78rem', color: '#cbd5e1', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <GitBranch size={13} /> {repo.defaultBranch} ({repo.branches?.length || 1} branches)
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <GitPullRequest size={13} /> {repo.openPRs} open PRs
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Star size={13} /> {repo.stars}
              </span>
            </div>
          </article>
        ))}
      </div>
    </AutoReviewShell>
  );
}
