const TRASH_ICON = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.5 6h11M8 6V4.5h4V6m2.5 0-.6 9h-7.8l-.6-9m3 2.5v4m3-4v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function setActiveView(view) {
  document.querySelectorAll('[data-view-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.viewPanel !== view;
  });
  document.querySelectorAll('.tab[data-view], .project-nav [data-view]').forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle('is-active', active);
    if (button.matches('[role="tab"]')) button.setAttribute('aria-selected', String(active));
  });
  document.querySelector('.app-shell')?.classList.remove('is-mobile-open');
  document.querySelector('#mobile-menu')?.setAttribute('aria-expanded', 'false');
}

export function setActiveFilter(filter) {
  document.querySelectorAll('[data-sidebar-filter]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.sidebarFilter === filter);
  });
}

export function renderTasks(tasks, filter) {
  const list = document.querySelector('#task-list');
  const empty = document.querySelector('#empty-state');
  const visible = tasks.filter((task) => filter === 'active' ? !task.completed : filter === 'completed' ? task.completed : true);

  list.replaceChildren(...visible.map((task) => {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' is-completed' : ''}`;
    item.dataset.id = task.id;
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `${task.completed ? 'Вернуть в активные' : 'Отметить выполненной'}: ${task.text}`);

    const dot = document.createElement('span');
    dot.className = 'task-status-dot';
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;

    const status = document.createElement('span');
    status.className = 'status-pill';
    status.textContent = task.completed ? 'Готово' : 'Выполняется';

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-button';
    remove.dataset.action = 'delete';
    remove.setAttribute('aria-label', `Удалить задачу «${task.text}»`);
    remove.innerHTML = TRASH_ICON;

    item.append(dot, text, status, remove);
    return item;
  }));

  empty.hidden = visible.length > 0;
  if (tasks.length && !visible.length) {
    empty.querySelector('.empty-title').textContent = filter === 'active' ? 'Активных задач нет' : 'Выполненных задач нет';
    empty.querySelector('.empty-copy').textContent = filter === 'active' ? 'Все задачи завершены.' : 'Здесь появятся выполненные задачи.';
  } else {
    empty.querySelector('.empty-title').textContent = 'Нет задач';
    empty.querySelector('.empty-copy').textContent = 'Создайте задачу, чтобы начать работу.';
  }

  updateCounts(tasks);
  document.querySelector('#clear-completed').hidden = !tasks.some((task) => task.completed);
}

function createCard(task) {
  const card = document.createElement('li');
  card.className = 'kanban-card';
  card.dataset.id = task.id;

  const title = document.createElement('p');
  title.textContent = task.text;
  const footer = document.createElement('div');
  footer.className = 'kanban-card-footer';

  const status = document.createElement('button');
  status.type = 'button';
  status.className = `kanban-status${task.completed ? ' is-done' : ''}`;
  status.dataset.action = 'toggle';
  status.setAttribute('aria-pressed', String(task.completed));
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

export function renderBoard(tasks) {
  const active = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);
  document.querySelector('#todo-column').replaceChildren(...active.map(createCard));
  document.querySelector('#done-column').replaceChildren(...completed.map(createCard));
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
  updateCounts(tasks);
}

function updateCounts(tasks) {
  const completed = tasks.filter((task) => task.completed).length;
  document.querySelector('#nav-total').textContent = tasks.length;
  document.querySelector('#filter-all-count').textContent = tasks.length;
  document.querySelector('#filter-active-count').textContent = tasks.length - completed;
  document.querySelector('#filter-done-count').textContent = completed;
  const remaining = tasks.length - completed;
  document.querySelector('#count-label').textContent = remaining === 1 ? 'активная задача' : remaining > 1 && remaining < 5 ? 'активные задачи' : 'активных задач';
}
