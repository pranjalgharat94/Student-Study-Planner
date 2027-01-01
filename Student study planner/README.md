# StudyFlow — Student Study Planner

**StudyFlow** is a clean, beginner-friendly Student Study Planner website built strictly with **HTML5**, **CSS3**, and **vanilla JavaScript**. It requires no frameworks, no Node.js packages, and no internet connection — everything runs directly in the browser and persists using `localStorage`.

This project is designed to be practical for everyday college study planning and easy to read and explain during an engineering project viva.

---

## Project Objectives

1. Help students organize daily and weekly study tasks by subject, topic, date, duration, and priority.
2. Provide instant visual feedback on study progress using summary cards, a progress bar, and subject-wise completion bars.
3. Encourage focused study sessions with a built-in **Pomodoro Timer** (25-minute study / 5-minute break).
4. Demonstrate core front-end engineering fundamentals cleanly:
   - Semantic HTML5 and accessibility (`aria-*`, keyboard navigation, skip links)
   - Responsive CSS3 layout with CSS variables for light and dark themes
   - Modular vanilla JavaScript with safe DOM manipulation and `localStorage` persistence
   - Client-side form validation and helpful empty-state handling

---

## Features

1. **Dashboard Overview** — Displays total tasks, completed tasks, pending tasks, total planned study time, today's schedule, subject-wise progress bars, and a quick focus timer widget.
2. **Add Study Tasks** — Create tasks with **Subject** (with quick suggestions via `<datalist>`), **Topic**, **Date**, **Study Duration** (5–480 minutes), and **Priority** (`High`, `Medium`, `Low`).
3. **Edit, Delete & Complete Tasks** — Toggle completion with one click, edit any task directly inside the form, and delete safely through an accessible confirmation modal.
4. **Daily & Weekly Study Planner** — Switch between a focused **Daily View** (with previous/next day and Today controls) and a 7-day **Weekly View** (Mon–Sun) highlighting the current day and daily study minutes.
5. **Search & Multi-Filter** — Search by subject or topic keyword and combine filters for **Subject** (auto-populated from saved tasks), **Priority**, and **Status** (All / Pending / Completed).
6. **Study Progress Tracking** — Live completion percentage and animated progress bar (safely showing `0%` when there are no tasks).
7. **Pomodoro Timer** — Circular SVG progress ring with **25-minute Study** and **5-minute Break** modes, Start/Resume, Pause, and Reset controls, optional task selection, live mini-timer card in the sidebar, and persisted completed session counter.
8. **Browser `localStorage` Persistence** — Saves study tasks, completed Pomodoro sessions, and light/dark theme preference automatically across page reloads.
9. **Light & Dark Mode** — Crisp white-and-indigo light theme by default, plus a high-contrast dark theme toggle available on desktop and mobile.
10. **Responsive Navigation** — Sticky left sidebar on desktop and a slide-in accessible hamburger drawer on tablets and phones.
11. **Validation & Empty States** — Custom inline validation messages for invalid or missing form entries, plus helpful empty states for no tasks, no matching filters, and unscheduled days (including a one-click **Load Sample Tasks** option).

---

## Technologies Used

| Technology | Purpose |
| --- | --- |
| **HTML5** | Semantic structure (`<aside>`, `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`), forms, `<datalist>`, and ARIA accessibility attributes |
| **CSS3** | CSS custom properties (variables) for theming, Flexbox & CSS Grid layouts, responsive media queries, SVG ring styling, and subtle keyframe animations |
| **Vanilla JavaScript (ES6+)** | Application state, DOM rendering, event handling, form validation, filtering/sorting, date utilities, Pomodoro countdown, and `localStorage` persistence |
| **Inline SVG** | Crisp icons and circular progress ring with zero external dependencies |

No React, Node.js, Bootstrap, Tailwind CSS, or third-party libraries are used.

---

## File Structure

```text
Student study planner/
├── index.html   # Semantic HTML5 layout for all 4 views, modal, and toast container
├── style.css    # Light/dark theme tokens, responsive layouts, cards, and animations
├── script.js    # Modular vanilla JavaScript for tasks, planner, timer, and storage
└── README.md    # Project documentation and viva reference guide
```

---

## Website Workflow

```mermaid
flowchart TD
    A["Page Loads (DOMContentLoaded)"] --> B["initializeApp()"]
    B --> C["Load theme, tasks & Pomodoro sessions from localStorage"]
    C --> D["renderAll()"]
    D --> E["Dashboard (stats, progress bar, today's tasks, subject bars)"]
    D --> F["My Tasks (form, search, filters, task cards)"]
    D --> G["Study Planner (daily / weekly schedule)"]
    D --> H["Pomodoro Timer (25m study / 5m break ring)"]
    F -->|"Add / Edit / Toggle / Delete"| I["Update tasks array"]
    I --> J["saveTasksToStorage()"]
    J --> D
    H -->|"Timer completes"| K["Increment sessions & save"]
    K --> D
```

1. When the page finishes loading, `initializeApp()` caches DOM references, applies the saved theme, reads saved tasks and completed Pomodoro session counts from `localStorage`, sets default dates to today, binds event listeners, and calls `renderAll()`.
2. Whenever the user adds, edits, completes, or deletes a task, the `tasks` array is updated, saved back to `localStorage`, and all views (`Dashboard`, `My Tasks`, `Study Planner`, and the Pomodoro task dropdown) stay synchronized via `renderAll()`.
3. Switching themes writes `data-theme="dark"` or `data-theme="light"` to `<html>` and stores the preference in `localStorage`.
4. Running the Pomodoro timer counts down once per second using `setInterval`, updates the circular SVG ring, the dashboard quick timer, and the sidebar mini timer, and switches automatically between Study and Break when a session finishes.

