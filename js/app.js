import { loadTasks, saveTasks } from './storage.js';
import { renderTasks, renderBoard, renderReports, setActiveView, setActiveFilter } from './ui.js';

let tasks = loadTasks();
let currentFilter = 'all';
let currentView = 'list';
const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');

function update() { renderTasks(tasks, currentFilter); renderBoard(tasks); renderReports(tasks); saveTasks(tasks); }
function openView(view) { currentView = view; setActiveView(view); if (view === 'list') setTimeout(() => input.focus(), 0); }

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return input.focus();
  tasks.unshift({ id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`, text, completed:false });
  currentFilter='all'; setActiveFilter(currentFilter); update(); form.reset();
});

document.querySelector('#create-task-button').addEventListener('click', () => openView('list'));
document.querySelector('#top-search').addEventListener('click', () => openView('list'));
document.querySelector('[data-go-list]').addEventListener('click', () => openView('list'));

document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => openView(button.dataset.view)));

document.querySelector('.filters').addEventListener('click', (event) => {
  const button=event.target.closest('[data-filter]'); if(!button)return;
  currentFilter=button.dataset.filter; setActiveFilter(currentFilter); renderTasks(tasks,currentFilter);
});

document.querySelectorAll('[data-sidebar-filter]').forEach((button) => button.addEventListener('click', () => {
  openView('list'); currentFilter=button.dataset.sidebarFilter; setActiveFilter(currentFilter); renderTasks(tasks,currentFilter);
  document.querySelectorAll('[data-sidebar-filter]').forEach((item)=>item.classList.toggle('is-active',item===button));
}));

document.querySelector('.board').addEventListener('click', (event) => {
  const action=event.target.closest('button[data-action], .task-item'); if(!action)return;
  const item=action.closest('.task-item'); if(!item)return;
  const task=tasks.find((entry)=>entry.id===item.dataset.id); if(!task)return;
  if(action.dataset.action==='delete') tasks=tasks.filter((entry)=>entry.id!==task.id);
  else task.completed=!task.completed;
  update();
});

document.querySelector('#task-views')?.addEventListener?.('click',()=>{});

document.querySelector('#task-views')?.addEventListener?.('click',()=>{});

document.addEventListener('click',(event)=>{
  const action=event.target.closest('.kanban-card button[data-action]'); if(!action)return;
  const card=action.closest('.kanban-card'); const task=tasks.find((entry)=>entry.id===card?.dataset.id); if(!task)return;
  if(action.dataset.action==='delete') tasks=tasks.filter((entry)=>entry.id!==task.id); else task.completed=!task.completed;
  update();
});

document.querySelector('#clear-completed').addEventListener('click',()=>{tasks=tasks.filter((task)=>!task.completed);update();});
document.querySelector('#sidebar-collapse').addEventListener('click',(event)=>{const app=document.querySelector('.app-shell');app.classList.toggle('is-collapsed');event.currentTarget.textContent=app.classList.contains('is-collapsed')?'›':'‹';event.currentTarget.setAttribute('aria-label',app.classList.contains('is-collapsed')?'Развернуть боковую панель':'Свернуть боковую панель');});
document.querySelector('#mobile-menu').addEventListener('click',()=>document.querySelector('.app-shell').classList.toggle('is-mobile-open'));
document.querySelector('#help-button').addEventListener('click',()=>window.alert('Используйте боковую панель для навигации и фильтрации задач. Изменения сохраняются автоматически в этом браузере.'));

renderTasks(tasks,currentFilter);renderBoard(tasks);renderReports(tasks);
