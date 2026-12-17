import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { AutoReviewShell } from '../../components/autoreview/AutoReviewShell';
import { fetchSettings, saveSettings } from '../../services/autoreviewService';

export function SettingsPage({ user, onLogout }) {
  const [name, setName] = useState(user?.name || '');
  const [githubUsername, setGithubUsername] = useState('');
  const [githubTokenInput, setGithubTokenInput] = useState('');
  const [maskedGithubToken, setMaskedGithubToken] = useState('');
  const [hasGithubToken, setHasGithubToken] = useState(false);
  const [ollamaUrl, setOllamaUrl] = useState('http://127.0.0.1:11434');
  const [ollamaModel, setOllamaModel] = useState('qwen2.5-coder:7b');
  const [notifyOnCritical, setNotifyOnCritical] = useState(true);
  const [notifyOnPR, setNotifyOnPR] = useState(true);
  const [maskedApiKey, setMaskedApiKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    fetchSettings().then((res) => {
      if (res.user?.name) setName(res.user.name);
      if (res.settings) {
        setGithubUsername(res.settings.githubUsername || '');
        setMaskedGithubToken(res.settings.githubToken || '');
        setHasGithubToken(Boolean(res.settings.hasGithubToken));
        setOllamaUrl(res.settings.ollamaUrl || 'http://127.0.0.1:11434');
        setOllamaModel(res.settings.ollamaModel || 'qwen2.5-coder:7b');
        setNotifyOnCritical(Boolean(res.settings.notifyOnCritical));
        setNotifyOnPR(Boolean(res.settings.notifyOnPR));
        setMaskedApiKey(res.settings.apiKey || '');
      }
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSavedMsg('');
    const res = await saveSettings({
      name,
      githubUsername,
      ...(githubTokenInput.trim() ? { githubToken: githubTokenInput.trim() } : {}),
      ollamaUrl,
      ollamaModel,
      notifyOnCritical,
      notifyOnPR,
      ...(newPassword ? { newPassword } : {}),
    });
    if (res?.settings) {
      setMaskedGithubToken(res.settings.githubToken || '');
      setHasGithubToken(Boolean(res.settings.hasGithubToken));
      setMaskedApiKey(res.settings.apiKey || '');
    }
    setGithubTokenInput('');
    setNewPassword('');
    setSavedMsg('Settings saved successfully.');
  }

  return (
    <AutoReviewShell
      user={user}
      title="Settings"
      subtitle="Account, GitHub integration, Ollama AI model, and API configuration"
      onLogout={onLogout}
    >
      <form className="ar-card" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {savedMsg && <div className="ar-badge ar-badge--teal">{savedMsg}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6 }}>Full Name</label>
            <input className="ar-input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6 }}>New Password (optional)</label>
            <input className="ar-input" type="password" placeholder="Min 6 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6 }}>GitHub Username</label>
            <input className="ar-input" value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6 }}>
              GitHub Personal Access Token {hasGithubToken ? '(Configured)' : ''}
            </label>
            <input
              className="ar-input"
              type="password"
              placeholder={maskedGithubToken || 'Enter new ghp_... token'}
              value={githubTokenInput}
              onChange={(e) => setGithubTokenInput(e.target.value)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6 }}>Ollama Server URL</label>
            <input className="ar-input" value={ollamaUrl} onChange={(e) => setOllamaUrl(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6 }}>Ollama Model</label>
            <input className="ar-input" value={ollamaModel} onChange={(e) => setOllamaModel(e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
            <input type="checkbox" checked={notifyOnCritical} onChange={(e) => setNotifyOnCritical(e.target.checked)} />
            Notify on Critical Security Findings
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
            <input type="checkbox" checked={notifyOnPR} onChange={(e) => setNotifyOnPR(e.target.checked)} />
            Notify on Pull Request Reviews
          </label>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6 }}>AutoReview API Key</label>
          <input className="ar-input" readOnly value={maskedApiKey || 'Not generated'} />
        </div>

        <div>
          <button type="submit" className="ar-btn ar-btn--primary">
            <Save size={15} />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </AutoReviewShell>
  );
}
