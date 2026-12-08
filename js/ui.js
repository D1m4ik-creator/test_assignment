const CHECK_ICON = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.2 3 3 6-6.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TRASH_ICON = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.5 6h11M8 6V4.5h4V6m2.5 0-.6 9h-7.8l-.6-9m3 2.5v4m3-4v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function createTaskCard(task) {
  const card = document.createElement('li');
  card.className = 'kanban-card';
  card.dataset.id = task.id;

  const title = document.createElement('p');
  title.className = 'kanban-card-title';
  title.textContent = task.text;

  const footer = document.createElement('div');
  footer.className = 'kanban-card-footer';

  const status = document.createElement('button');
  status.type = 'button';
  status.className = `kanban-status${task.completed ? ' is-done' : ''}`;
  status.dataset.action = 'toggle';
  status.setAttribute('aria-pressed', String(task.completed));
  status.setAttribute('aria-label', task.completed ? 'Вернуть задачу в активные' : 'Отметить задачу выполненной');
  status.textContent = task.completed ? 'Готово' : 'Выполняется';

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'delete-button';
  remove.dataset.action = 'delete';
  remove.setAttribute('aria-label', `Удалить задачу «${task.text}»`);
  remove.innerHTML = TRASH_ICON;

  footer.append(status, remove);
  card.append(title, footer);
  return card;
}

export function renderTasks(tasks, filter) {
  const list = document.querySelector('#task-list');
  const emptyState = document.querySelector('#empty-state');
  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  list.replaceChildren(...visibleTasks.map((task) => {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' is-completed' : ''}`;
    item.dataset.id = task.id;

    const checkbox = document.createElement('button');
    checkbox.className = 'check-button';
    checkbox.type = 'button';
    checkbox.dataset.action = 'toggle';
    checkbox.setAttribute('aria-pressed', String(task.completed));
    checkbox.setAttribute('aria-label', task.completed ? `Вернуть задачу «${task.text}» в активные` : `Отметить задачу «${task.text}» выполненной`);
    if (task.completed) checkbox.innerHTML = CHECK_ICON;

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;

    const remove = document.createElement('button');
    remove.className = 'delete-button';
    remove.type = 'button';
    remove.dataset.action = 'delete';
    remove.setAttribute('aria-label', `Удалить задачу «${task.text}»`);
    remove.innerHTML = TRASH_ICON;

    item.append(checkbox, text, remove);
    return item;
  }));

  emptyState.hidden = visibleTasks.length > 0;
  if (tasks.length > 0 && visibleTasks.length === 0) {
    emptyState.querySelector('.empty-title').textContent = filter === 'active' ? 'Активных задач нет' : 'Выполненных задач нет';
    emptyState.querySelector('.empty-copy').textContent = filter === 'active' ? 'Все задачи завершены.' : 'Здесь появятся выполненные задачи.';
  } else {
    emptyState.querySelector('.empty-title').textContent = 'Нет задач';
    emptyState.querySelector('.empty-copy').textContent = 'Создайте задачу, чтобы начать работу.';
  }

  const remaining = tasks.filter((task) => !task.completed).length;
  const completed = tasks.length - remaining;
  document.querySelector('#remaining-count').textContent = remaining;
  document.querySelector('#count-label').textContent = remaining === 1 ? 'активная задача' : remaining > 1 && remaining < 5 ? 'активные задачи' : 'активных задач';
  document.querySelector('#clear-completed').hidden = completed === 0;
}

export function renderBoard(tasks) {
  const active = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);
  document.querySelector('#todo-column').replaceChildren(...active.map(createTaskCard));
  document.querySelector('#done-column').replaceChildren(...completed.map(createTaskCard));
  document.querySelector('#todo-count').textContent = active.length;
  document.querySelector('#done-count').textContent = completed.length;
  document.querySelector('#todo-empty').hidden = active.length > 0;
  document.querySelector('#done-empty').hidden = completed.length > 0;
}

export function renderReports(tasks) {
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.length - completed;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  document.querySelector('#report-total').textContent = tasks.length;
  document.querySelector('#report-active').textContent = active;
  document.querySelector('#report-completed').textContent = completed;
  document.querySelector('#progress-percent').textContent = `${percent}%`;
  document.querySelector('#progress-bar').style.width = `${percent}%`;
  document.querySelector('#progress-copy').textContent = tasks.length ? `Выполнено ${completed} из ${tasks.length} задач.` : 'Добавьте задачи, чтобы увидеть прогресс.';
}

export function setActiveFilter(filter) {
  document.querySelectorAll('.filter-button').forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

export function setActiveView(view) {
  document.querySelectorAll('.tab[data-view]').forEach((tab) => {
    const isActive = tab.dataset.view === view;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
  });
  document.querySelectorAll('[data-view-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.viewPanel !== view;
  });
}
