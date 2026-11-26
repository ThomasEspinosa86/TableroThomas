const taskManager = new TaskManager();

const taskForm = document.querySelector('#taskForm');
const formAlert = document.querySelector('#formAlert');
const taskList = document.querySelector('#taskList');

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
    formAlert.classList.remove('d-none');
    return;
  }

  formAlert.classList.add('d-none');
  taskManager.addTask(data.name.trim(), data.description.trim(), data.dueDate, data.status);
  taskManager.save();
  taskManager.render();
  taskForm.reset();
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
