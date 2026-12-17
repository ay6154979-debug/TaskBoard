export const TASK_LABELS = [
  { id: 'frontend', name: 'Frontend', color: '#4F46E5', bg: 'rgba(79, 70, 229, 0.12)' },
  { id: 'backend', name: 'Backend', color: '#0EA5E9', bg: 'rgba(14, 165, 233, 0.12)' },
  { id: 'ui', name: 'UI/UX', color: '#EC4899', bg: 'rgba(236, 72, 153, 0.12)' },
  { id: 'api', name: 'API', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.12)' },
  { id: 'database', name: 'Database', color: '#10B981', bg: 'rgba(16, 185, 129, 0.12)' },
  { id: 'bug', name: 'Bug', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.12)' },
];

export function getLabelById(id) {
  return TASK_LABELS.find((l) => l.id === id) || null;
}
