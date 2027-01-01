/* ==========================================================================
   StudyFlow — Student Study Planner
   Pure Vanilla JavaScript (ES6+) with localStorage Persistence
   All user-entered text is rendered safely using createElement & textContent.
   ========================================================================== */

"use strict";

/* ---------- 1. Constants & Storage Keys ---------- */
const STORAGE_KEYS = {
  TASKS: "studyflow_tasks",
  THEME: "studyflow_theme",
  SESSIONS: "studyflow_pomodoro_sessions"
};

const TIMER_DURATIONS = {
  study: 25 * 60, // 25 minutes in seconds
  break: 5 * 60   // 5 minutes in seconds
};

const PRIORITY_ORDER = {
  high: 1,
  medium: 2,
  low: 3
};

const PRIORITY_LABELS = {
  high: "High",
  medium: "Medium",
  low: "Low"
};

const VIEW_TITLES = {
  dashboard: "Dashboard",
  tasks: "My Tasks",
  planner: "Study Planner",
  timer: "Pomodoro Timer"
};

const RING_RADIUS = 96;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/* ---------- 2. Application State ---------- */
let tasks = [];
let completedSessions = 0;
let currentView = "dashboard";
let plannerMode = "daily";
let selectedPlannerDate = getTodayDateString();
let selectedWeekStart = getWeekStartDate(new Date());
let taskIdPendingDelete = null;
let lastFocusedBeforeModal = null;

// Pomodoro timer state
let timerMode = "study";
let timerSecondsLeft = TIMER_DURATIONS.study;
let timerIntervalId = null;
let isTimerRunning = false;
let timerHasStarted = false;

/* ---------- 3. Cached DOM Element References ---------- */
const elements = {};

function cacheDomElements() {
  // Navigation & shell
  elements.sidebar = document.getElementById("sidebar");
  elements.navBackdrop = document.getElementById("nav-backdrop");
  elements.mobileNavOpen = document.getElementById("mobile-nav-open");
  elements.mobileNavClose = document.getElementById("mobile-nav-close");
  elements.navItems = document.querySelectorAll(".nav-item");
  elements.navPendingBadge = document.getElementById("nav-pending-badge");
  elements.pageTitle = document.getElementById("page-title");
  elements.todayDateLabel = document.getElementById("today-date-label");
  elements.sidebarAddTaskBtn = document.getElementById("sidebar-add-task-btn");
  elements.topbarAddTaskBtn = document.getElementById("topbar-add-task-btn");

  // Theme toggles
  elements.sidebarThemeToggle = document.getElementById("sidebar-theme-toggle");
  elements.topbarThemeToggle = document.getElementById("topbar-theme-toggle");
  elements.sidebarThemeLabel = document.getElementById("sidebar-theme-label");

  // View sections
  elements.views = {
    dashboard: document.getElementById("view-dashboard"),
    tasks: document.getElementById("view-tasks"),
    planner: document.getElementById("view-planner"),
    timer: document.getElementById("view-timer")
  };

  // Dashboard elements
  elements.statTotal = document.getElementById("stat-total");
  elements.statCompleted = document.getElementById("stat-completed");
  elements.statPending = document.getElementById("stat-pending");
  elements.statStudyTime = document.getElementById("stat-study-time");
  elements.progressPercentage = document.getElementById("progress-percentage");
  elements.progressSummaryText = document.getElementById("progress-summary-text");
  elements.progressBarTrack = document.getElementById("progress-bar-track");
  elements.progressBarFill = document.getElementById("progress-bar-fill");
  elements.progressCompletedTime = document.getElementById("progress-completed-time");
  elements.progressSessionsCount = document.getElementById("progress-sessions-count");
  elements.dashboardTodayList = document.getElementById("dashboard-today-list");
  elements.subjectBreakdownList = document.getElementById("subject-breakdown-list");
  elements.quickTimerDisplay = document.getElementById("quick-timer-display");
  elements.quickTimerStatus = document.getElementById("quick-timer-status");
  elements.quickTimerToggleBtn = document.getElementById("quick-timer-toggle-btn");

  // Task form elements
  elements.taskFormCard = document.getElementById("task-form-card");
  elements.taskForm = document.getElementById("task-form");
  elements.formHeading = document.getElementById("form-heading");
  elements.formSubheading = document.getElementById("form-subheading");
  elements.editingTaskId = document.getElementById("editing-task-id");
  elements.subjectInput = document.getElementById("task-subject");
  elements.topicInput = document.getElementById("task-topic");
  elements.dateInput = document.getElementById("task-date");
  elements.durationInput = document.getElementById("task-duration");
  elements.priorityInput = document.getElementById("task-priority");
  elements.saveTaskBtn = document.getElementById("save-task-btn");
  elements.resetFormBtn = document.getElementById("reset-form-btn");
  elements.cancelEditBtn = document.getElementById("cancel-edit-btn");

  // Error message elements
  elements.fieldErrors = {
    subject: document.getElementById("subject-error"),
    topic: document.getElementById("topic-error"),
    date: document.getElementById("date-error"),
    duration: document.getElementById("duration-error"),
    priority: document.getElementById("priority-error")
  };

  // Search, filter & list elements
  elements.searchInput = document.getElementById("search-input");
  elements.filterSubject = document.getElementById("filter-subject");
  elements.filterPriority = document.getElementById("filter-priority");
  elements.filterStatus = document.getElementById("filter-status");
  elements.clearFiltersBtn = document.getElementById("clear-filters-btn");
  elements.tasksCountLabel = document.getElementById("tasks-count-label");
  elements.allTasksList = document.getElementById("all-tasks-list");

  // Planner elements
  elements.plannerDailyTab = document.getElementById("planner-daily-tab");
  elements.plannerWeeklyTab = document.getElementById("planner-weekly-tab");
  elements.dailyControls = document.getElementById("daily-controls");
  elements.weeklyControls = document.getElementById("weekly-controls");
  elements.plannerDailyPanel = document.getElementById("planner-daily-panel");
  elements.plannerWeeklyPanel = document.getElementById("planner-weekly-panel");
  elements.prevDayBtn = document.getElementById("prev-day-btn");
  elements.nextDayBtn = document.getElementById("next-day-btn");
  elements.todayDayBtn = document.getElementById("today-day-btn");
  elements.plannerDateInput = document.getElementById("planner-date-input");
  elements.dailyHeading = document.getElementById("daily-heading");
  elements.dailyStatsText = document.getElementById("daily-stats-text");
  elements.dailyTasksList = document.getElementById("daily-tasks-list");
  elements.addForSelectedDayBtn = document.getElementById("add-for-selected-day-btn");
  elements.prevWeekBtn = document.getElementById("prev-week-btn");
  elements.nextWeekBtn = document.getElementById("next-week-btn");
  elements.thisWeekBtn = document.getElementById("this-week-btn");
  elements.weekRangeLabel = document.getElementById("week-range-label");
  elements.weeklyStatsText = document.getElementById("weekly-stats-text");
  elements.weeklyGrid = document.getElementById("weekly-grid");

  // Pomodoro timer elements
  elements.timerModeStudy = document.getElementById("timer-mode-study");
  elements.timerModeBreak = document.getElementById("timer-mode-break");
  elements.timerRingProgress = document.getElementById("timer-ring-progress");
  elements.timerDisplay = document.getElementById("timer-display");
  elements.timerStatusText = document.getElementById("timer-status-text");
  elements.timerStartBtn = document.getElementById("timer-start-btn");
  elements.timerPauseBtn = document.getElementById("timer-pause-btn");
  elements.timerResetBtn = document.getElementById("timer-reset-btn");
  elements.timerTaskSelect = document.getElementById("timer-task-select");
  elements.pomodoroSessionsValue = document.getElementById("pomodoro-sessions-value");
  elements.resetSessionsBtn = document.getElementById("reset-sessions-btn");

  // Sidebar mini timer
  elements.miniTimerCard = document.getElementById("mini-timer-card");
  elements.miniTimerMode = document.getElementById("mini-timer-mode");
  elements.miniTimerTime = document.getElementById("mini-timer-time");
  elements.miniTimerOpenBtn = document.getElementById("mini-timer-open-btn");

  // Delete confirmation modal & toast container
  elements.confirmModal = document.getElementById("confirm-modal");
  elements.confirmModalMessage = document.getElementById("confirm-modal-message");
  elements.confirmCancelBtn = document.getElementById("confirm-cancel-btn");
  elements.confirmDeleteBtn = document.getElementById("confirm-delete-btn");
  elements.toastContainer = document.getElementById("toast-container");
}

