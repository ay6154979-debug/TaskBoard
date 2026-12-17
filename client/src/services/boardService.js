import { getStoredSession, getStoredUsers } from './authService';

const BOARDS_STORAGE_KEY = 'taskboard_mock_boards_v2';
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_AUTH !== 'false';

const BOARD_COLORS = [
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#8B5CF6',
  '#F59E0B',
  '#EC4899',
];

function relativeDateISO(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function createSeedBoards() {
  const now = new Date().toISOString();
  return [
    {
      id: 1,
      name: 'Internship Sprint Board',
      description:
        'Core TaskBoard MVP milestones: MongoDB schema, REST APIs, auth middleware, and Kanban drag & drop.',
      owner_id: 1,
      accent_color: '#4F46E5',
      created_at: now,
      members: [
        { user_id: 1, name: 'Alex Rivera', email: 'alex@taskboard.dev', role: 'owner' },
        { user_id: 2, name: 'Maya Chen', email: 'maya@taskboard.dev', role: 'member' },
      ],
      columns: [
        { id: 101, board_id: 1, name: 'To Do', position: 0 },
        { id: 102, board_id: 1, name: 'In Progress', position: 1 },
        { id: 103, board_id: 1, name: 'Done', position: 2 },
      ],
      tasks: [
        {
          id: 1001,
          board_id: 1,
          column_id: 101,
          title: 'Design MongoDB schema & indexes',
          description:
            'Define users, boards, columns, tasks, and comments collections with compound indexes.',
          priority: 'High',
          due_date: relativeDateISO(2),
          assignee_id: 1,
          created_by: 1,
          position: 0,
          created_at: now,
          updated_at: now,
          comments: [
            {
              id: 5001,
              task_id: 1001,
              user_id: 2,
              author_name: 'Maya Chen',
              content: 'Make sure ON DELETE CASCADE is set on columns and tasks.',
              created_at: now,
            },
          ],
          activity: [
            { id: 9001, user_name: 'Alex Rivera', action: 'Created task in To Do', created_at: now },
          ],
        },
        {
          id: 1002,
          board_id: 1,
          column_id: 101,
          title: 'Create seed.sql with sample users & tasks',
          description: 'Seed 2 users, 1 board, 3 default columns, and 8 realistic tasks.',
          priority: 'Medium',
          due_date: relativeDateISO(4),
          assignee_id: 2,
          created_by: 1,
          position: 1,
          created_at: now,
          updated_at: now,
          comments: [],
          activity: [
            { id: 9002, user_name: 'Alex Rivera', action: 'Assigned to Maya Chen', created_at: now },
          ],
        },
        {
          id: 1003,
          board_id: 1,
          column_id: 101,
          title: 'Document task ordering strategy',
          description: 'Compare integer re-indexing inside transactions vs gap-based midpoint positions.',
          priority: 'Low',
          due_date: relativeDateISO(6),
          assignee_id: null,
          created_by: 1,
          position: 2,
          created_at: now,
          updated_at: now,
          comments: [],
          activity: [],
        },
        {
          id: 1004,
          board_id: 1,
          column_id: 102,
          title: 'Build JWT authentication middleware',
          description: 'Verify Bearer tokens and attach req.user for all protected board and task routes.',
          priority: 'High',
          due_date: relativeDateISO(-2), // Intentionally overdue for TSK-6 demo
          assignee_id: 1,
          created_by: 1,
          position: 0,
          created_at: now,
          updated_at: now,
          comments: [
            {
              id: 5002,
              task_id: 1004,
              user_id: 1,
              author_name: 'Alex Rivera',
              content: 'Testing 401/403 status codes for non-members next.',
              created_at: now,
            },
          ],
          activity: [
            { id: 9003, user_name: 'Alex Rivera', action: 'Moved from To Do to In Progress', created_at: now },
          ],
        },
        {
          id: 1005,
          board_id: 1,
          column_id: 102,
          title: 'Implement HTML5 drag & drop cards',
          description: 'Support dragging cards across columns and reordering within the same column.',
          priority: 'High',
          due_date: relativeDateISO(1),
          assignee_id: 2,
          created_by: 1,
          position: 1,
          created_at: now,
          updated_at: now,
          comments: [],
          activity: [],
        },
        {
          id: 1006,
          board_id: 1,
          column_id: 102,
          title: 'Add task search & priority filters',
          description: 'Filter tasks by keyword, priority level, and assignee ("My tasks").',
          priority: 'Medium',
          due_date: relativeDateISO(3),
          assignee_id: 2,
          created_by: 2,
          position: 2,
          created_at: now,
          updated_at: now,
          comments: [],
          activity: [],
        },
        {
          id: 1007,
          board_id: 1,
          column_id: 103,
          title: 'Design Login & Register UI',
          description: 'Split-screen auth pages with validation, password visibility toggle, and demo login.',
          priority: 'Medium',
          due_date: relativeDateISO(-1), // In last column (Done), so NOT highlighted overdue per TSK-6
          assignee_id: 1,
          created_by: 1,
          position: 0,
          created_at: now,
          updated_at: now,
          comments: [],
          activity: [
            { id: 9004, user_name: 'Alex Rivera', action: 'Moved from In Progress to Done', created_at: now },
          ],
        },
        {
          id: 1008,
          board_id: 1,
          column_id: 103,
          title: 'Set up React + Vite workspace',
          description: 'Configure design tokens, reusable UI primitives, and API proxy.',
          priority: 'Low',
          due_date: '',
          assignee_id: 2,
          created_by: 1,
          position: 1,
          created_at: now,
          updated_at: now,
          comments: [],
          activity: [],
        },
      ],
    },
    {
      id: 2,
      name: 'Frontend UI Polish',
      description:
        'Accessibility checks, responsive breakpoints, keyboard navigation, and empty states.',
      owner_id: 2,
      accent_color: '#0EA5E9',
      created_at: now,
      members: [
        { user_id: 2, name: 'Maya Chen', email: 'maya@taskboard.dev', role: 'owner' },
        { user_id: 1, name: 'Alex Rivera', email: 'alex@taskboard.dev', role: 'member' },
      ],
      columns: [
        { id: 201, board_id: 2, name: 'To Do', position: 0 },
        { id: 202, board_id: 2, name: 'In Progress', position: 1 },
        { id: 203, board_id: 2, name: 'Done', position: 2 },
      ],
      tasks: [
        {
          id: 2001,
          board_id: 2,
          column_id: 201,
          title: 'Audit contrast on priority pills',
          description: 'Ensure WCAG AA contrast for High, Medium, and Low labels.',
          priority: 'Medium',
          due_date: relativeDateISO(2),
          assignee_id: 2,
          created_by: 2,
          position: 0,
          created_at: now,
          updated_at: now,
          comments: [],
          activity: [],
        },
        {
          id: 2002,
          board_id: 2,
          column_id: 202,
          title: 'Add mobile fallback Move-to dropdown',
          description: 'Let keyboard and mobile users move cards between columns without drag & drop.',
          priority: 'Low',
          due_date: relativeDateISO(5),
          assignee_id: 1,
          created_by: 2,
          position: 0,
          created_at: now,
          updated_at: now,
          comments: [],
          activity: [],
        },
        {
          id: 2003,
          board_id: 2,
          column_id: 203,
          title: 'Establish CSS design tokens',
          description: 'Define shared palette, spacing, radii, and elevation variables.',
          priority: 'High',
          due_date: relativeDateISO(-3),
          assignee_id: 2,
          created_by: 2,
          position: 0,
          created_at: now,
          updated_at: now,
          comments: [],
          activity: [],
        },
      ],
    },
  ];
}

function readMockBoards() {
  try {
    const raw = localStorage.getItem(BOARDS_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedBoards();
      localStorage.setItem(BOARDS_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createSeedBoards();
  } catch {
    return createSeedBoards();
  }
}

function writeMockBoards(boards) {
  localStorage.setItem(BOARDS_STORAGE_KEY, JSON.stringify(boards));
}

function getAuthHeaders() {
  const session = getStoredSession();
  return {
    'Content-Type': 'application/json',
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
  };
}

function requireSessionUser() {
  const session = getStoredSession();
  if (!session?.user) throw new Error('Authentication required.');
  return session.user;
}

function assertBoardMember(board, userId) {
  const isMember =
    board.owner_id === userId || board.members?.some((m) => m.user_id === userId);
  if (!isMember) {
    throw new Error('You do not have access to this board.');
  }
}

function summarizeBoard(board, currentUserId) {
  return {
    id: board.id,
    name: board.name,
    description: board.description || '',
    owner_id: board.owner_id,
    accent_color: board.accent_color || BOARD_COLORS[board.id % BOARD_COLORS.length],
    created_at: board.created_at,
    role: board.owner_id === currentUserId ? 'owner' : 'member',
    members: board.members || [],
    columns: [...(board.columns || [])].sort((a, b) => a.position - b.position),
    taskCount: Array.isArray(board.tasks) ? board.tasks.length : board.taskCount ?? 0,
    columnCount: Array.isArray(board.columns) ? board.columns.length : board.columnCount ?? 3,
  };
}

function normalizeBoardDetail(board, currentUserId) {
  const sortedColumns = [...(board.columns || [])].sort((a, b) => a.position - b.position);
  const sortedTasks = [...(board.tasks || [])].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  return {
    ...board,
    role: board.owner_id === currentUserId ? 'owner' : 'member',
    columns: sortedColumns,
    tasks: sortedTasks,
  };
}

// ---------- Boards ----------

export async function fetchBoards() {
  if (!USE_MOCK_API) {
    const res = await fetch('/api/boards', { headers: getAuthHeaders() });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to load boards.');
    return data.boards || data;
  }

  await new Promise((r) => setTimeout(r, 180));
  const user = requireSessionUser();

  const boards = readMockBoards();
  return boards
    .filter(
      (b) =>
        b.owner_id === user.id || b.members?.some((m) => m.user_id === user.id)
    )
    .map((b) => summarizeBoard(b, user.id));
}

export async function createBoard({ name, description = '' }) {
  const trimmedName = name.trim();
  const trimmedDesc = description.trim();

  if (!USE_MOCK_API) {
    const res = await fetch('/api/boards', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name: trimmedName, description: trimmedDesc }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to create board.');
    return data.board || data;
  }

  await new Promise((r) => setTimeout(r, 200));
  const user = requireSessionUser();

  const boards = readMockBoards();
  const nextId = boards.reduce((max, b) => Math.max(max, b.id), 0) + 1;
  const colBase = nextId * 100;

  const newBoard = {
    id: nextId,
    name: trimmedName,
    description: trimmedDesc,
    owner_id: user.id,
    accent_color: BOARD_COLORS[(nextId - 1) % BOARD_COLORS.length],
    created_at: new Date().toISOString(),
    members: [
      {
        user_id: user.id,
        name: user.name,
        email: user.email,
        role: 'owner',
      },
    ],
    columns: [
      { id: colBase + 1, board_id: nextId, name: 'To Do', position: 0 },
      { id: colBase + 2, board_id: nextId, name: 'In Progress', position: 1 },
      { id: colBase + 3, board_id: nextId, name: 'Done', position: 2 },
    ],
    tasks: [],
  };

  writeMockBoards([newBoard, ...boards]);
  return summarizeBoard(newBoard, user.id);
}

export async function updateBoard(boardId, { name, description = '' }) {
  const trimmedName = name.trim();
  const trimmedDesc = description.trim();

  if (!USE_MOCK_API) {
    const res = await fetch(`/api/boards/${boardId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name: trimmedName, description: trimmedDesc }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to update board.');
    return data.board || data;
  }

  await new Promise((r) => setTimeout(r, 180));
  const user = requireSessionUser();

  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  if (boards[idx].owner_id !== user.id) {
    throw new Error('Only the board owner can rename or edit this board.');
  }

  const updated = {
    ...boards[idx],
    name: trimmedName,
    description: trimmedDesc,
  };
  boards[idx] = updated;
  writeMockBoards(boards);
  return summarizeBoard(updated, user.id);
}

export async function deleteBoard(boardId) {
  if (!USE_MOCK_API) {
    const res = await fetch(`/api/boards/${boardId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to delete board.');
    return true;
  }

  await new Promise((r) => setTimeout(r, 180));
  const user = requireSessionUser();

  const boards = readMockBoards();
  const target = boards.find((b) => b.id === Number(boardId));
  if (!target) throw new Error('Board not found.');
  if (target.owner_id !== user.id) {
    throw new Error('Only the board owner can delete this board.');
  }

  writeMockBoards(boards.filter((b) => b.id !== Number(boardId)));
  return true;
}

export async function fetchBoardById(boardId) {
  if (!USE_MOCK_API) {
    const res = await fetch(`/api/boards/${boardId}`, { headers: getAuthHeaders() });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to load board.');
    return data.board || data;
  }

  await new Promise((r) => setTimeout(r, 140));
  const user = requireSessionUser();

  const boards = readMockBoards();
  const board = boards.find((b) => b.id === Number(boardId));
  if (!board) throw new Error('Board not found.');
  assertBoardMember(board, user.id);

  return normalizeBoardDetail(board, user.id);
}

// ---------- Members ----------

export async function addBoardMember(boardId, email) {
  const normalizedEmail = email.trim().toLowerCase();

  if (!USE_MOCK_API) {
    const res = await fetch(`/api/boards/${boardId}/members`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ email: normalizedEmail }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to add member.');
    return data.board || data;
  }

  await new Promise((r) => setTimeout(r, 200));
  const user = requireSessionUser();

  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');

  const board = boards[idx];
  if (board.owner_id !== user.id) {
    throw new Error('Only the board owner can invite members.');
  }

  const users = getStoredUsers();
  const userToAdd = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!userToAdd) {
    throw new Error('No registered user found with that email address.');
  }

  if (board.members.some((m) => m.user_id === userToAdd.id)) {
    throw new Error(`${userToAdd.name} is already a member of this board.`);
  }

  const updatedBoard = {
    ...board,
    members: [
      ...board.members,
      {
        user_id: userToAdd.id,
        name: userToAdd.name,
        email: userToAdd.email,
        role: 'member',
      },
    ],
  };

  boards[idx] = updatedBoard;
  writeMockBoards(boards);
  return summarizeBoard(updatedBoard, user.id);
}

export async function removeBoardMember(boardId, userId) {
  if (!USE_MOCK_API) {
    const res = await fetch(`/api/boards/${boardId}/members/${userId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to remove member.');
    return data.board || data;
  }

  await new Promise((r) => setTimeout(r, 180));
  const user = requireSessionUser();

  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');

  const board = boards[idx];
  if (board.owner_id !== user.id) {
    throw new Error('Only the board owner can remove members.');
  }
  if (Number(userId) === board.owner_id) {
    throw new Error('The board owner cannot be removed.');
  }

  const updatedBoard = {
    ...board,
    members: board.members.filter((m) => m.user_id !== Number(userId)),
    tasks: board.tasks.map((t) =>
      t.assignee_id === Number(userId) ? { ...t, assignee_id: null } : t
    ),
  };

  boards[idx] = updatedBoard;
  writeMockBoards(boards);
  return summarizeBoard(updatedBoard, user.id);
}

// ---------- Columns ----------

export async function createColumn(boardId, name) {
  const trimmedName = name.trim();

  if (!USE_MOCK_API) {
    const res = await fetch(`/api/boards/${boardId}/columns`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name: trimmedName }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to add column.');
    return data.board || fetchBoardById(boardId);
  }

  const user = requireSessionUser();
  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  const board = boards[idx];
  assertBoardMember(board, user.id);

  const nextId =
    boards.flatMap((b) => b.columns || []).reduce((max, c) => Math.max(max, c.id), 0) + 1;
  const nextPosition = board.columns.length;

  const newCol = {
    id: nextId,
    board_id: board.id,
    name: trimmedName,
    position: nextPosition,
  };

  boards[idx] = {
    ...board,
    columns: [...board.columns, newCol],
  };
  writeMockBoards(boards);
  return normalizeBoardDetail(boards[idx], user.id);
}

export async function updateColumn(boardId, columnId, { name, position }) {
  if (!USE_MOCK_API) {
    const res = await fetch(`/api/columns/${columnId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, position }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to update column.');
    return data.board || fetchBoardById(boardId);
  }

  const user = requireSessionUser();
  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  const board = boards[idx];
  assertBoardMember(board, user.id);

  let cols = [...board.columns].sort((a, b) => a.position - b.position);
  const colIdx = cols.findIndex((c) => c.id === Number(columnId));
  if (colIdx === -1) throw new Error('Column not found.');

  if (typeof name === 'string' && name.trim()) {
    cols[colIdx] = { ...cols[colIdx], name: name.trim() };
  }

  if (typeof position === 'number' && position >= 0 && position < cols.length) {
    const [moved] = cols.splice(colIdx, 1);
    cols.splice(position, 0, moved);
    cols = cols.map((c, index) => ({ ...c, position: index }));
  }

  boards[idx] = { ...board, columns: cols };
  writeMockBoards(boards);
  return normalizeBoardDetail(boards[idx], user.id);
}

export async function deleteColumn(boardId, columnId) {
  if (!USE_MOCK_API) {
    const res = await fetch(`/api/columns/${columnId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to delete column.');
    return data.board || fetchBoardById(boardId);
  }

  const user = requireSessionUser();
  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  const board = boards[idx];

  if (board.owner_id !== user.id) {
    throw new Error('Only the board owner can delete columns.');
  }

  const remainingCols = board.columns
    .filter((c) => c.id !== Number(columnId))
    .sort((a, b) => a.position - b.position)
    .map((c, index) => ({ ...c, position: index }));

  boards[idx] = {
    ...board,
    columns: remainingCols,
    tasks: board.tasks.filter((t) => t.column_id !== Number(columnId)),
  };
  writeMockBoards(boards);
  return normalizeBoardDetail(boards[idx], user.id);
}

// ---------- Tasks ----------

export async function createTask(boardId, columnId, { title }) {
  const trimmedTitle = title.trim();

  if (!USE_MOCK_API) {
    const res = await fetch(`/api/columns/${columnId}/tasks`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title: trimmedTitle }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to create task.');
    return data.board || fetchBoardById(boardId);
  }

  const user = requireSessionUser();
  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  const board = boards[idx];
  assertBoardMember(board, user.id);

  const col = board.columns.find((c) => c.id === Number(columnId));
  if (!col) throw new Error('Column not found.');

  const nextId =
    boards.flatMap((b) => b.tasks || []).reduce((max, t) => Math.max(max, t.id), 1000) + 1;
  const colTaskCount = board.tasks.filter((t) => t.column_id === col.id).length;
  const now = new Date().toISOString();

  const newTask = {
    id: nextId,
    board_id: board.id,
    column_id: col.id,
    title: trimmedTitle,
    description: '',
    priority: 'Medium',
    due_date: '',
    assignee_id: null,
    created_by: user.id,
    position: colTaskCount,
    created_at: now,
    updated_at: now,
    comments: [],
    activity: [
      {
        id: Date.now(),
        user_name: user.name,
        action: `Created task in ${col.name}`,
        created_at: now,
      },
    ],
  };

  boards[idx] = {
    ...board,
    tasks: [...board.tasks, newTask],
  };
  writeMockBoards(boards);
  return normalizeBoardDetail(boards[idx], user.id);
}

export async function updateTask(boardId, taskId, updates) {
  if (!USE_MOCK_API) {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to update task.');
    return data.board || fetchBoardById(boardId);
  }

  const user = requireSessionUser();
  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  const board = boards[idx];
  assertBoardMember(board, user.id);

  const taskIdx = board.tasks.findIndex((t) => t.id === Number(taskId));
  if (taskIdx === -1) throw new Error('Task not found.');

  const existing = board.tasks[taskIdx];
  const now = new Date().toISOString();
  const activityEntries = [...(existing.activity || [])];

  if (
    Object.prototype.hasOwnProperty.call(updates, 'assignee_id') &&
    updates.assignee_id !== existing.assignee_id
  ) {
    const assignee = board.members.find((m) => m.user_id === updates.assignee_id);
    activityEntries.unshift({
      id: Date.now() + 1,
      user_name: user.name,
      action: assignee ? `Assigned to ${assignee.name}` : 'Unassigned task',
      created_at: now,
    });
  }

  if (
    Object.prototype.hasOwnProperty.call(updates, 'priority') &&
    updates.priority !== existing.priority
  ) {
    activityEntries.unshift({
      id: Date.now() + 2,
      user_name: user.name,
      action: `Changed priority to ${updates.priority}`,
      created_at: now,
    });
  }

  const updatedTask = {
    ...existing,
    ...updates,
    title: typeof updates.title === 'string' ? updates.title.trim() : existing.title,
    updated_at: now,
    activity: activityEntries,
  };

  const nextTasks = [...board.tasks];
  nextTasks[taskIdx] = updatedTask;

  boards[idx] = { ...board, tasks: nextTasks };
  writeMockBoards(boards);
  return normalizeBoardDetail(boards[idx], user.id);
}

/**
 * Ordering logic (Section 7.1a):
 * Integer positions 0..n re-numbered atomically across source & target columns.
 */
export async function moveTask(boardId, taskId, targetColumnId, targetPosition) {
  if (!USE_MOCK_API) {
    const res = await fetch(`/api/tasks/${taskId}/move`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ columnId: targetColumnId, position: targetPosition }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to move task.');
    return data.board || data;
  }

  const user = requireSessionUser();
  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  const board = boards[idx];
  assertBoardMember(board, user.id);

  const movingTask = board.tasks.find((t) => t.id === Number(taskId));
  if (!movingTask) throw new Error('Task not found.');

  const sourceColId = movingTask.column_id;
  const destColId = Number(targetColumnId);
  const destCol = board.columns.find((c) => c.id === destColId);
  const sourceCol = board.columns.find((c) => c.id === sourceColId);
  if (!destCol) throw new Error('Target column not found.');

  const now = new Date().toISOString();
  const nextActivity = [...(movingTask.activity || [])];
  if (sourceColId !== destColId) {
    nextActivity.unshift({
      id: Date.now(),
      user_name: user.name,
      action: `Moved from ${sourceCol?.name || 'column'} to ${destCol.name}`,
      created_at: now,
    });
  }

  const updatedMoving = {
    ...movingTask,
    column_id: destColId,
    updated_at: now,
    activity: nextActivity,
  };

  const otherTasks = board.tasks.filter((t) => t.id !== Number(taskId));

  // Re-index source column if moved across columns
  const reindexedSource =
    sourceColId === destColId
      ? []
      : otherTasks
          .filter((t) => t.column_id === sourceColId)
          .sort((a, b) => a.position - b.position)
          .map((t, pos) => ({ ...t, position: pos }));

  // Build target column list and insert movingTask at clamped index
  const destList = otherTasks
    .filter((t) => t.column_id === destColId)
    .sort((a, b) => a.position - b.position);

  const clampedIndex = Math.max(
    0,
    Math.min(
      typeof targetPosition === 'number' ? targetPosition : destList.length,
      destList.length
    )
  );
  destList.splice(clampedIndex, 0, updatedMoving);
  const reindexedDest = destList.map((t, pos) => ({ ...t, position: pos }));

  const untouched = otherTasks.filter(
    (t) => t.column_id !== sourceColId && t.column_id !== destColId
  );

  boards[idx] = {
    ...board,
    tasks: [...untouched, ...reindexedSource, ...reindexedDest],
  };
  writeMockBoards(boards);
  return normalizeBoardDetail(boards[idx], user.id);
}

export async function deleteTask(boardId, taskId) {
  if (!USE_MOCK_API) {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to delete task.');
    return data.board || fetchBoardById(boardId);
  }

  const user = requireSessionUser();
  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  const board = boards[idx];
  assertBoardMember(board, user.id);

  const target = board.tasks.find((t) => t.id === Number(taskId));
  if (!target) throw new Error('Task not found.');

  const remaining = board.tasks.filter((t) => t.id !== Number(taskId));
  const reindexedCol = remaining
    .filter((t) => t.column_id === target.column_id)
    .sort((a, b) => a.position - b.position)
    .map((t, pos) => ({ ...t, position: pos }));

  const others = remaining.filter((t) => t.column_id !== target.column_id);

  boards[idx] = { ...board, tasks: [...others, ...reindexedCol] };
  writeMockBoards(boards);
  return normalizeBoardDetail(boards[idx], user.id);
}

// ---------- Comments ----------

export async function addTaskComment(boardId, taskId, content) {
  const trimmed = content.trim();

  if (!USE_MOCK_API) {
    const res = await fetch(`/api/tasks/${taskId}/comments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content: trimmed }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to add comment.');
    return data.board || fetchBoardById(boardId);
  }

  const user = requireSessionUser();
  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  const board = boards[idx];
  assertBoardMember(board, user.id);

  const taskIdx = board.tasks.findIndex((t) => t.id === Number(taskId));
  if (taskIdx === -1) throw new Error('Task not found.');

  const now = new Date().toISOString();
  const newComment = {
    id: Date.now(),
    task_id: Number(taskId),
    user_id: user.id,
    author_name: user.name,
    content: trimmed,
    created_at: now,
  };

  const task = board.tasks[taskIdx];
  const nextTasks = [...board.tasks];
  nextTasks[taskIdx] = {
    ...task,
    comments: [...(task.comments || []), newComment],
  };

  boards[idx] = { ...board, tasks: nextTasks };
  writeMockBoards(boards);
  return normalizeBoardDetail(boards[idx], user.id);
}

export async function deleteTaskComment(boardId, taskId, commentId) {
  if (!USE_MOCK_API) {
    const res = await fetch(`/api/comments/${commentId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to delete comment.');
    return data.board || fetchBoardById(boardId);
  }

  const user = requireSessionUser();
  const boards = readMockBoards();
  const idx = boards.findIndex((b) => b.id === Number(boardId));
  if (idx === -1) throw new Error('Board not found.');
  const board = boards[idx];
  assertBoardMember(board, user.id);

  const taskIdx = board.tasks.findIndex((t) => t.id === Number(taskId));
  if (taskIdx === -1) throw new Error('Task not found.');

  const task = board.tasks[taskIdx];
  const comment = (task.comments || []).find((c) => c.id === Number(commentId));
  if (!comment) throw new Error('Comment not found.');
  if (comment.user_id !== user.id) {
    throw new Error('You can only delete your own comments.');
  }

  const nextTasks = [...board.tasks];
  nextTasks[taskIdx] = {
    ...task,
    comments: task.comments.filter((c) => c.id !== Number(commentId)),
  };

  boards[idx] = { ...board, tasks: nextTasks };
  writeMockBoards(boards);
  return normalizeBoardDetail(boards[idx], user.id);
}
