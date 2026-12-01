import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const TASKS_KEY = 'focus-react-pro-tasks';
const THEME_KEY = 'focus-react-pro-theme';
const categories = ['Работа', 'Учёба', 'Личное', 'Другое'];
const priorityNames = { high: 'Высокий', medium: 'Средний', low: 'Низкий' };
const priorityRank = { high: 0, medium: 1, low: 2 };
const starterTasks = [
  { id: 'demo-1', title: 'Собрать структуру проекта', description: 'Подготовить компоненты и базовые стили.', category: 'Учёба', priority: 'high', date: '', done: true, created: Date.now() - 86400000 * 2 },
  { id: 'demo-2', title: 'Изучить React hooks', description: 'Разобраться с useState, useEffect и useMemo.', category: 'Учёба', priority: 'medium', date: '', done: false, created: Date.now() - 86400000 },
  { id: 'demo-3', title: 'Проверить адаптивность', description: 'Посмотреть интерфейс на узком экране.', category: 'Работа', priority: 'low', date: '', done: false, created: Date.now() - 30000 }
];
function loadTasks() {
  try { const saved = localStorage.getItem(TASKS_KEY); return saved === null ? starterTasks : JSON.parse(saved); }
  catch { return starterTasks; }
}
const today = () => new Date().toISOString().slice(0, 10);
const dateLabel = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) : '';

