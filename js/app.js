import { loadTasks, saveTasks } from './storage.js';
import { renderTasks, renderBoard, renderReports, setActiveView, setActiveFilter } from './ui.js';

let tasks = loadTasks();
let currentFilter = 'all';
const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const appShell = document.querySelector('#app-shell');
const isMobile = () => window.matchMedia('(max-width: 720px)').matches;

function update() {
  renderTasks(tasks, currentFilter);
  renderBoard(tasks);
  renderReports(tasks);
  saveTasks(tasks);
}

function openView(view) {
  setActiveView(view);
  if (view === 'list') window.setTimeout(() => input.focus(), 0);
}

function closeMobileMenu() {
  appShell.classList.remove('is-mobile-open');
  document.querySelector('#mobile-menu').setAttribute('aria-expanded', 'false');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return input.focus();
  tasks.unshift({
    id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    completed: false,
  });
  currentFilter = 'all';
  setActiveFilter(currentFilter);
  update();
  form.reset();
  input.focus();
});

document.querySelector('#create-task-button').addEventListener('click', () => openView('list'));
document.querySelector('#top-search').addEventListener('click', () => openView('list'));
document.querySelector('[data-go-list]').addEventListener('click', () => openView('list'));
document.querySelectorAll('.tab[data-view], .project-nav [data-view]').forEach((button) => {
  button.addEventListener('click', () => openView(button.dataset.view));
});

document.querySelectorAll('[data-sidebar-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.sidebarFilter;
    openView('list');
    setActiveFilter(currentFilter);
    renderTasks(tasks, currentFilter);
  });
});

document.querySelector('#task-list').addEventListener('click', (event) => {
  const item = event.target.closest('.task-item');
  if (!item) return;
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;
  if (event.target.closest('[data-action="delete"]')) {
    tasks = tasks.filter((entry) => entry.id !== task.id);
  } else {
    task.completed = !task.completed;
  }
  update();
});

document.querySelectorAll('.kanban-list').forEach((list) => {
  list.addEventListener('click', (event) => {
    const action = event.target.closest('button[data-action]');
    if (!action) return;
    const card = action.closest('.kanban-card');
    const task = tasks.find((entry) => entry.id === card?.dataset.id);
    if (!task) return;
    if (action.dataset.action === 'delete') tasks = tasks.filter((entry) => entry.id !== task.id);
    else task.completed = !task.completed;
    update();
  });
});

document.querySelector('#clear-completed').addEventListener('click', () => {
  tasks = tasks.filter((task) => !task.completed);
  update();
});

document.querySelector('#sidebar-collapse').addEventListener('click', () => {
  if (isMobile()) {
    closeMobileMenu();
    return;
  }
  const collapsed = appShell.classList.toggle('is-collapsed');
  const button = document.querySelector('#sidebar-collapse');
  button.textContent = collapsed ? '›' : '‹';
  button.title = collapsed ? 'Развернуть панель' : 'Свернуть панель';
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-expanded', String(!collapsed));
  localStorage.setItem('todo-sidebar-collapsed', String(collapsed));
});

if (localStorage.getItem('todo-sidebar-collapsed') === 'true' && !isMobile()) {
  appShell.classList.add('is-collapsed');
  const button = document.querySelector('#sidebar-collapse');
  button.textContent = '›';
  button.title = 'Развернуть панель';
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-expanded', 'false');
}

document.querySelector('#mobile-menu').addEventListener('click', (event) => {
  const opened = appShell.classList.toggle('is-mobile-open');
  event.currentTarget.setAttribute('aria-expanded', String(opened));
});
document.querySelector('#sidebar-backdrop').addEventListener('click', closeMobileMenu);
document.querySelectorAll('.tab, .project-nav .nav-item').forEach((button) => button.addEventListener('click', closeMobileMenu));
document.querySelector('#help-button').addEventListener('click', () => {
  window.alert('Используйте боковую панель для перехода между списком задач, доской и отчётами. Фильтры показывают все, активные или выполненные задачи. Изменения сохраняются автоматически.');
});

renderTasks(tasks, currentFilter);
renderBoard(tasks);
renderReports(tasks);
