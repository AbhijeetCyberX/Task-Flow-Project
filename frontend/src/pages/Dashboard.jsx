import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, CheckCircle2, Circle, ClipboardList, LogOut, Plus, Search, SquarePen, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import Notice from '../components/Notice.jsx';

const emptyForm = { title: '', description: '', dueDate: '' };

function TaskSkeleton() {
  return <div className="task-card skeleton-card"><div className="skeleton line-lg"/><div className="skeleton line-sm"/><div className="skeleton line-md"/></div>;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  async function loadTasks() {
    setLoading(true);
    try { const result = await api('/tasks'); setTasks(result.tasks); }
    catch (err) { setNotice({ type: 'error', message: err.message }); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadTasks(); }, []);

  const filtered = useMemo(() => tasks.filter(task => {
    const matchesQuery = `${task.title} ${task.description}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'completed' ? task.isCompleted : !task.isCompleted);
    return matchesQuery && matchesFilter;
  }), [tasks, query, filter]);

  const completed = tasks.filter(t => t.isCompleted).length;

  function openCreate() { setEditingId(null); setForm(emptyForm); setModal(true); }
  function openEdit(task) { setEditingId(task.id); setForm({ title: task.title, description: task.description, dueDate: task.dueDate || '' }); setModal(true); }

  async function saveTask(event) {
    event.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editingId) {
        const result = await api(`/tasks/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setTasks(old => old.map(t => t.id === editingId ? result.task : t));
        setNotice({ type: 'success', message: 'Task updated successfully.' });
      } else {
        const result = await api('/tasks', { method: 'POST', body: JSON.stringify(payload) });
        setTasks(old => [result.task, ...old]);
        setNotice({ type: 'success', message: 'Task created successfully.' });
      }
      setModal(false); setForm(emptyForm);
    } catch (err) { setNotice({ type: 'error', message: err.message }); }
    finally { setSaving(false); }
  }

  async function toggleTask(task) {
    try {
      const result = await api(`/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ isCompleted: !task.isCompleted }) });
      setTasks(old => old.map(t => t.id === task.id ? result.task : t));
    } catch (err) { setNotice({ type: 'error', message: err.message }); }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await api(`/tasks/${task.id}`, { method: 'DELETE' });
      setTasks(old => old.filter(t => t.id !== task.id));
      setNotice({ type: 'success', message: 'Task deleted successfully.' });
    } catch (err) { setNotice({ type: 'error', message: err.message }); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand sidebar-brand"><span className="brand-icon"><ClipboardList size={21}/></span>TaskFlow</div>
      <div className="side-label">WORKSPACE</div>
      <div className="side-link active"><ClipboardList size={18}/> My tasks</div>
      <div className="sidebar-bottom"><div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div><div className="profile-text"><strong>{user?.name}</strong><span>{user?.email}</span></div><button className="icon-button" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={18}/></button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div><span className="eyebrow">PERSONAL WORKSPACE</span><h1>My tasks</h1></div><button className="primary-button" onClick={openCreate}><Plus size={18}/> New task</button></header>
      <section className="welcome-row"><div><h2>Good to see you, {user?.name?.split(' ')[0]}.</h2><p className="muted">A clear plan makes a productive day.</p></div><div className="progress-box"><div className="progress-number">{completed}<span> / {tasks.length}</span></div><div className="progress-caption">Tasks completed</div><div className="progress-track"><span style={{ width: `${tasks.length ? completed / tasks.length * 100 : 0}%` }}/></div></div></section>
      <div className="toolbar"><div className="search-box"><Search size={18}/><input placeholder="Search your tasks…" value={query} onChange={e => setQuery(e.target.value)}/></div><div className="filter-tabs"><button className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>All <span>{tasks.length}</span></button><button className={filter === 'active' ? 'selected' : ''} onClick={() => setFilter('active')}>Active</button><button className={filter === 'completed' ? 'selected' : ''} onClick={() => setFilter('completed')}>Completed</button></div></div>
      <Notice notice={notice} onClose={() => setNotice(null)}/>
      {loading ? <div className="task-grid"><TaskSkeleton/><TaskSkeleton/><TaskSkeleton/></div> :
        filtered.length ? <div className="task-grid">{filtered.map(task => <article className={`task-card ${task.isCompleted ? 'is-completed' : ''}`} key={task.id}>
          <div className="task-card-top"><button className="complete-button" onClick={() => toggleTask(task)} aria-label={task.isCompleted ? 'Mark task active' : 'Mark task completed'}>{task.isCompleted ? <CheckCircle2 size={21}/> : <Circle size={21}/>}</button><div className="task-actions"><button className="icon-button" onClick={() => openEdit(task)} aria-label="Edit task"><SquarePen size={17}/></button><button className="icon-button danger" onClick={() => deleteTask(task)} aria-label="Delete task"><Trash2 size={17}/></button></div></div>
          <h3>{task.title}</h3><p className="task-description">{task.description || 'No description provided.'}</p>
          <div className="task-meta"><CalendarDays size={15}/><span>{task.dueDate ? new Date(`${task.dueDate}T00:00:00`).toLocaleDateString() : 'No due date'}</span><span className={`status ${task.isCompleted ? 'done' : ''}`}>{task.isCompleted ? 'Completed' : 'In progress'}</span></div>
        </article>)}</div> :
        <div className="empty-state"><div className="empty-icon"><Check size={26}/></div><h3>{query || filter !== 'all' ? 'No matching tasks' : 'Your task list is clear'}</h3><p className="muted">{query || filter !== 'all' ? 'Try another search or filter.' : 'Create your first task and keep your day moving.'}</p>{!query && filter === 'all' && <button className="primary-button" onClick={openCreate}><Plus size={17}/> Create a task</button>}</div>}
    </main>
    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setModal(false); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><span className="eyebrow">{editingId ? 'UPDATE DETAILS' : 'NEW ITEM'}</span><h2 id="modal-title">{editingId ? 'Edit task' : 'Create a task'}</h2></div><button className="icon-button" onClick={() => setModal(false)} aria-label="Close"><X size={19}/></button></div><form onSubmit={saveTask} className="task-form"><label>Task title<input autoFocus required minLength="1" maxLength="120" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Finish project report"/></label><label>Description<textarea rows="4" maxLength="2000" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Add a few details…"/></label><label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })}/></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Create task'}</button></div></form></section></div>}
  </div>;
}