/* ---------- 4. Local Date & Formatting Helpers ---------- */

/**
 * Returns today's local date as YYYY-MM-DD (avoids UTC timezone shifts).
 */
function getTodayDateString() {
  return formatDateToInput(new Date());
}

/**
 * Formats a JavaScript Date object into YYYY-MM-DD using local time.
 */
function formatDateToInput(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Safely parses a YYYY-MM-DD string into a local Date object.
 * Returns null if the date string is malformed or invalid (e.g. Feb 31).
 */
function parseDateString(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  if (
    dateObj.getFullYear() !== year ||
    dateObj.getMonth() !== month - 1 ||
    dateObj.getDate() !== day
  ) {
    return null;
  }
  return dateObj;
}

/**
 * Returns a new Date shifted by the given number of days.
 */
function addDays(dateObj, days) {
  const copy = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

/**
 * Returns the Monday starting the week that contains dateObj.
 */
function getWeekStartDate(dateObj) {
  const copy = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const dayIndex = copy.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diffToMonday = dayIndex === 0 ? -6 : 1 - dayIndex;
  copy.setDate(copy.getDate() + diffToMonday);
  return copy;
}

/**
 * Formats YYYY-MM-DD into a human-friendly date label (e.g., "Wed, 31 Dec 2026").
 */
function formatReadableDate(dateStr) {
  const dateObj = parseDateString(dateStr);
  if (!dateObj) return dateStr;
  return dateObj.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

/**
 * Formats minutes cleanly into "45 min" or "1h 30m".
 */
function formatDuration(minutes) {
  const safeMins = Number(minutes) || 0;
  if (safeMins < 60) {
    return `${safeMins} min`;
  }
  const hours = Math.floor(safeMins / 60);
  const remainder = safeMins % 60;
  return remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`;
}

/**
 * Formats seconds into MM:SS for the Pomodoro timer.
 */
function formatSeconds(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
  const secs = String(safeSeconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

/**
 * Generates a unique ID for each new task.
 */
function generateTaskId() {
  return `task-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

/* ---------- 5. Safe SVG Icon Helper (No innerHTML Used) ---------- */
function createSvgIcon(iconName, size = 16) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const shapes = {
    check: [["polyline", { points: "20 6 9 17 4 12" }]],
    calendar: [
      ["rect", { x: "3", y: "4", width: "18", height: "18", rx: "2", ry: "2" }],
      ["line", { x1: "16", y1: "2", x2: "16", y2: "6" }],
      ["line", { x1: "8", y1: "2", x2: "8", y2: "6" }],
      ["line", { x1: "3", y1: "10", x2: "21", y2: "10" }]
    ],
    clock: [
      ["circle", { cx: "12", cy: "12", r: "10" }],
      ["polyline", { points: "12 6 12 12 16 14" }]
    ],
    edit: [
      ["path", { d: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }],
      ["path", { d: "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" }]
    ],
    trash: [
      ["polyline", { points: "3 6 5 6 21 6" }],
      ["path", { d: "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" }],
      ["path", { d: "M10 11v6" }],
      ["path", { d: "M14 11v6" }],
      ["path", { d: "M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" }]
    ],
    book: [
      ["path", { d: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20" }],
      ["path", { d: "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" }]
    ],
    search: [
      ["circle", { cx: "11", cy: "11", r: "8" }],
      ["line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" }]
    ]
  };

  const iconShapes = shapes[iconName] || shapes.book;
  iconShapes.forEach(([tag, attrs]) => {
    const node = document.createElementNS(svgNS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      node.setAttribute(key, value);
    });
    svg.appendChild(node);
  });

  return svg;
}

/* ---------- 6. localStorage Persistence Helpers ---------- */

/**
 * Loads and validates saved tasks from localStorage.
 */
function loadTasksFromStorage() {
  try {
    const rawData = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!rawData) return [];

    const parsed = JSON.parse(rawData);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        id: typeof item.id === "string" && item.id.trim() ? item.id : generateTaskId(),
        subject: typeof item.subject === "string" ? item.subject.trim() : "",
        topic: typeof item.topic === "string" ? item.topic.trim() : "",
        date: parseDateString(item.date) ? item.date : getTodayDateString(),
        duration: Math.min(480, Math.max(5, Number(item.duration) || 30)),
        priority: PRIORITY_ORDER[item.priority] ? item.priority : "medium",
        completed: Boolean(item.completed)
      }))
      .filter((task) => task.subject && task.topic);
  } catch (error) {
    console.warn("Could not read tasks from localStorage:", error);
    return [];
  }
}

/**
 * Saves the current tasks array to localStorage.
 */
function saveTasksToStorage() {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (error) {
    console.warn("Could not save tasks to localStorage:", error);
    showToast("Storage is full or unavailable. Changes may not persist.", "error");
  }
}

