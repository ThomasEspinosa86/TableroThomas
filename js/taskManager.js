class TaskManager {
  constructor(currentId = 0) {
    this.currentId = currentId;
    this.tasks = this.load();
  }

  load() {
    try {
      const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
      if (!Array.isArray(tasks)) return [];

      tasks.forEach((task) => {
        task.id = Number(task.id);
      });

      this.currentId = tasks.reduce(
        (highestId, task) => Math.max(highestId, Number(task.id) || 0),
        this.currentId
      );
      return tasks;
    } catch (error) {
      console.error('No se pudieron cargar las tareas:', error);
      return [];
    }
  }

  getAllTasks() {
    return this.tasks;
  }

  addTask(name, description, dueDate, status) {
    this.currentId += 1;
    this.tasks.push({
      id: this.currentId,
      name,
      description,
      dueDate,
      status,
      completed: false
    });
  }

  deleteTask(taskId) {
    const newTasks = [];

    for (let task of this.tasks) {
      if (task.id !== taskId) {
        newTasks.push(task);
      }
    }

    this.tasks = newTasks;
  }

  toggleTask(taskId) {
    const task = this.tasks.find((item) => item.id === taskId);
    if (task) {
      task.completed = !task.completed;
      task.status = task.completed ? 'Completada' : 'Pendiente';
    }
  }

  save() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
  }

  formatDate(date) {
    if (!date) return 'Sin fecha';
    const [year, month, day] = date.split('-');
    return `${day}/${month}/${year}`;
  }

  getStatusClass(status) {
    if (status === 'Completada') return 'text-bg-success';
    if (status === 'En proceso') return 'text-bg-warning';
    return 'text-bg-secondary';
  }

  createTaskHtml(task) {
    const completedClass = task.completed ? ' completed' : '';
    const status = task.completed ? 'Completada' : task.status;

    return `
      <div class="col-12 col-lg-6">
        <div class="card h-100 task-card${completedClass}" data-task-id="${task.id}">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <h3 class="h6 card-title mb-0">${this.escapeHtml(task.name)}</h3>
              <span class="badge ${this.getStatusClass(status)}">${this.escapeHtml(status)}</span>
            </div>
            <p class="card-text text-secondary">${this.escapeHtml(task.description)}</p>
            <small class="text-muted">Fecha de entrega: ${this.formatDate(task.dueDate)}</small>
            <div class="task-actions">
              <button type="button" class="done-button btn btn-outline-success btn-sm">
                ${task.completed ? 'Marcar como pendiente' : 'Marcar como hecho'}
              </button>
              <button type="button" class="delete-button btn btn-danger btn-sm">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  escapeHtml(value) {
    const element = document.createElement('span');
    element.textContent = String(value);
    return element.innerHTML;
  }

  render() {
    const taskList = document.querySelector('#taskList');
    if (!taskList) return;

    if (this.tasks.length === 0) {
      taskList.innerHTML = `
        <div class="col-12">
          <div class="alert alert-light border text-center mb-0">
            No hay tareas. Agrega una usando el formulario.
          </div>
        </div>
      `;
      return;
    }

    taskList.innerHTML = this.tasks
      .map((task) => this.createTaskHtml(task))
      .join('');
  }
}
