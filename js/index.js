const taskManager = new TaskManager();

taskManager.load();

const taskForm = document.querySelector('#taskForm');
const taskList = document.querySelector('#taskList');
const feedbackToast = document.querySelector('#feedbackToast');
const feedbackToastTitle = document.querySelector('#feedbackToastTitle');
const feedbackToastMessage = document.querySelector('#feedbackToastMessage');
const themeToggle = document.querySelector('#themeToggle');
const fontMenuButton = document.querySelector('#fontMenuButton');
const taskFilterButtons = document.querySelectorAll('[data-task-filter]');
const pendingTaskCount = document.querySelector('#pendingTaskCount');
const completedTaskCount = document.querySelector('#completedTaskCount');
const editTaskModal = document.querySelector('#editTaskModal');
const editTaskForm = document.querySelector('#editTaskForm');
const editTaskModalInstance = bootstrap.Modal.getOrCreateInstance(editTaskModal);
const confirmActionModal = document.querySelector('#confirmActionModal');
const confirmActionModalInstance = bootstrap.Modal.getOrCreateInstance(confirmActionModal);
const confirmActionTitle = document.querySelector('#confirmActionTitle');
const confirmActionMessage = document.querySelector('#confirmActionMessage');
const confirmActionButton = document.querySelector('#confirmActionButton');
let editingTaskId = null;
let activeTaskFilter = null;
let pendingAction = null;
let confirmedAction = null;
const fontSettings = {
  arial: { label: 'Arial', family: 'Arial, sans-serif' },
  fancy: { label: 'FancyText', family: '"UnifrakturCook", cursive' },
  cursive: { label: 'Cursiva', family: '"Dancing Script", cursive' }
};

function setDarkMode(enabled) {
  document.body.classList.toggle('dark-mode', enabled);
  themeToggle.setAttribute('aria-pressed', String(enabled));
  themeToggle.textContent = enabled ? 'Modo claro' : 'Modo oscuro';
  localStorage.setItem('theme', enabled ? 'dark' : 'light');
}

setDarkMode(localStorage.getItem('theme') === 'dark');

themeToggle.addEventListener('click', function () {
  setDarkMode(!document.body.classList.contains('dark-mode'));
});

function setFont(fontKey) {
  const font = fontSettings[fontKey];
  if (!font) return;

  document.body.style.fontFamily = font.family;
  document.body.style.setProperty('--bs-body-font-family', font.family);
  fontMenuButton.textContent = `Fuente: ${font.label}`;
  localStorage.setItem('fontFamily', fontKey);
}

document.querySelectorAll('[data-font-choice]').forEach((option) => {
  option.addEventListener('click', function () {
    setFont(option.dataset.fontChoice);
  });
});

const savedFont = localStorage.getItem('fontFamily');
setFont(Object.prototype.hasOwnProperty.call(fontSettings, savedFont) ? savedFont : 'cursive');

taskFilterButtons.forEach((button) => {
  button.addEventListener('click', function () {
    activeTaskFilter = button.dataset.taskFilter;
    taskFilterButtons.forEach((filterButton) => {
      filterButton.setAttribute(
        'aria-pressed',
        String(filterButton === button)
      );
    });
    taskManager.render(activeTaskFilter);
  });
});

function showFeedbackToast(title, message, type) {
  feedbackToastTitle.textContent = title;
  feedbackToastMessage.textContent = message;
  feedbackToast.classList.remove('text-bg-success', 'text-bg-danger');
  feedbackToast.classList.add(type === 'success' ? 'text-bg-success' : 'text-bg-danger');

  bootstrap.Toast.getOrCreateInstance(feedbackToast, { delay: 4000 }).show();
}

function requestActionConfirmation(title, message, confirmLabel, action) {
  confirmActionTitle.textContent = title;
  confirmActionMessage.textContent = message;
  confirmActionButton.textContent = confirmLabel;
  pendingAction = action;
  confirmActionModalInstance.show();
}

