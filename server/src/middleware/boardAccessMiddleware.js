import mongoose from 'mongoose';
import { Board } from '../models/Board.js';

export function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export function isBoardMember(board, userId) {
  const uid = String(userId);
  if (String(board.ownerId) === uid) return true;
  return (board.members || []).some((m) => String(m.userId) === uid);
}

export function isBoardOwner(board, userId) {
  return String(board.ownerId) === String(userId);
}

export async function loadBoardAndCheckMember(boardId, userId) {
  if (!isValidId(boardId)) {
    const err = new Error('Board not found.');
    err.status = 404;
    throw err;
  }

  const board = await Board.findById(boardId);
  if (!board) {
    const err = new Error('Board not found.');
    err.status = 404;
    throw err;
  }

  if (!isBoardMember(board, userId)) {
    const err = new Error('You do not have access to this board.');
    err.status = 403;
    throw err;
  }

  return board;
}

export async function loadBoardAndCheckOwner(boardId, userId) {
  const board = await loadBoardAndCheckMember(boardId, userId);
  if (!isBoardOwner(board, userId)) {
    const err = new Error('Only the board owner can perform this action.');
    err.status = 403;
    throw err;
  }
  return board;
}
