const STORAGE_KEY = 'quiet-plan-tasks-v1';

export function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const tasks = JSON.parse(saved);
    if (!Array.isArray(tasks)) return [];

    return tasks.filter((task) => (
      task && typeof task.id === 'string' &&
      typeof task.text === 'string' &&
      typeof task.completed === 'boolean'
    ));
  } catch (error) {
    console.warn('Не удалось загрузить список задач:', error);
    return [];
  }
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.warn('Не удалось сохранить список задач:', error);
    return false;
  }
}
