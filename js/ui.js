const CHECK_ICON = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.2 3 3 6-6.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TRASH_ICON = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.5 6h11M8 6V4.5h4V6m2.5 0-.6 9h-7.8l-.6-9m3 2.5v4m3-4v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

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
    emptyState.querySelector('.empty-title').textContent = filter === 'active' ? 'Все задачи выполнены!' : 'Пока ничего нет';
    emptyState.querySelector('.empty-copy').textContent = filter === 'active' ? 'Можно выдохнуть — вы всё успели.' : 'Здесь появятся выполненные задачи.';
  } else {
    emptyState.querySelector('.empty-title').textContent = 'Здесь пока тихо';
    emptyState.querySelector('.empty-copy').textContent = 'Добавьте первую задачу — и пусть день начнётся.';
  }

  const remaining = tasks.filter((task) => !task.completed).length;
  document.querySelector('#remaining-count').textContent = remaining;
  document.querySelector('#count-label').textContent = remaining === 1 ? 'задача на сегодня' : remaining > 1 && remaining < 5 ? 'задачи на сегодня' : 'задач на сегодня';
  document.querySelector('#clear-completed').hidden = !tasks.some((task) => task.completed);
}

export function setActiveFilter(filter) {
  document.querySelectorAll('.filter-button').forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}
