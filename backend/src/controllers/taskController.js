import { db } from '../database/db.js';

const toTask = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  dueDate: row.due_date,
  isCompleted: Boolean(row.is_completed),
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

export function listTasks(req, res) {
  const rows = db.prepare(
    'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC, id DESC'
  ).all(req.user.id);
  res.json({ tasks: rows.map(toTask) });
}

export function createTask(req, res) {
  const { title, description = '', dueDate = null } = req.validatedBody;
  const result = db.prepare(
    'INSERT INTO tasks (user_id, title, description, due_date) VALUES (?, ?, ?, ?)'
  ).run(req.user.id, title, description, dueDate);
  const row = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
    .get(result.lastInsertRowid, req.user.id);
  res.status(201).json({ task: toTask(row) });
}

export function updateTask(req, res) {
  const id = Number(req.params.id);
  const current = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, req.user.id);
  if (!current) return res.status(404).json({ error: 'Task not found.' });

  const data = req.validatedBody;
  const next = {
    title: data.title ?? current.title,
    description: data.description ?? current.description,
    dueDate: data.dueDate === undefined ? current.due_date : data.dueDate,
    isCompleted: data.isCompleted === undefined ? Boolean(current.is_completed) : data.isCompleted
  };

  db.prepare(`
    UPDATE tasks SET title = ?, description = ?, due_date = ?, is_completed = ?,
    updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?
  `).run(next.title, next.description, next.dueDate, next.isCompleted ? 1 : 0, id, req.user.id);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, req.user.id);
  res.json({ task: toTask(updated) });
}

export function deleteTask(req, res) {
  const result = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
    .run(Number(req.params.id), req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Task not found.' });
  return res.json({ message: 'Task deleted successfully.', deletedId: Number(req.params.id) });
}