/**
 * Loads completed Pomodoro session count from localStorage.
 */
function loadSessionsFromStorage() {
  try {
    const saved = Number(localStorage.getItem(STORAGE_KEYS.SESSIONS));
    return Number.isInteger(saved) && saved >= 0 ? saved : 0;
  } catch (error) {
    return 0;
  }
}

/**
 * Saves completed Pomodoro session count to localStorage.
 */
function saveSessionsToStorage() {
  try {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, String(completedSessions));
  } catch (error) {
    console.warn("Could not save session count:", error);
  }
}

/* ---------- 7. Light & Dark Theme Management ---------- */

/**
 * Loads saved theme preference (defaults to clean light mode).
 */
function loadSavedTheme() {
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    return savedTheme === "dark" ? "dark" : "light";
  } catch (error) {
    return "light";
  }
}

/**
 * Applies the selected theme and updates toggle button states.
 */
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", theme);

  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  elements.sidebarThemeToggle.setAttribute("aria-label", label);
  elements.sidebarThemeToggle.setAttribute("aria-pressed", String(isDark));
  elements.topbarThemeToggle.setAttribute("aria-label", label);
  elements.topbarThemeToggle.setAttribute("aria-pressed", String(isDark));
  elements.sidebarThemeLabel.textContent = isDark ? "Light Mode" : "Dark Mode";

  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (error) {
    console.warn("Could not save theme preference:", error);
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
}

/* ---------- 8. Navigation & Mobile Drawer ---------- */

function switchView(viewName) {
  if (!elements.views[viewName]) return;
  currentView = viewName;

  Object.entries(elements.views).forEach(([name, section]) => {
    const isActive = name === viewName;
    section.hidden = !isActive;
    section.classList.toggle("active", isActive);
  });

  elements.navItems.forEach((btn) => {
    const isActive = btn.dataset.view === viewName;
    btn.classList.toggle("active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  elements.pageTitle.textContent = VIEW_TITLES[viewName];
  closeMobileNav();

  // Keep planner and dashboard freshly synchronized when visited
  if (viewName === "planner") {
    renderPlanner();
  }
}

function openMobileNav() {
  elements.sidebar.classList.add("is-open");
  elements.navBackdrop.hidden = false;
  elements.mobileNavOpen.setAttribute("aria-expanded", "true");
  elements.mobileNavClose.focus();
}

function closeMobileNav() {
  if (!elements.sidebar.classList.contains("is-open")) return;
  elements.sidebar.classList.remove("is-open");
  elements.navBackdrop.hidden = true;
  elements.mobileNavOpen.setAttribute("aria-expanded", "false");
}

function openAddTaskForm(prefillDate) {
  cancelEditMode();
  if (prefillDate && parseDateString(prefillDate)) {
    elements.dateInput.value = prefillDate;
  } else {
    elements.dateInput.value = getTodayDateString();
  }
  switchView("tasks");
  elements.taskFormCard.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => elements.subjectInput.focus(), 120);
}

/* ---------- 9. Toast Notification Helper ---------- */
function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  elements.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
    setTimeout(() => toast.remove(), 220);
  }, 3000);
}

/* ---------- 10. Task Form Validation & CRUD ---------- */

function setFieldError(fieldName, inputElement, message) {
  const errorEl = elements.fieldErrors[fieldName];
  if (!errorEl) return;

  if (message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    inputElement.setAttribute("aria-invalid", "true");
  } else {
    errorEl.textContent = "";
    errorEl.hidden = true;
    inputElement.removeAttribute("aria-invalid");
  }
}

function clearAllFormErrors() {
  setFieldError("subject", elements.subjectInput, "");
  setFieldError("topic", elements.topicInput, "");
  setFieldError("date", elements.dateInput, "");
  setFieldError("duration", elements.durationInput, "");
  setFieldError("priority", elements.priorityInput, "");
}

/**
 * Validates all fields of the add/edit task form.
 * Returns a clean task payload if valid, or null if errors exist.
 */
function validateTaskForm() {
  clearAllFormErrors();

  const subject = elements.subjectInput.value.trim();
  const topic = elements.topicInput.value.trim();
  const date = elements.dateInput.value.trim();
  const durationRaw = elements.durationInput.value.trim();
  const duration = Number(durationRaw);
  const priority = elements.priorityInput.value;

  let firstInvalidInput = null;

  if (!subject) {
    setFieldError("subject", elements.subjectInput, "Please enter a subject name.");
    firstInvalidInput = firstInvalidInput || elements.subjectInput;
  } else if (subject.length < 2) {
    setFieldError("subject", elements.subjectInput, "Subject must be at least 2 characters.");
    firstInvalidInput = firstInvalidInput || elements.subjectInput;
  }

  if (!topic) {
    setFieldError("topic", elements.topicInput, "Please enter the topic you want to study.");
    firstInvalidInput = firstInvalidInput || elements.topicInput;
  } else if (topic.length < 2) {
    setFieldError("topic", elements.topicInput, "Topic must be at least 2 characters.");
    firstInvalidInput = firstInvalidInput || elements.topicInput;
  }

  if (!date || !parseDateString(date)) {
    setFieldError("date", elements.dateInput, "Please select a valid study date.");
    firstInvalidInput = firstInvalidInput || elements.dateInput;
  }

  if (!durationRaw || !Number.isInteger(duration) || duration < 5 || duration > 480) {
    setFieldError(
      "duration",
      elements.durationInput,
      "Enter a whole number between 5 and 480 minutes."
    );
    firstInvalidInput = firstInvalidInput || elements.durationInput;
  }

  if (!PRIORITY_ORDER[priority]) {
    setFieldError("priority", elements.priorityInput, "Please choose a valid priority level.");
    firstInvalidInput = firstInvalidInput || elements.priorityInput;
  }

  if (firstInvalidInput) {
    firstInvalidInput.focus();
    return null;
  }

  return { subject, topic, date, duration, priority };
}

function handleTaskFormSubmit(event) {
  event.preventDefault();

  const validData = validateTaskForm();
  if (!validData) return;

  const editingId = elements.editingTaskId.value;

  if (editingId) {
    const taskIndex = tasks.findIndex((task) => task.id === editingId);
    if (taskIndex !== -1) {
      tasks[taskIndex] = { ...tasks[taskIndex], ...validData };
      saveTasksToStorage();
      cancelEditMode();
      renderAll();
      showToast("Study task updated!", "success");
    }
  } else {
    const newTask = {
      id: generateTaskId(),
      ...validData,
      completed: false
    };
    tasks.push(newTask);
    saveTasksToStorage();
    resetTaskFormFields();
    renderAll();
    showToast("Study task added to your plan!", "success");
  }
}

