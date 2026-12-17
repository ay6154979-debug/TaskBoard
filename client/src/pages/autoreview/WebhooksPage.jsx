import React, { useEffect, useState } from 'react';
import { Plus, Trash2, RefreshCw } from 'lucide-react';
import { AutoReviewShell } from '../../components/autoreview/AutoReviewShell';
import {
  createWebhook,
  fetchWebhooks,
  removeWebhook,
  retryWebhook,
  toggleWebhook,
} from '../../services/autoreviewService';

export function WebhooksPage({ user, onLogout }) {
  const [webhooks, setWebhooks] = useState([]);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    fetchWebhooks().then((res) => setWebhooks(res.webhooks || []));
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    const res = await createWebhook({
      name: name.trim(),
      url: url.trim(),
      events: ['pull_request', 'push'],
    });
    if (res.webhook) {
      setWebhooks((prev) => [res.webhook, ...prev]);
      setName('');
      setUrl('');
    }
  }

  async function handleToggle(hook) {
    const res = await toggleWebhook(hook._id, !hook.active);
    if (res.webhook) {
      setWebhooks((prev) => prev.map((w) => (w._id === hook._id ? res.webhook : w)));
    }
  }

  async function handleDelete(id) {
    await removeWebhook(id);
    setWebhooks((prev) => prev.filter((w) => w._id !== id));
  }

  async function handleRetry(id) {
    const res = await retryWebhook(id);
    if (res.webhook) {
      setWebhooks((prev) => prev.map((w) => (w._id === id ? res.webhook : w)));
    }
  }

  return (
    <AutoReviewShell
      user={user}
      title="Webhooks"
      subtitle="Manage GitHub pull request and push webhook endpoints and delivery logs"
      onLogout={onLogout}
    >
      <form className="ar-card" onSubmit={handleCreate} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <input
          className="ar-input"
          style={{ flex: '1 1 180px' }}
          placeholder="Webhook name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="ar-input"
          style={{ flex: '2 1 260px' }}
          placeholder="https://your-endpoint.com/webhooks/autoreview"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button type="submit" className="ar-btn ar-btn--primary">
          <Plus size={15} />
          <span>Create Webhook</span>
        </button>
      </form>

      {webhooks.map((hook) => (
        <div key={hook._id} className="ar-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong style={{ color: '#f8fafc' }}>{hook.name}</strong>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{hook.url}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="ar-btn ar-btn--ghost" onClick={() => handleToggle(hook)}>
                {hook.active ? 'Disable' : 'Enable'}
              </button>
              <button type="button" className="ar-btn ar-btn--ghost" onClick={() => handleRetry(hook._id)}>
                <RefreshCw size={14} /> Retry
              </button>
              <button type="button" className="ar-btn ar-btn--ghost" onClick={() => handleDelete(hook._id)}>
                <Trash2 size={14} color="#f87171" />
              </button>
            </div>
          </div>

          <div className="ar-table-wrap">
            <table className="ar-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Status</th>
                  <th>Summary</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {(hook.deliveries || []).map((d) => (
                  <tr key={d._id}>
                    <td><code>{d.event}</code></td>
                    <td>
                      <span className={`ar-badge ${d.success ? 'ar-badge--teal' : 'ar-badge--red'}`}>
                        {d.statusCode}
                      </span>
                    </td>
                    <td>{d.payloadSummary}</td>
                    <td>{new Date(d.deliveredAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </AutoReviewShell>
  );
}
