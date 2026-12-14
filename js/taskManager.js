class TaskManager {
  constructor(currentId = 0) {
    this.currentId = currentId;
    this.tasks = [];
  }

  load() {
    const tasksJson = localStorage.getItem('tasks');

    if (tasksJson) {
      try {
        const tasks = JSON.parse(tasksJson);
        this.tasks = Array.isArray(tasks) ? tasks : [];
      } catch (error) {
        console.error('No se pudieron cargar las tareas:', error);
        this.tasks = [];
      }
    }

    const currentId = localStorage.getItem('currentId');

    if (currentId) {
      this.currentId = Number(currentId);
    } else {
      this.currentId = this.tasks.reduce(
        (highestId, task) => Math.max(highestId, Number(task.id) || 0),
        0
      );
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
      completed: status === 'Completada'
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

  updateTask(taskId, name, description, status) {
    const task = this.tasks.find((item) => item.id === taskId);
    if (!task) return false;

    task.name = name;
    task.description = description;
    task.status = status;
    task.completed = status === 'Completada';
    return true;
  }

  toggleTask(taskId) {
    const task = this.tasks.find((item) => item.id === taskId);
    if (task) {
      task.completed = !task.completed;
      task.status = task.completed ? 'Completada' : 'Pendiente';
    }
  }

  save() {
    const tasksJson = JSON.stringify(this.tasks);
    localStorage.setItem('tasks', tasksJson);

    const currentId = String(this.currentId);
    localStorage.setItem('currentId', currentId);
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
        <div class="card notebook-card h-100 task-card${completedClass}" data-task-id="${task.id}">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <h3 class="h6 card-title mb-0">${this.escapeHtml(task.name)}</h3>
              <span class="badge ${this.getStatusClass(status)}">${this.escapeHtml(status)}</span>
            </div>
            <p class="card-text text-secondary">${this.escapeHtml(task.description)}</p>
            <small class="text-muted">Fecha de entrega: ${this.formatDate(task.dueDate)}</small>
            <div class="task-actions">
              <button type="button" class="edit-button btn btn-primary btn-sm">
                Editar
              </button>
              <button type="button" class="done-button btn btn-primary btn-sm">
                ${task.completed ? 'Marcar como pendiente' : 'Marcar como hecho'}
              </button>
              <button type="button" class="delete-button btn btn-primary btn-sm">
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

  render(statusFilter = null) {
    const taskList = document.querySelector('#taskList');
    if (!taskList) return;

    const completedCount = this.tasks.filter((task) => task.completed).length;
    const pendingCount = this.tasks.length - completedCount;
    document.querySelector('#pendingTaskCount').textContent = String(pendingCount);
    document.querySelector('#completedTaskCount').textContent = String(completedCount);

    if (this.tasks.length === 0) {
      taskList.innerHTML = `
        <div class="col-12">
          <div class="alert alert-light border text-center mb-0">
            Aun no tienes tareas, usa la libreta para cambiar agregar tus tareas
          </div>
        </div>
      `;
      return;
    }

    const visibleTasks = this.tasks.filter((task) => {
      const taskStatus = task.completed ? 'Completada' : task.status;
      return !statusFilter || taskStatus === statusFilter;
    });

    if (visibleTasks.length === 0) {
      taskList.innerHTML = `
        <div class="col-12">
          <div class="alert alert-light border text-center mb-0">
            No hay tareas con estado "${this.escapeHtml(statusFilter)}".
          </div>
        </div>
      `;
      return;
    }

    taskList.innerHTML = visibleTasks
      .slice()
      .sort((firstTask, secondTask) => {
        const firstDate = firstTask.dueDate || '';
        const secondDate = secondTask.dueDate || '';
        if (!firstDate) return secondDate ? 1 : 0;
        if (!secondDate) return -1;
        return firstDate.localeCompare(secondDate);
      })
      .map((task) => this.createTaskHtml(task))
      .join('');
  }
}