function resetTaskFormFields() {
  elements.taskForm.reset();
  elements.dateInput.value = getTodayDateString();
  elements.durationInput.value = "45";
  elements.priorityInput.value = "medium";
  clearAllFormErrors();
}

function startEditTask(taskId) {
  const targetTask = tasks.find((task) => task.id === taskId);
  if (!targetTask) return;

  elements.editingTaskId.value = targetTask.id;
  elements.subjectInput.value = targetTask.subject;
  elements.topicInput.value = targetTask.topic;
  elements.dateInput.value = targetTask.date;
  elements.durationInput.value = String(targetTask.duration);
  elements.priorityInput.value = targetTask.priority;

  elements.formHeading.textContent = "Edit Study Task";
  elements.formSubheading.textContent = "Update the details below and save your changes.";
  elements.saveTaskBtn.textContent = "Save Changes";
  elements.cancelEditBtn.hidden = false;
  clearAllFormErrors();

  switchView("tasks");
  elements.taskFormCard.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => elements.subjectInput.focus(), 120);
}

function cancelEditMode() {
  elements.editingTaskId.value = "";
  elements.formHeading.textContent = "Add New Study Task";
  elements.formSubheading.textContent = "Fill in the details below to add a task to your study plan.";
  elements.saveTaskBtn.textContent = "Add Task";
  elements.cancelEditBtn.hidden = true;
  resetTaskFormFields();
}

function toggleTaskCompletion(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  task.completed = !task.completed;
  saveTasksToStorage();
  renderAll();
  showToast(task.completed ? "Task marked as completed!" : "Task marked as pending.", "success");
}

/* ---------- 11. Accessible Delete Confirmation Modal ---------- */
function openDeleteModal(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  taskIdPendingDelete = taskId;
  lastFocusedBeforeModal = document.activeElement;
  elements.confirmModalMessage.textContent =
    `"${task.topic}" (${task.subject}) will be permanently removed from your study planner.`;
  elements.confirmModal.hidden = false;
  elements.confirmCancelBtn.focus();
}

function closeDeleteModal() {
  elements.confirmModal.hidden = true;
  taskIdPendingDelete = null;
  if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
    lastFocusedBeforeModal.focus();
  }
}

function confirmDeleteTask() {
  if (!taskIdPendingDelete) return;

  const deletedId = taskIdPendingDelete;
  tasks = tasks.filter((task) => task.id !== deletedId);

  if (elements.editingTaskId.value === deletedId) {
    cancelEditMode();
  }

  saveTasksToStorage();
  closeDeleteModal();
  renderAll();
  showToast("Study task deleted.", "info");
}

/* ---------- 12. Sample Data Loader (Optional One-Click Demo) ---------- */
function loadSampleTasks() {
  const today = new Date();
  const sampleItems = [
    {
      subject: "Mathematics",
      topic: "Differential Equations — Practice Set 3",
      date: formatDateToInput(today),
      duration: 60,
      priority: "high",
      completed: false
    },
    {
      subject: "Data Structures",
      topic: "Binary Trees & Traversal Algorithms",
      date: formatDateToInput(today),
      duration: 45,
      priority: "medium",
      completed: true
    },
    {
      subject: "Physics",
      topic: "Electromagnetic Waves Revision Notes",
      date: formatDateToInput(addDays(today, 1)),
      duration: 50,
      priority: "medium",
      completed: false
    },
    {
      subject: "Computer Science",
      topic: "SQL Joins & Normalization Exercises",
      date: formatDateToInput(addDays(today, 2)),
      duration: 40,
      priority: "low",
      completed: false
    },
    {
      subject: "Electronics",
      topic: "Op-Amp Circuit Diagram Quiz Prep",
      date: formatDateToInput(addDays(today, 3)),
      duration: 35,
      priority: "high",
      completed: false
    }
  ];

  sampleItems.forEach((item) => {
    tasks.push({ id: generateTaskId(), ...item });
  });

  saveTasksToStorage();
  renderAll();
  showToast("Loaded 5 sample study tasks!", "success");
}

/* ---------- 13. Sorting, Filtering & Subject List ---------- */

/**
 * Sorts pending tasks before completed, then earliest date, then highest priority.
 */
function sortTasks(taskList) {
  return [...taskList].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
  });
}

function getActiveFilterValues() {
  return {
    query: elements.searchInput.value.trim().toLowerCase(),
    subject: elements.filterSubject.value,
    priority: elements.filterPriority.value,
    status: elements.filterStatus.value
  };
}

function hasActiveFilters() {
  const { query, subject, priority, status } = getActiveFilterValues();
  return Boolean(query || subject !== "all" || priority !== "all" || status !== "all");
}

function getFilteredTasks() {
  const { query, subject, priority, status } = getActiveFilterValues();

  const filtered = tasks.filter((task) => {
    const matchesQuery =
      !query ||
      task.subject.toLowerCase().includes(query) ||
      task.topic.toLowerCase().includes(query);

    const matchesSubject = subject === "all" || task.subject === subject;
    const matchesPriority = priority === "all" || task.priority === priority;
    const matchesStatus =
      status === "all" ||
      (status === "completed" && task.completed) ||
      (status === "pending" && !task.completed);

    return matchesQuery && matchesSubject && matchesPriority && matchesStatus;
  });

  return sortTasks(filtered);
}

/**
 * Rebuilds the Subject filter dropdown from saved tasks while preserving selection.
 */
function populateSubjectFilter() {
  const previousValue = elements.filterSubject.value;
  const uniqueSubjects = Array.from(new Set(tasks.map((task) => task.subject))).sort((a, b) =>
    a.localeCompare(b)
  );

  elements.filterSubject.textContent = "";
  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All Subjects";
  elements.filterSubject.appendChild(allOption);

  uniqueSubjects.forEach((subject) => {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    elements.filterSubject.appendChild(option);
  });

  elements.filterSubject.value = uniqueSubjects.includes(previousValue) ? previousValue : "all";
}

function resetAllFilters() {
  elements.searchInput.value = "";
  elements.filterSubject.value = "all";
  elements.filterPriority.value = "all";
  elements.filterStatus.value = "all";
  renderTaskList();
}

/* ---------- 14. Reusable UI Builders (Safe DOM Creation) ---------- */

/**
 * Builds a single task card element safely using textContent.
 */
