const API_BASE_URL = "http://127.0.0.1:8000/api";

const state = {
  devices: [],
  tasks: [],
  filter: "All",
  searchTerm: "",
  loadingDevices: false,
  loadingTasks: false,
};

const summaryCards = document.getElementById("summaryCards");
const deviceTableBody = document.getElementById("deviceTableBody");
const deviceState = document.getElementById("deviceState");
const taskState = document.getElementById("taskState");
const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");
const statusFilter = document.getElementById("statusFilter");
const deviceSearch = document.getElementById("deviceSearch");
const globalMessage = document.getElementById("globalMessage");
const refreshButton = document.getElementById("refreshButton");
const apiStatus = document.getElementById("apiStatus");
const taskFormError = document.getElementById("taskFormError");

function showMessage(message, isError = false) {
  globalMessage.textContent = message;
  globalMessage.classList.remove("hidden", "error");
  if (isError) {
    globalMessage.classList.add("error");
  }
}

function clearMessage() {
  globalMessage.textContent = "";
  globalMessage.classList.add("hidden");
  globalMessage.classList.remove("error");
}

function showTaskFormError(message) {
  taskFormError.textContent = message;
  taskFormError.classList.remove("hidden");
}

function clearTaskFormError() {
  taskFormError.textContent = "";
  taskFormError.classList.add("hidden");
}

function setApiStatus(connected) {
  apiStatus.classList.remove("connected", "disconnected");
  if (connected) {
    apiStatus.textContent = "Backend API: Connected";
    apiStatus.classList.add("connected");
    return;
  }

  apiStatus.textContent = "Backend API: Disconnected";
  apiStatus.classList.add("disconnected");
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorMessage;
    } catch (error) {
      // Ignore JSON parsing errors and keep the default message.
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

function renderSummary() {
  const total = state.devices.length;
  const online = state.devices.filter((device) => device.status === "Online").length;
  const offline = state.devices.filter((device) => device.status === "Offline").length;
  const error = state.devices.filter((device) => device.status === "Error").length;

  const cards = [
    { label: "Total Devices", value: total },
    { label: "Online Devices", value: online },
    { label: "Offline Devices", value: offline },
    { label: "Error Devices", value: error },
  ];

  summaryCards.innerHTML = cards
    .map(
      (card) => `
        <article class="summary-card">
          <h3>${card.label}</h3>
          <strong>${card.value}</strong>
        </article>
      `
    )
    .join("");
}

function getFilteredDevices() {
  const keyword = state.searchTerm.trim().toLowerCase();

  return state.devices.filter((device) => {
    const matchesStatus = state.filter === "All" || device.status === state.filter;
    const matchesSearch =
      !keyword ||
      device.name.toLowerCase().includes(keyword) ||
      device.type.toLowerCase().includes(keyword) ||
      device.location.toLowerCase().includes(keyword);

    return matchesStatus && matchesSearch;
  });
}

function renderDevices() {
  if (state.loadingDevices) {
    deviceState.textContent = "Loading devices...";
    return;
  }

  const filteredDevices = getFilteredDevices();
  deviceState.textContent = filteredDevices.length
    ? `${filteredDevices.length} device(s) found`
    : "No devices match the selected filter.";

  deviceTableBody.innerHTML = filteredDevices
    .map(
      (device) => `
        <tr>
          <td>${device.id}</td>
          <td>${device.name}</td>
          <td>${device.type}</td>
          <td>
            <span class="status-badge status-${device.status.toLowerCase()}">${device.status}</span>
          </td>
          <td>${device.location}</td>
          <td>${formatDate(device.lastSeenAt)}</td>
        </tr>
      `
    )
    .join("");
}

function renderTasks() {
  if (state.loadingTasks) {
    taskState.textContent = "Loading tasks...";
    return;
  }

  taskState.textContent = state.tasks.length ? `${state.tasks.length} task(s)` : "No tasks yet.";

  taskList.innerHTML = state.tasks
    .map(
      (task) => `
        <li class="task-item">
          <div class="task-content">
            <h3>${task.deviceName}</h3>
            <p>${task.description}</p>
            <div class="task-meta">Created: ${formatDate(task.createdAt)}</div>
            ${task.completed ? '<div class="completed-tag">Completed</div>' : ""}
          </div>
          <div class="task-actions">
            ${
              task.completed
                ? ""
                : `<button class="complete-button" data-action="complete" data-id="${task.id}">Complete</button>`
            }
            <button class="delete-button" data-action="delete" data-id="${task.id}">Delete</button>
          </div>
        </li>
      `
    )
    .join("");
}

function formatDate(value) {
  return new Date(value).toLocaleString();
}

async function loadDevices() {
  state.loadingDevices = true;
  renderDevices();

  try {
    state.devices = await fetchJson(`${API_BASE_URL}/devices`);
    setApiStatus(true);
    renderSummary();
    renderDevices();
  } catch (error) {
    setApiStatus(false);
    deviceState.textContent = "Failed to load devices.";
    showMessage(error.message, true);
  } finally {
    state.loadingDevices = false;
    renderDevices();
  }
}

async function loadTasks() {
  state.loadingTasks = true;
  renderTasks();

  try {
    state.tasks = await fetchJson(`${API_BASE_URL}/tasks`);
    setApiStatus(true);
    renderTasks();
  } catch (error) {
    setApiStatus(false);
    taskState.textContent = "Failed to load tasks.";
    showMessage(error.message, true);
  } finally {
    state.loadingTasks = false;
    renderTasks();
  }
}

async function checkApiHealth() {
  try {
    await fetchJson(`${API_BASE_URL}/health`);
    setApiStatus(true);
  } catch (error) {
    setApiStatus(false);
  }
}

function validateTaskForm(payload) {
  if (!payload.deviceName) {
    return "Please enter a device name.";
  }

  if (!payload.description) {
    return "Please enter a task description.";
  }

  return "";
}

async function addTask(event) {
  event.preventDefault();
  clearMessage();
  clearTaskFormError();

  const formData = new FormData(taskForm);
  const payload = {
    deviceName: formData.get("deviceName").trim(),
    description: formData.get("taskDescription").trim(),
  };

  const validationMessage = validateTaskForm(payload);
  if (validationMessage) {
    showTaskFormError(validationMessage);
    return;
  }

  try {
    await fetchJson(`${API_BASE_URL}/tasks`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    taskForm.reset();
    await loadTasks();
    showMessage("Task added successfully.");
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function handleTaskAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const taskId = button.dataset.id;
  const action = button.dataset.action;
  clearMessage();
  clearTaskFormError();

  try {
    if (action === "complete") {
      await fetchJson(`${API_BASE_URL}/tasks/${taskId}/complete`, {
        method: "PUT",
      });
      showMessage("Task marked as completed.");
    }

    if (action === "delete") {
      await fetchJson(`${API_BASE_URL}/tasks/${taskId}`, {
        method: "DELETE",
      });
      showMessage("Task deleted.");
    }

    await loadTasks();
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function refreshAll() {
  clearMessage();
  clearTaskFormError();
  await checkApiHealth();
  await Promise.all([loadDevices(), loadTasks()]);
}

statusFilter.addEventListener("change", (event) => {
  state.filter = event.target.value;
  renderDevices();
});

deviceSearch.addEventListener("input", (event) => {
  state.searchTerm = event.target.value;
  renderDevices();
});

taskForm.addEventListener("submit", addTask);
taskList.addEventListener("click", handleTaskAction);
refreshButton.addEventListener("click", refreshAll);

refreshAll();
