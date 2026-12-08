import { loadTasks, saveTasks } from './storage.js';
import { renderTasks, setActiveFilter } from './ui.js';

let tasks = loadTasks();
let currentFilter = 'all';
const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');

function update() {
  renderTasks(tasks, currentFilter);
  saveTasks(tasks);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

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

document.querySelector('#task-list').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const item = button.closest('.task-item');
  const task = tasks.find((entry) => entry.id === item?.dataset.id);
  if (!task) return;

  if (button.dataset.action === 'toggle') task.completed = !task.completed;
  if (button.dataset.action === 'delete') tasks = tasks.filter((entry) => entry.id !== task.id);
  update();
});

document.querySelector('.filters').addEventListener('click', (event) => {
  const button = event.target.closest('.filter-button');
  if (!button) return;
  currentFilter = button.dataset.filter;
  setActiveFilter(currentFilter);
  renderTasks(tasks, currentFilter);
});

document.querySelector('#clear-completed').addEventListener('click', () => {
  tasks = tasks.filter((task) => !task.completed);
  update();
});

renderTasks(tasks, currentFilter);