function createTaskCardElement(task) {
  const todayStr = getTodayDateString();
  const isOverdue = !task.completed && task.date < todayStr;
  const isToday = task.date === todayStr;

  const card = document.createElement("article");
  card.className = task.completed ? "task-item completed" : "task-item";

  // Left main area (complete toggle + text details)
  const main = document.createElement("div");
  main.className = "task-main";

  const checkBtn = document.createElement("button");
  checkBtn.type = "button";
  checkBtn.className = task.completed ? "task-check-btn checked" : "task-check-btn";
  checkBtn.setAttribute(
    "aria-label",
    task.completed ? `Mark "${task.topic}" as pending` : `Mark "${task.topic}" as completed`
  );
  checkBtn.setAttribute("aria-pressed", String(task.completed));
  if (task.completed) {
    checkBtn.appendChild(createSvgIcon("check", 14));
  }
  checkBtn.addEventListener("click", () => toggleTaskCompletion(task.id));

  const content = document.createElement("div");
  content.className = "task-content";

  const titleRow = document.createElement("div");
  titleRow.className = "task-title-row";

  const topicEl = document.createElement("h3");
  topicEl.className = "task-topic";
  topicEl.textContent = task.topic;

  const subjectBadge = document.createElement("span");
  subjectBadge.className = "badge badge-subject";
  subjectBadge.textContent = task.subject;

  const priorityBadge = document.createElement("span");
  priorityBadge.className = `badge badge-${task.priority}`;
  priorityBadge.textContent = PRIORITY_LABELS[task.priority];

  titleRow.append(topicEl, subjectBadge, priorityBadge);

  const metaRow = document.createElement("div");
  metaRow.className = "task-meta";

  const dateMeta = document.createElement("span");
  dateMeta.className = "meta-item";
  if (isOverdue) dateMeta.classList.add("meta-overdue");
  else if (isToday && !task.completed) dateMeta.classList.add("meta-today");
  dateMeta.appendChild(createSvgIcon("calendar", 13));
  const dateText = document.createElement("span");
  if (isToday) {
    dateText.textContent = `Today (${formatReadableDate(task.date)})`;
  } else if (isOverdue) {
    dateText.textContent = `Overdue: ${formatReadableDate(task.date)}`;
  } else {
    dateText.textContent = formatReadableDate(task.date);
  }
  dateMeta.appendChild(dateText);

  const durationMeta = document.createElement("span");
  durationMeta.className = "meta-item";
  durationMeta.appendChild(createSvgIcon("clock", 13));
  const durationText = document.createElement("span");
  durationText.textContent = formatDuration(task.duration);
  durationMeta.appendChild(durationText);

  metaRow.append(dateMeta, durationMeta);
  content.append(titleRow, metaRow);
  main.append(checkBtn, content);

  // Right action buttons (Edit & Delete)
  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "icon-btn";
  editBtn.setAttribute("aria-label", `Edit "${task.topic}"`);
  editBtn.title = "Edit task";
  editBtn.appendChild(createSvgIcon("edit", 16));
  editBtn.addEventListener("click", () => startEditTask(task.id));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "icon-btn icon-btn-danger";
  deleteBtn.setAttribute("aria-label", `Delete "${task.topic}"`);
  deleteBtn.title = "Delete task";
  deleteBtn.appendChild(createSvgIcon("trash", 16));
  deleteBtn.addEventListener("click", () => openDeleteModal(task.id));

  actions.append(editBtn, deleteBtn);
  card.append(main, actions);

  return card;
}

/**
 * Builds a clean empty-state panel with optional action buttons.
 */
function createEmptyStateElement({ icon = "book", title, message, actions = [] }) {
  const box = document.createElement("div");
  box.className = "empty-state";

  const iconWrap = document.createElement("div");
  iconWrap.className = "empty-state-icon";
  iconWrap.appendChild(createSvgIcon(icon, 22));

  const heading = document.createElement("h3");
  heading.textContent = title;

  const text = document.createElement("p");
  text.textContent = message;

  box.append(iconWrap, heading, text);

  if (actions.length > 0) {
    const actionsRow = document.createElement("div");
    actionsRow.className = "empty-state-actions";

    actions.forEach(({ label, className, onClick }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = className || "btn btn-primary btn-sm";
      button.textContent = label;
      button.addEventListener("click", onClick);
      actionsRow.appendChild(button);
    });

    box.appendChild(actionsRow);
  }

  return box;
}

/* ---------- 15. Render Functions ---------- */

function renderAll() {
  populateSubjectFilter();
  updateNavBadge();
  renderDashboard();
  renderTaskList();
  renderPlanner();
  updateTimerTaskOptions();
  updateTimerDisplay();
}

function updateNavBadge() {
  const pendingCount = tasks.filter((task) => !task.completed).length;
  elements.navPendingBadge.textContent = String(pendingCount);
}

function renderDashboard() {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = totalCount - completedCount;

  const totalMinutes = tasks.reduce((sum, task) => sum + task.duration, 0);
  const completedMinutes = tasks
    .filter((task) => task.completed)
    .reduce((sum, task) => sum + task.duration, 0);

  // Guard against division by zero when there are no tasks
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  elements.statTotal.textContent = String(totalCount);
  elements.statCompleted.textContent = String(completedCount);
  elements.statPending.textContent = String(pendingCount);
  elements.statStudyTime.textContent = formatDuration(totalMinutes);

  elements.progressPercentage.textContent = `${percent}%`;
  elements.progressBarFill.style.width = `${percent}%`;
  elements.progressBarTrack.setAttribute("aria-valuenow", String(percent));

  if (totalCount === 0) {
    elements.progressSummaryText.textContent = "Add study tasks to start tracking your progress.";
  } else if (completedCount === totalCount) {
    elements.progressSummaryText.textContent =
      `Awesome job! All ${totalCount} study tasks are completed.`;
  } else {
    elements.progressSummaryText.textContent =
      `${completedCount} of ${totalCount} study tasks completed — keep going!`;
  }

  elements.progressCompletedTime.textContent =
    `${formatDuration(completedMinutes)} of ${formatDuration(totalMinutes)} completed`;
  elements.progressSessionsCount.textContent =
    `${completedSessions} Pomodoro ${completedSessions === 1 ? "session" : "sessions"} done`;

  // Render Today's tasks preview
  const todayStr = getTodayDateString();
  const todayTasks = sortTasks(tasks.filter((task) => task.date === todayStr));
  elements.dashboardTodayList.textContent = "";

  if (todayTasks.length === 0) {
    const emptyActions = [
      {
        label: "+ Add Today's Task",
        className: "btn btn-primary btn-sm",
        onClick: () => openAddTaskForm(todayStr)
      }
    ];
    if (tasks.length === 0) {
      emptyActions.push({
        label: "Load Sample Tasks",
        className: "btn btn-soft btn-sm",
        onClick: loadSampleTasks
      });
    }

    elements.dashboardTodayList.appendChild(
      createEmptyStateElement({
        icon: "calendar",
        title: "No study tasks scheduled for today",
        message: "Add a task for today or load sample tasks to explore StudyFlow right away.",
        actions: emptyActions
      })
    );
  } else {
    todayTasks.forEach((task) => {
      elements.dashboardTodayList.appendChild(createTaskCardElement(task));
    });
  }

  // Render Subject Breakdown bars
  elements.subjectBreakdownList.textContent = "";
  if (tasks.length === 0) {
    elements.subjectBreakdownList.appendChild(
      createEmptyStateElement({
        icon: "book",
        title: "No subjects yet",
        message: "Your subject-wise completion bars will appear once you add study tasks."
      })
    );
    return;
  }

  const subjectMap = new Map();
  tasks.forEach((task) => {
    const current = subjectMap.get(task.subject) || { total: 0, completed: 0 };
    current.total += 1;
    if (task.completed) current.completed += 1;
    subjectMap.set(task.subject, current);
  });

  Array.from(subjectMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([subject, stats]) => {
      const subjectPercent = Math.round((stats.completed / stats.total) * 100);

      const row = document.createElement("div");
      row.className = "subject-row";

      const top = document.createElement("div");
      top.className = "subject-row-top";

      const nameEl = document.createElement("span");
      nameEl.className = "subject-name";
      nameEl.textContent = subject;

      const countEl = document.createElement("span");
      countEl.className = "subject-count";
      countEl.textContent = `${stats.completed}/${stats.total} (${subjectPercent}%)`;

      const track = document.createElement("div");
      track.className = "subject-bar-track";

      const fill = document.createElement("div");
      fill.className = "subject-bar-fill";
      fill.style.width = `${subjectPercent}%`;

      top.append(nameEl, countEl);
      track.appendChild(fill);
      row.append(top, track);
      elements.subjectBreakdownList.appendChild(row);
    });
}

