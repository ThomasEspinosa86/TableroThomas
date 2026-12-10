const taskManager = new TaskManager();

taskManager.load();

const taskForm = document.querySelector('#taskForm');
const taskList = document.querySelector('#taskList');
const feedbackToast = document.querySelector('#feedbackToast');
const feedbackToastTitle = document.querySelector('#feedbackToastTitle');
const feedbackToastMessage = document.querySelector('#feedbackToastMessage');

function showFeedbackToast(title, message, type) {
  feedbackToastTitle.textContent = title;
  feedbackToastMessage.textContent = message;
  feedbackToast.classList.remove('text-bg-success', 'text-bg-danger');
  feedbackToast.classList.add(type === 'success' ? 'text-bg-success' : 'text-bg-danger');

  bootstrap.Toast.getOrCreateInstance(feedbackToast, { delay: 4000 }).show();
}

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
  taskManager.render();
  taskForm.reset();
  showFeedbackToast('Tarea creada', 'La tarea se agregó correctamente.', 'success');
});

taskList.addEventListener('click', function (event) {
  if (event.target.classList.contains('done-button')) {
    const parentTask = event.target.closest('[data-task-id]');
    if (!parentTask) return;

    const taskId = Number(parentTask.dataset.taskId);
    taskManager.toggleTask(taskId);
    taskManager.save();
    taskManager.render();
  }

  if (event.target.classList.contains('delete-button')) {
    const parentTask = event.target.closest('[data-task-id]');
    if (!parentTask) return;

    const taskId = Number(parentTask.dataset.taskId);
    taskManager.deleteTask(taskId);
    taskManager.save();
    taskManager.render();
  }
});

taskManager.render();