function Sidebar({ view, setView, counts, onCreate, theme, toggleTheme }) {
  const menu = [ ['all','▦','Все задачи',counts.all], ['active','◷','В работе',counts.active], ['done','✓','Завершённые',counts.done] ];
  return <aside className="sidebar">
    <div className="brand"><div className="brand-icon">✦</div><span>focus<span className="brand-dot">.</span></span></div>
    <div className="nav-caption">ПРОСТРАНСТВО</div>
    {menu.map(([key,icon,label,count]) => <button key={key} className={`nav-item ${view===key?'selected':''}`} onClick={() => setView(key)}><span className="nav-icon">{icon}</span><span className="nav-label">{label}</span><span className="nav-count">{count}</span></button>)}
    <button className="sidebar-create" onClick={onCreate}>＋ <span>Новая задача</span></button>
    <div className="sidebar-bottom"><button className="theme-toggle" onClick={toggleTheme}>{theme === 'dark' ? '☀' : '☾'} <span>{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span></button><div className="profile"><div className="profile-avatar">FT</div><div><b>Focus Task Manager</b><small>React приложение</small></div></div></div>
  </aside>;
}
function StatCard({ icon, label, value, note, className='' }) { return <article className={`stat-card ${className}`}><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><strong>{value}</strong><small>{note}</small></article>; }
function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const overdue = task.date && task.date < today() && !task.done;
  return <article className={`task-card ${task.done?'is-done':''}`}>
    <button className={`task-check ${task.done?'checked':''}`} onClick={() => onToggle(task.id)} aria-label={task.done?'Вернуть в работу':'Отметить выполненной'}>{task.done?'✓':''}</button>
    <div className="task-body"><div className="task-heading"><h3>{task.title}</h3><span className={`priority p-${task.priority}`}><i/> {priorityNames[task.priority]}</span></div>
      {task.description && <p className="task-description">{task.description}</p>}
      <div className="task-tags"><span className={`category category-${task.category.toLowerCase()}`}>{task.category}</span>{task.date && <span className={`date-tag ${overdue?'overdue':''}`}>▣ {overdue?'Просрочено · ':''}{dateLabel(task.date)}</span>}</div>
    </div>
    <div className="task-actions"><button onClick={() => onEdit(task)} title="Изменить" aria-label="Редактировать">✎</button><button onClick={() => onDelete(task.id)} title="Удалить" aria-label="Удалить">×</button></div>
  </article>;
}
function TaskModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState({ title: initial?.title || '', description: initial?.description || '', category: initial?.category || 'Учёба', priority: initial?.priority || 'medium', date: initial?.date || '' });
  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));
  useEffect(() => { const listener = e => { if(e.key==='Escape') onClose(); }; window.addEventListener('keydown',listener); return () => window.removeEventListener('keydown',listener); }, [onClose]);
  return <div className="overlay" onClick={e => e.target===e.currentTarget && onClose()}><form className="task-modal" onSubmit={e => {e.preventDefault(); if(form.title.trim()) onSave({...form,title:form.title.trim(),description:form.description.trim()});}}>
    <div className="modal-header"><div><div className="modal-eyebrow">ВАШ ПЛАН</div><h2>{initial?'Редактирование':'Новая задача'}</h2></div><button type="button" className="modal-close" onClick={onClose}>×</button></div>
    <label className="field-label">Название<input autoFocus maxLength={100} required placeholder="Что нужно сделать?" value={form.title} onChange={e=>set('title',e.target.value)}/></label>
    <label className="field-label">Описание<textarea rows="3" placeholder="Добавьте детали или заметки" value={form.description} onChange={e=>set('description',e.target.value)}/></label>
    <div className="form-grid"><label className="field-label">Категория<select value={form.category} onChange={e=>set('category',e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label className="field-label">Приоритет<select value={form.priority} onChange={e=>set('priority',e.target.value)}><option value="low">Низкий</option><option value="medium">Средний</option><option value="high">Высокий</option></select></label></div>
    <label className="field-label">Срок выполнения<input type="date" value={form.date} onChange={e=>set('date',e.target.value)}/></label>
    <div className="modal-buttons"><button type="button" className="btn-secondary" onClick={onClose}>Отмена</button><button type="submit" className="btn-primary">{initial?'Сохранить изменения':'Создать задачу'}</button></div>
  </form></div>;
}
function App() {
  const [tasks,setTasks] = useState(loadTasks);
  const [view,setView] = useState('all');
  const [search,setSearch] = useState('');
  const [category,setCategory] = useState('all');
  const [priority,setPriority] = useState('all');
  const [sort,setSort] = useState('recent');
  const [modalTask,setModalTask] = useState(null);
  const [modalOpen,setModalOpen] = useState(false);
  const [theme,setTheme] = useState(()=>localStorage.getItem(THEME_KEY)||'light');
  useEffect(()=>{localStorage.setItem(TASKS_KEY,JSON.stringify(tasks));},[tasks]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem(THEME_KEY,theme);},[theme]);
  const done=tasks.filter(t=>t.done).length, active=tasks.length-done, overdue=tasks.filter(t=>t.date && t.date<today()&&!t.done).length;
  const counts={all:tasks.length,active,done};
  const progress=tasks.length?Math.round(done/tasks.length*100):0;
  const shown=useMemo(()=>{
    const list=tasks.filter(t=>(view==='all'||(view==='active'&&!t.done)||(view==='done'&&t.done)) &&
      (category==='all'||t.category===category)&&(priority==='all'||t.priority===priority)&&
      `${t.title} ${t.description} ${t.category}`.toLowerCase().includes(search.toLowerCase()));
    if(sort==='priority') list.sort((a,b)=>priorityRank[a.priority]-priorityRank[b.priority]);
    if(sort==='alphabet') list.sort((a,b)=>a.title.localeCompare(b.title,'ru'));
    if(sort==='deadline') list.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
    if(sort==='recent') list.sort((a,b)=>b.created-a.created);
    return list;
  },[tasks,view,category,priority,search,sort]);
  const openNew=()=>{setModalTask(null);setModalOpen(true);};
  const save=data=>{if(modalTask)setTasks(prev=>prev.map(t=>t.id===modalTask.id?{...t,...data}:t));else setTasks(prev=>[{id:crypto.randomUUID(),...data,done:false,created:Date.now()},...prev]);setModalOpen(false);setModalTask(null);};
  const edit=t=>{setModalTask(t);setModalOpen(true);};
  const remove=id=>{if(window.confirm('Удалить задачу? Это действие нельзя отменить.'))setTasks(prev=>prev.filter(t=>t.id!==id));};
  const toggle=id=>setTasks(prev=>prev.map(t=>t.id===id?{...t,done:!t.done}:t));
  const clearDone=()=>{if(done && window.confirm(`Удалить ${done} завершённых задач?`))setTasks(prev=>prev.filter(t=>!t.done));};
  const reset=()=>{if(window.confirm('Сбросить список к демонстрационным задачам?'))setTasks(starterTasks);};
  const close=()=>{setModalOpen(false);setModalTask(null);};
  const viewLabel={all:'Все задачи',active:'В работе',done:'Завершённые'};
  return <div className="app-shell">
    <Sidebar view={view} setView={setView} counts={counts} onCreate={openNew} theme={theme} toggleTheme={()=>setTheme(t=>t==='light'?'dark':'light')}/>
    <main className="main-area"><header className="page-header"><div><div className="overline">ПЛАНИРУЙ · ДЕЛАЙ · ДОСТИГАЙ</div><h1>Мои задачи<span>.</span></h1><p>Держите фокус на важном и двигайтесь вперёд.</p></div><button className="btn-primary new-task" onClick={openNew}>＋ <span>Новая задача</span></button></header>
      <section className="stats-grid"><StatCard icon="▤" label="Всего задач" value={tasks.length} note="В вашем списке"/><StatCard icon="✓" label="Выполнено" value={`${done} · ${progress}%`} note="От общего количества" className="stat-green"/><StatCard icon="◷" label="В работе" value={active} note={overdue?`${overdue} просрочено`:'Можно сделать сегодня'} className="stat-amber"/></section>
      <section className="progress-panel"><div className="progress-info"><div><b>Ваш прогресс</b><small>Продолжайте в том же духе!</small></div><strong>{progress}%</strong></div><div className="progress-track"><div className="progress-fill" style={{width:`${progress}%`}}/></div></section>
      <section className="toolbar"><div className="search-box"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Поиск по задачам..."/><kbd>⌘ K</kbd></div><select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">Все категории</option>{categories.map(c=><option key={c}>{c}</option>)}</select><select value={priority} onChange={e=>setPriority(e.target.value)}><option value="all">Любой приоритет</option><option value="high">Высокий</option><option value="medium">Средний</option><option value="low">Низкий</option></select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Сначала новые</option><option value="deadline">По сроку</option><option value="priority">По приоритету</option><option value="alphabet">По названию</option></select></section>
      <div className="list-heading"><div><h2>{viewLabel[view]}</h2><p>{shown.length} {shown.length===1?'задача':shown.length>=2&&shown.length<=4?'задачи':'задач'}</p></div><div className="list-actions">{done>0&&<button className="text-action" onClick={clearDone}>Очистить выполненные</button>}<button className="text-action" onClick={reset}>Сброс демо</button></div></div>
      <section className="task-list">{shown.length?shown.map(t=><TaskCard key={t.id} task={t} onToggle={toggle} onEdit={edit} onDelete={remove}/>):<div className="empty-state"><div className="empty-icon">✦</div><h3>Здесь пока пусто</h3><p>Попробуйте изменить фильтры или добавьте новую задачу.</p><button className="btn-primary" onClick={openNew}>＋ Добавить задачу</button></div>}</section>
      <footer className="footer"><span>Focus Task Manager · React</span><span>Ваши данные сохраняются в этом браузере</span></footer>
    </main>
    {modalOpen&&<TaskModal initial={modalTask} onClose={close} onSave={save}/>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