function renderTaskList() {
  const filteredTasks = getFilteredTasks();
  const filteringActive = hasActiveFilters();

  elements.clearFiltersBtn.hidden = !filteringActive;
  elements.tasksCountLabel.textContent =
    `Showing ${filteredTasks.length} of ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

  elements.allTasksList.textContent = "";

  if (tasks.length === 0) {
    elements.allTasksList.appendChild(
      createEmptyStateElement({
        icon: "book",
        title: "Your study list is empty",
        message: "Use the form above to add your first study task, or load sample tasks to test features.",
        actions: [
          {
            label: "Load Sample Tasks",
            className: "btn btn-soft btn-sm",
            onClick: loadSampleTasks
          }
        ]
      })
    );
    return;
  }

  if (filteredTasks.length === 0) {
    elements.allTasksList.appendChild(
      createEmptyStateElement({
        icon: "search",
        title: "No matching study tasks",
        message: "Try adjusting your search keywords or clearing your subject, priority, and status filters.",
        actions: [
          {
            label: "Clear Filters",
            className: "btn btn-soft btn-sm",
            onClick: resetAllFilters
          }
        ]
      })
    );
    return;
  }

  filteredTasks.forEach((task) => {
    elements.allTasksList.appendChild(createTaskCardElement(task));
  });
}

/* ---------- 16. Daily & Weekly Planner ---------- */

function setPlannerMode(mode) {
  plannerMode = mode;
  const isDaily = mode === "daily";

  elements.plannerDailyTab.classList.toggle("active", isDaily);
  elements.plannerDailyTab.setAttribute("aria-selected", String(isDaily));
  elements.plannerWeeklyTab.classList.toggle("active", !isDaily);
  elements.plannerWeeklyTab.setAttribute("aria-selected", String(!isDaily));

  elements.dailyControls.hidden = !isDaily;
  elements.weeklyControls.hidden = isDaily;
  elements.plannerDailyPanel.hidden = !isDaily;
  elements.plannerWeeklyPanel.hidden = isDaily;

  renderPlanner();
}

function renderPlanner() {
  if (plannerMode === "daily") {
    renderDailyPlanner();
  } else {
    renderWeeklyPlanner();
  }
}

function renderDailyPlanner() {
  elements.plannerDateInput.value = selectedPlannerDate;
  const todayStr = getTodayDateString();

  elements.dailyHeading.textContent =
    selectedPlannerDate === todayStr
      ? `Today — ${formatReadableDate(selectedPlannerDate)}`
      : formatReadableDate(selectedPlannerDate);

  const dayTasks = sortTasks(tasks.filter((task) => task.date === selectedPlannerDate));
  const totalMinutes = dayTasks.reduce((sum, task) => sum + task.duration, 0);
  const completedCount = dayTasks.filter((task) => task.completed).length;

  elements.dailyStatsText.textContent =
    `${dayTasks.length} ${dayTasks.length === 1 ? "task" : "tasks"} • ` +
    `${completedCount} completed • ${formatDuration(totalMinutes)} planned`;

  elements.dailyTasksList.textContent = "";

  if (dayTasks.length === 0) {
    elements.dailyTasksList.appendChild(
      createEmptyStateElement({
        icon: "calendar",
        title: "Nothing planned for this day",
        message: "Schedule a study session for this date to stay on top of your coursework.",
        actions: [
          {
            label: "+ Add Task for This Day",
            className: "btn btn-primary btn-sm",
            onClick: () => openAddTaskForm(selectedPlannerDate)
          }
        ]
      })
    );
    return;
  }

  dayTasks.forEach((task) => {
    elements.dailyTasksList.appendChild(createTaskCardElement(task));
  });
}

function renderWeeklyPlanner() {
  const weekEnd = addDays(selectedWeekStart, 6);
  const todayStr = getTodayDateString();

  const startLabel = selectedWeekStart.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  const endLabel = weekEnd.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
  elements.weekRangeLabel.textContent = `${startLabel} – ${endLabel}`;

  let totalWeekTasks = 0;
  let totalWeekMinutes = 0;

  elements.weeklyGrid.textContent = "";

  for (let i = 0; i < 7; i++) {
    const dayObj = addDays(selectedWeekStart, i);
    const dayStr = formatDateToInput(dayObj);
    const dayTasks = sortTasks(tasks.filter((task) => task.date === dayStr));
    const dayMinutes = dayTasks.reduce((sum, task) => sum + task.duration, 0);

    totalWeekTasks += dayTasks.length;
    totalWeekMinutes += dayMinutes;

    const column = document.createElement("div");
    column.className = dayStr === todayStr ? "day-column is-today" : "day-column";

    const header = document.createElement("div");
    header.className = "day-column-header";

    const nameWrap = document.createElement("div");
    const dayName = document.createElement("div");
    dayName.className = "day-column-name";
    dayName.textContent = dayObj.toLocaleDateString(undefined, { weekday: "short" });

    const dayNumber = document.createElement("div");
    dayNumber.className = "day-column-date";
    dayNumber.textContent = dayObj.toLocaleDateString(undefined, { day: "numeric", month: "short" });
    nameWrap.append(dayName, dayNumber);

    const minsLabel = document.createElement("span");
    minsLabel.className = "day-column-mins";
    minsLabel.textContent = dayMinutes > 0 ? formatDuration(dayMinutes) : "0m";

    header.append(nameWrap, minsLabel);

    const list = document.createElement("div");
    list.className = "day-task-list";

    if (dayTasks.length === 0) {
      const emptyLabel = document.createElement("p");
      emptyLabel.className = "day-empty-label";
      emptyLabel.textContent = "No tasks";
      list.appendChild(emptyLabel);
    } else {
      dayTasks.forEach((task) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `day-task-chip priority-${task.priority}${task.completed ? " completed" : ""}`;
        chip.title = "Click to edit this study task";
        chip.addEventListener("click", () => startEditTask(task.id));

        const chipTopic = document.createElement("span");
        chipTopic.className = "day-chip-topic";
        chipTopic.textContent = task.topic;

        const chipMeta = document.createElement("span");
        chipMeta.className = "day-chip-meta";
        chipMeta.textContent = `${task.subject} • ${formatDuration(task.duration)}`;

        chip.append(chipTopic, chipMeta);
        list.appendChild(chip);
      });
    }

    column.append(header, list);
    elements.weeklyGrid.appendChild(column);
  }

  elements.weeklyStatsText.textContent =
    `${totalWeekTasks} ${totalWeekTasks === 1 ? "task" : "tasks"} • ` +
    `${formatDuration(totalWeekMinutes)} planned this week`;
}

/* ---------- 17. Pomodoro Timer Logic ---------- */

function updateTimerTaskOptions() {
  const previousId = elements.timerTaskSelect.value;
  const pendingTasks = sortTasks(tasks.filter((task) => !task.completed));

  elements.timerTaskSelect.textContent = "";
  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "General study session";
  elements.timerTaskSelect.appendChild(defaultOption);

  pendingTasks.forEach((task) => {
    const option = document.createElement("option");
    option.value = task.id;
    option.textContent = `${task.subject} — ${task.topic}`;
    elements.timerTaskSelect.appendChild(option);
  });

  const stillExists = pendingTasks.some((task) => task.id === previousId);
  elements.timerTaskSelect.value = stillExists ? previousId : "";
}

function setTimerMode(mode, shouldNotify = false) {
  pauseTimer(false);
  timerMode = mode === "break" ? "break" : "study";
  timerSecondsLeft = TIMER_DURATIONS[timerMode];
  timerHasStarted = false;

  const isBreak = timerMode === "break";
  elements.timerModeStudy.classList.toggle("active", !isBreak);
  elements.timerModeStudy.setAttribute("aria-pressed", String(!isBreak));
  elements.timerModeBreak.classList.toggle("active", isBreak);
  elements.timerModeBreak.setAttribute("aria-pressed", String(isBreak));
  elements.timerRingProgress.classList.toggle("is-break", isBreak);

  updateTimerDisplay();
  if (shouldNotify) {
    showToast(isBreak ? "Break mode set (5 min)." : "Study mode set (25 min).", "info");
  }
}

function startTimer() {
  if (isTimerRunning) return;

  isTimerRunning = true;
  timerHasStarted = true;
  elements.timerStartBtn.disabled = true;
  elements.timerPauseBtn.disabled = false;

  // Clear any leftover interval defensively before starting a new one
  clearInterval(timerIntervalId);
  timerIntervalId = setInterval(() => {
    timerSecondsLeft -= 1;
    if (timerSecondsLeft <= 0) {
      timerSecondsLeft = 0;
      handleTimerComplete();
    } else {
      updateTimerDisplay();
    }
  }, 1000);

  updateTimerDisplay();
}

function pauseTimer(updateUi = true) {
  clearInterval(timerIntervalId);
  timerIntervalId = null;
  isTimerRunning = false;
  elements.timerStartBtn.disabled = false;
  elements.timerPauseBtn.disabled = true;

  if (updateUi) {
    updateTimerDisplay();
  }
}

function resetTimer() {
  pauseTimer(false);
  timerSecondsLeft = TIMER_DURATIONS[timerMode];
  timerHasStarted = false;
  updateTimerDisplay();
}

function toggleTimerQuick() {
  if (isTimerRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

/**
 * Plays a gentle short beep using Web Audio API (safely ignored if unavailable).
 */
function playCompletionSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const context = new AudioCtx();
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    gainNode.gain.setValueAtTime(0.08, context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.45);
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.45);
  } catch (error) {
    // Ignore audio errors when browser blocks autoplay audio
  }
}

function handleTimerComplete() {
  pauseTimer(false);
  playCompletionSound();

  if (timerMode === "study") {
    completedSessions += 1;
    saveSessionsToStorage();
    showToast("Study session complete! Time for a 5-minute break.", "success");
    setTimerMode("break", false);
    renderDashboard();
  } else {
    showToast("Break finished! Ready for another 25-minute study session.", "info");
    setTimerMode("study", false);
  }
}

function updateTimerDisplay() {
  const formatted = formatSeconds(timerSecondsLeft);
  const totalDuration = TIMER_DURATIONS[timerMode];
  const elapsedFraction = 1 - timerSecondsLeft / totalDuration;
  // Ring starts full at 25:00 / 05:00 and smoothly shrinks as time counts down
  const strokeOffset = RING_CIRCUMFERENCE * elapsedFraction;

  elements.timerDisplay.textContent = formatted;
  elements.quickTimerDisplay.textContent = formatted;
  elements.miniTimerTime.textContent = formatted;
  elements.pomodoroSessionsValue.textContent = String(completedSessions);

  elements.timerRingProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);
  elements.timerRingProgress.style.strokeDashoffset = String(strokeOffset);

  const isPausedMidSession =
    !isTimerRunning && timerHasStarted && timerSecondsLeft < totalDuration;
  const modeLabel = timerMode === "study" ? "Study Session" : "Short Break";
  elements.miniTimerMode.textContent = isTimerRunning ? modeLabel : `${modeLabel} (Paused)`;

  if (isTimerRunning) {
    elements.timerStatusText.textContent =
      timerMode === "study" ? "Focus session running..." : "Break in progress...";
    elements.quickTimerStatus.textContent = `${modeLabel} running`;
    elements.quickTimerToggleBtn.textContent = "Pause";
    elements.timerStartBtn.textContent = "Running";
    document.title = `${formatted} • StudyFlow`;
  } else if (isPausedMidSession) {
    elements.timerStatusText.textContent = "Paused";
    elements.quickTimerStatus.textContent = `${modeLabel} paused`;
    elements.quickTimerToggleBtn.textContent = "Resume";
    elements.timerStartBtn.textContent = "Resume";
    document.title = "StudyFlow — Student Study Planner";
  } else {
    elements.timerStatusText.textContent =
      timerMode === "study" ? "Ready to study" : "Ready for a short break";
    elements.quickTimerStatus.textContent = "25-minute study • 5-minute break";
    elements.quickTimerToggleBtn.textContent = "Start";
    elements.timerStartBtn.textContent = "Start";
    document.title = "StudyFlow — Student Study Planner";
  }

  // Show sidebar mini timer only while actively running or paused mid-session
  elements.miniTimerCard.hidden = !isTimerRunning && !isPausedMidSession;
}

/* ---------- 18. Event Listeners Registration ---------- */
function bindEventListeners() {
  // Navigation buttons
  elements.navItems.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  // Brand logo link returns to dashboard
  document.querySelectorAll("[data-nav-target]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      switchView(el.dataset.navTarget);
    });
  });

  // Quick navigation buttons inside cards
  document.querySelectorAll("[data-go-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.goView));
  });

  // Mobile menu drawer
  elements.mobileNavOpen.addEventListener("click", openMobileNav);
  elements.mobileNavClose.addEventListener("click", closeMobileNav);
  elements.navBackdrop.addEventListener("click", closeMobileNav);

  // Add Task CTA buttons
  elements.sidebarAddTaskBtn.addEventListener("click", () => openAddTaskForm());
  elements.topbarAddTaskBtn.addEventListener("click", () => openAddTaskForm());
  elements.addForSelectedDayBtn.addEventListener("click", () =>
    openAddTaskForm(selectedPlannerDate)
  );

  // Theme switches
  elements.sidebarThemeToggle.addEventListener("click", toggleTheme);
  elements.topbarThemeToggle.addEventListener("click", toggleTheme);

  // Form submit, reset & cancel edit
  elements.taskForm.addEventListener("submit", handleTaskFormSubmit);
  elements.resetFormBtn.addEventListener("click", resetTaskFormFields);
  elements.cancelEditBtn.addEventListener("click", cancelEditMode);

  // Clear field errors immediately as the user edits
  elements.subjectInput.addEventListener("input", () =>
    setFieldError("subject", elements.subjectInput, "")
  );
  elements.topicInput.addEventListener("input", () =>
    setFieldError("topic", elements.topicInput, "")
  );
  elements.dateInput.addEventListener("input", () =>
    setFieldError("date", elements.dateInput, "")
  );
  elements.durationInput.addEventListener("input", () =>
    setFieldError("duration", elements.durationInput, "")
  );
  elements.priorityInput.addEventListener("change", () =>
    setFieldError("priority", elements.priorityInput, "")
  );

  // Search and filters
  elements.searchInput.addEventListener("input", renderTaskList);
  elements.filterSubject.addEventListener("change", renderTaskList);
  elements.filterPriority.addEventListener("change", renderTaskList);
  elements.filterStatus.addEventListener("change", renderTaskList);
  elements.clearFiltersBtn.addEventListener("click", resetAllFilters);

  // Planner mode & navigation
  elements.plannerDailyTab.addEventListener("click", () => setPlannerMode("daily"));
  elements.plannerWeeklyTab.addEventListener("click", () => setPlannerMode("weekly"));

  elements.plannerDateInput.addEventListener("change", () => {
    if (parseDateString(elements.plannerDateInput.value)) {
      selectedPlannerDate = elements.plannerDateInput.value;
      renderDailyPlanner();
    }
  });

  elements.prevDayBtn.addEventListener("click", () => {
    const current = parseDateString(selectedPlannerDate) || new Date();
    selectedPlannerDate = formatDateToInput(addDays(current, -1));
    renderDailyPlanner();
  });

  elements.nextDayBtn.addEventListener("click", () => {
    const current = parseDateString(selectedPlannerDate) || new Date();
    selectedPlannerDate = formatDateToInput(addDays(current, 1));
    renderDailyPlanner();
  });

  elements.todayDayBtn.addEventListener("click", () => {
    selectedPlannerDate = getTodayDateString();
    renderDailyPlanner();
  });

  elements.prevWeekBtn.addEventListener("click", () => {
    selectedWeekStart = addDays(selectedWeekStart, -7);
    renderWeeklyPlanner();
  });

  elements.nextWeekBtn.addEventListener("click", () => {
    selectedWeekStart = addDays(selectedWeekStart, 7);
    renderWeeklyPlanner();
  });

  elements.thisWeekBtn.addEventListener("click", () => {
    selectedWeekStart = getWeekStartDate(new Date());
    renderWeeklyPlanner();
  });

  // Pomodoro timer controls
  elements.timerModeStudy.addEventListener("click", () => setTimerMode("study", true));
  elements.timerModeBreak.addEventListener("click", () => setTimerMode("break", true));
  elements.timerStartBtn.addEventListener("click", startTimer);
  elements.timerPauseBtn.addEventListener("click", () => pauseTimer());
  elements.timerResetBtn.addEventListener("click", resetTimer);
  elements.quickTimerToggleBtn.addEventListener("click", toggleTimerQuick);
  elements.miniTimerOpenBtn.addEventListener("click", () => switchView("timer"));

  elements.resetSessionsBtn.addEventListener("click", () => {
    completedSessions = 0;
    saveSessionsToStorage();
    renderDashboard();
    updateTimerDisplay();
    showToast("Completed session counter reset.", "info");
  });

  // Delete confirmation modal
  elements.confirmCancelBtn.addEventListener("click", closeDeleteModal);
  elements.confirmDeleteBtn.addEventListener("click", confirmDeleteTask);
  elements.confirmModal.addEventListener("click", (event) => {
    if (event.target === elements.confirmModal) {
      closeDeleteModal();
    }
  });

  // Close drawer or modal on Escape key for better keyboard accessibility
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!elements.confirmModal.hidden) {
        closeDeleteModal();
      } else if (elements.sidebar.classList.contains("is-open")) {
        closeMobileNav();
      }
    }
  });
}

/* ---------- 19. Application Initialization ---------- */
function initializeApp() {
  cacheDomElements();

  // Display today's full readable date in the header
  elements.todayDateLabel.textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  // Initialize saved theme, tasks, and Pomodoro session count
  applyTheme(loadSavedTheme());
  tasks = loadTasksFromStorage();
  completedSessions = loadSessionsFromStorage();

  // Set default date in form & planner
  elements.dateInput.value = getTodayDateString();
  elements.plannerDateInput.value = selectedPlannerDate;

  bindEventListeners();
  renderAll();
}

document.addEventListener("DOMContentLoaded", initializeApp);