---

## How to Run the Project

### Option 1: Open Directly in a Browser (Simplest)
1. Download or navigate to the `Student study planner` folder.
2. Double-click `index.html` to open it in Chrome, Edge, Firefox, or Safari.

### Option 2: Run with a Local Web Server (Optional)
- **VS Code Live Server:** Open the folder in VS Code, right-click `index.html`, and select **Open with Live Server**.
- **Python Built-in Server (if Python is installed):**
  ```bash
  cd "d:\Student study planner"
  python -m http.server 5500
  ```
  Then open `http://localhost:5500` in your browser.

---

## How Major JavaScript Functions Work

| Function | Responsibility |
| --- | --- |
| `initializeApp()` | Entry point run on `DOMContentLoaded`. Caches DOM elements, loads saved theme/tasks/sessions, sets today's date in inputs, attaches listeners, and triggers the initial render. |
| `cacheDomElements()` | Looks up and stores all required DOM elements once in the `elements` object so other functions avoid repeated `getElementById` queries. |
| `getTodayDateString()` / `formatDateToInput()` | Converts a local JavaScript `Date` object into `YYYY-MM-DD` format using local year/month/day values, avoiding UTC timezone off-by-one bugs. |
| `parseDateString(dateStr)` | Validates and parses a `YYYY-MM-DD` string into a local `Date` object, rejecting malformed or impossible calendar dates (such as February 31). |
| `createSvgIcon(iconName, size)` | Builds inline SVG icons programmatically with `document.createElementNS()` instead of using HTML strings. |
| `loadTasksFromStorage()` / `saveTasksToStorage()` | Safely reads and writes the `tasks` array to `localStorage` inside `try/catch` blocks. Validates parsed data so corrupted storage never crashes the app. |
| `loadSavedTheme()` / `applyTheme(theme)` / `toggleTheme()` | Loads the user's saved theme (defaults to `light`), updates `data-theme` on `<html>`, synchronizes button labels and `aria-pressed`, and persists the preference. |
| `switchView(viewName)` | Switches between the four sections (`dashboard`, `tasks`, `planner`, `timer`), updates active navigation styling and `aria-current`, and closes the mobile drawer. |
| `validateTaskForm()` | Checks subject length, topic length, valid date, integer duration (5–480 min), and valid priority. Displays inline error messages under invalid fields and focuses the first error. |
| `handleTaskFormSubmit(event)` | Handles both **Add Task** and **Edit Task** submissions by checking the hidden `editing-task-id` input, updating `tasks`, saving to storage, resetting the form, and showing a toast notification. |
| `startEditTask(taskId)` / `cancelEditMode()` | Loads an existing task into the form for editing, switches the button text to **Save Changes**, and restores **Add New Study Task** mode when canceled or saved. |
| `toggleTaskCompletion(taskId)` | Flips a task's `completed` boolean, saves changes to `localStorage`, and re-renders every view so stats and progress bars update immediately. |
| `openDeleteModal(taskId)` / `confirmDeleteTask()` | Shows an accessible confirmation dialog before deleting a task, remembers focus so closing restores keyboard focus, and removes the task only when confirmed. |
| `loadSampleTasks()` | Adds 5 realistic sample engineering study tasks across today and upcoming days so students or evaluators can test the planner, filters, and progress bars in one click. |
| `populateSubjectFilter()` | Extracts unique subjects from `tasks`, sorts them alphabetically, and rebuilds the Subject filter dropdown while keeping the user's current selection if still valid. |
| `getFilteredTasks()` / `sortTasks(taskList)` | Filters tasks by search text, subject, priority, and completion status, then sorts pending tasks ahead of completed ones, ordered by date and priority. |
| `createTaskCardElement(task)` | Reusable component builder that constructs a task card with safe DOM methods (`createElement` + `textContent`) for Dashboard, My Tasks, and Daily Planner. |
| `createEmptyStateElement(options)` | Reusable builder for consistent empty-state messages and optional CTA buttons. |
| `renderDashboard()` | Computes total/completed/pending counts, planned/completed minutes, overall percentage (handling 0 tasks without `NaN`), today's task list, and subject-wise progress bars. |
| `renderTaskList()` | Displays filtered task cards and clearly distinguishes between an empty study list and a search/filter that returned no matches. |
| `renderDailyPlanner()` / `renderWeeklyPlanner()` | Renders tasks for a selected single day or computes a 7-day Monday–Sunday grid showing daily totals and clickable task chips to edit. |
| `setTimerMode(mode)` / `startTimer()` / `pauseTimer()` / `resetTimer()` | Controls the Pomodoro countdown safely (clearing any existing interval before starting a new one so the timer never speeds up) and manages Study (`25:00`) and Break (`05:00`) modes. |
| `handleTimerComplete()` | Plays an optional gentle chime via Web Audio API, increments and saves completed study sessions, shows a toast notification, and switches to the next session mode. |
| `updateTimerDisplay()` | Synchronizes the main timer readout, circular SVG `stroke-dashoffset`, dashboard quick timer card, sidebar mini timer, and browser tab title. |

---

## Security & Accessibility Highlights

- **XSS-safe DOM rendering:** User-entered text (subjects and topics) is never inserted using `innerHTML`. Every dynamic element is constructed with `document.createElement()` and `.textContent`.
- **Keyboard & screen-reader friendly:** Includes a skip-to-content link, `:focus-visible` outlines, `aria-current="page"`, `aria-pressed`, `aria-expanded`, `aria-invalid`, `role="progressbar"`, `aria-live="polite"` toast notifications, and `Escape` key closing for the mobile menu and confirmation modal.
- **Reduced motion support:** CSS honors `@media (prefers-reduced-motion: reduce)`.
