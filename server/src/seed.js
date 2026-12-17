import './config/env.js';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Board } from './models/Board.js';
import { Column } from './models/Column.js';
import { Task } from './models/Task.js';
import { Comment } from './models/Comment.js';

function relativeDateISO(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

async function seed() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskboard';
  const allowSeed = process.env.ALLOW_SEED === 'true';

  if (process.env.NODE_ENV === 'production' && !allowSeed) {
    throw new Error('Refusing to run seed in production without ALLOW_SEED=true.');
  }

  let isLocalHost = false;
  try {
    const parsed = new URL(mongoUri);
    isLocalHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    isLocalHost = false;
  }

  if (!isLocalHost && !allowSeed) {
    throw new Error('Refusing to seed a non-local database without ALLOW_SEED=true.');
  }

  const conn = await connectDB(mongoUri);
  console.log(`WARNING: Wiping database "${conn.name}" on host "${conn.host}"...`);

  await Promise.all([
    Comment.deleteMany({}),
    Task.deleteMany({}),
    Column.deleteMany({}),
    Board.deleteMany({}),
    User.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Password123!', 10);

  const [alex, maya] = await User.create([
    { name: 'Alex Rivera', email: 'alex@taskboard.dev', passwordHash },
    { name: 'Maya Chen', email: 'maya@taskboard.dev', passwordHash },
  ]);

  const sprintBoard = await Board.create({
    name: 'Internship Sprint Board',
    description:
      'Core TaskBoard MVP milestones: MongoDB schema, REST APIs, JWT auth middleware, and Kanban drag & drop.',
    ownerId: alex._id,
    accentColor: '#4F46E5',
    members: [
      { userId: alex._id, role: 'owner' },
      { userId: maya._id, role: 'member' },
    ],
  });

  const [todoCol, inProgressCol, doneCol] = await Column.insertMany([
    { boardId: sprintBoard._id, name: 'To Do', position: 0 },
    { boardId: sprintBoard._id, name: 'In Progress', position: 1 },
    { boardId: sprintBoard._id, name: 'Done', position: 2 },
  ]);

  const createdTasks = await Task.insertMany([
    {
      boardId: sprintBoard._id,
      columnId: todoCol._id,
      title: 'Design Mongoose schemas & indexes',
      description: 'Define User, Board, Column, Task, and Comment models with compound indexes.',
      priority: 'High',
      dueDate: relativeDateISO(2),
      assigneeId: alex._id,
      createdBy: alex._id,
      position: 0,
      activity: [{ userName: alex.name, action: 'Created task in To Do' }],
    },
    {
      boardId: sprintBoard._id,
      columnId: todoCol._id,
      title: 'Verify seed script with sample users & tasks',
      description: 'Seed 2 users, 1 board, 3 default columns, and 8 sample tasks.',
      priority: 'Medium',
      dueDate: relativeDateISO(4),
      assigneeId: maya._id,
      createdBy: alex._id,
      position: 1,
      activity: [{ userName: alex.name, action: 'Assigned to Maya Chen' }],
    },
    {
      boardId: sprintBoard._id,
      columnId: todoCol._id,
      title: 'Document task ordering strategy',
      description: 'Document integer 0..n re-indexing across source and target columns.',
      priority: 'Low',
      dueDate: relativeDateISO(6),
      assigneeId: null,
      createdBy: alex._id,
      position: 2,
    },
    {
      boardId: sprintBoard._id,
      columnId: inProgressCol._id,
      title: 'Build JWT authentication middleware',
      description: 'Verify Bearer tokens and enforce board owner vs member access checks.',
      priority: 'High',
      dueDate: relativeDateISO(-2),
      assigneeId: alex._id,
      createdBy: alex._id,
      position: 0,
      activity: [{ userName: alex.name, action: 'Moved from To Do to In Progress' }],
    },
    {
      boardId: sprintBoard._id,
      columnId: inProgressCol._id,
      title: 'Implement HTML5 drag & drop cards',
      description: 'Support dragging cards across columns and reordering within a column.',
      priority: 'High',
      dueDate: relativeDateISO(1),
      assigneeId: maya._id,
      createdBy: alex._id,
      position: 1,
    },
    {
      boardId: sprintBoard._id,
      columnId: inProgressCol._id,
      title: 'Add task search & priority filters',
      description: 'Filter tasks by keyword, priority level, and assignee ("My tasks").',
      priority: 'Medium',
      dueDate: relativeDateISO(3),
      assigneeId: maya._id,
      createdBy: maya._id,
      position: 2,
    },
    {
      boardId: sprintBoard._id,
      columnId: doneCol._id,
      title: 'Design Login & Register UI',
      description: 'Split-screen auth pages with validation and demo credential quick-fill.',
      priority: 'Medium',
      dueDate: relativeDateISO(-1),
      assigneeId: alex._id,
      createdBy: alex._id,
      position: 0,
      activity: [{ userName: alex.name, action: 'Moved from In Progress to Done' }],
    },
    {
      boardId: sprintBoard._id,
      columnId: doneCol._id,
      title: 'Set up React + Vite workspace',
      description: 'Configure design tokens, reusable UI primitives, and API proxy.',
      priority: 'Low',
      dueDate: '',
      assigneeId: maya._id,
      createdBy: alex._id,
      position: 1,
    },
  ]);

  await Comment.insertMany([
    {
      boardId: sprintBoard._id,
      taskId: createdTasks[0]._id,
      userId: maya._id,
      authorName: maya.name,
      content: 'Make sure cascading cleanup deletes columns, tasks, and comments when a board is deleted.',
    },
    {
      boardId: sprintBoard._id,
      taskId: createdTasks[3]._id,
      userId: alex._id,
      authorName: alex.name,
      content: 'Testing 401/403 status codes for non-members next.',
    },
  ]);

  console.log('Seeded TaskBoard MongoDB database:');
  console.log('  Users: alex@taskboard.dev / Password123!, maya@taskboard.dev / Password123!');
  console.log('  Board: Internship Sprint Board (3 columns, 8 tasks, 2 comments)');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