confirmActionButton.addEventListener('click', function () {
  if (!pendingAction) return;

  confirmedAction = pendingAction;
  pendingAction = null;
  confirmActionModalInstance.hide();
});

confirmActionModal.addEventListener('hidden.bs.modal', function () {
  const action = confirmedAction;
  confirmedAction = null;
  pendingAction = null;
  if (action) action();
});

function validFormFieldInput(data) {
  return Boolean(
    data.name.trim() &&
    data.description.trim() &&
    data.dueDate &&
    data.status
  );
}

taskForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const data = {
    name: document.querySelector('#newTaskNameInput').value,
    description: document.querySelector('#newTaskDescriptionInput').value,
    dueDate: document.querySelector('#newTaskDateInput').value,
    status: document.querySelector('#newTaskStatusSelect').value
  };

  if (!validFormFieldInput(data)) {
    showFeedbackToast(
      'Revisa el formulario',
      'Por favor completa todos los campos obligatorios.',
      'error'
    );
    return;
  }

  taskManager.addTask(data.name.trim(), data.description.trim(), data.dueDate, data.status);
  taskManager.save();
  taskManager.render(activeTaskFilter);
  taskForm.reset();
  showFeedbackToast('Tarea creada', 'La tarea se agregó correctamente.', 'success');
});

editTaskForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const name = document.querySelector('#editTaskTitleInput').value.trim();
  const description = document.querySelector('#editTaskDescriptionInput').value.trim();
  const status = document.querySelector('#editTaskStatusSelect').value;

  if (!name || !description || !status) {
    showFeedbackToast(
      'Revisa el formulario',
      'El título, la descripción y el estado son obligatorios.',
      'error'
    );
    return;
  }

  if (!taskManager.updateTask(editingTaskId, name, description, status)) {
    showFeedbackToast('No se pudo editar', 'No se encontró la tarea seleccionada.', 'error');
    return;
  }

  taskManager.save();
  taskManager.render(activeTaskFilter);
  editTaskModalInstance.hide();
  showFeedbackToast('Tarea actualizada', 'Los cambios se guardaron correctamente.', 'success');
});

taskList.addEventListener('click', function (event) {
  if (event.target.classList.contains('edit-button')) {
    const parentTask = event.target.closest('[data-task-id]');
    if (!parentTask) return;

    const taskId = Number(parentTask.dataset.taskId);
    const task = taskManager.getAllTasks().find((item) => item.id === taskId);
    if (!task) return;

    requestActionConfirmation(
      '¿Editar esta tarea?',
      'Se abrirá el formulario para modificar el título, la descripción o el estado.',
      'Continuar edición',
      function () {
        editingTaskId = taskId;
        document.querySelector('#editTaskTitleInput').value = task.name;
        document.querySelector('#editTaskDescriptionInput').value = task.description;
        document.querySelector('#editTaskStatusSelect').value = task.completed
          ? 'Completada'
          : task.status;
        editTaskModalInstance.show();
      }
    );
  }

  if (event.target.classList.contains('done-button')) {
    const parentTask = event.target.closest('[data-task-id]');
    if (!parentTask) return;

    const taskId = Number(parentTask.dataset.taskId);
    taskManager.toggleTask(taskId);
    taskManager.save();
    taskManager.render(activeTaskFilter);
  }

  if (event.target.classList.contains('delete-button')) {
    const parentTask = event.target.closest('[data-task-id]');
    if (!parentTask) return;

    const taskId = Number(parentTask.dataset.taskId);
    requestActionConfirmation(
      '¿Eliminar esta tarea?',
      'Esta acción no se puede deshacer.',
      'Sí, eliminar',
      function () {
        taskManager.deleteTask(taskId);
        taskManager.save();
        taskManager.render(activeTaskFilter);
        showFeedbackToast('Tarea eliminada', 'La tarea se eliminó correctamente.', 'success');
      }
    );
  }
});

taskManager.render(activeTaskFilter);
