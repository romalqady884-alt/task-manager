# Mini Task Manager

A small task manager built with plain HTML, CSS and JavaScript. No framework, no backend, no build step: open the page and it works.

**Live demo:** https://romalqady884-alt.github.io/task-manager/

## Features

- Add a task with a title, description, priority (Low / Medium / High), status (Pending / In Progress / Completed) and a due date.
- Three live counters: total tasks, completed, and in progress.
- Change a task's status from a dropdown, or mark it complete with one click.
- Edit any task's data: title, description, priority, status and due date. Clicking Edit fills the same form with that task's values, the button turns into Save changes, and Cancel edit returns the form to add mode. The task keeps its id, so it is updated in place rather than duplicated.
- Delete a task after a confirmation prompt.
- Search tasks by title, and filter by status and by priority.
- Tasks are saved in the browser's localStorage, so refreshing the page keeps them.
- A clear empty-state message when there are no tasks, and a different message when a search or filter matches nothing.
- Responsive layout: three columns on desktop, stacked cards on mobile.

## How to run

1. Clone or download the repository.
2. Open index.html in any browser (double-click it).

There is nothing to install and no server to start.

## Folder structure

- index.html — page structure (header, counters, form, toolbar, task list)
- style.css — colors, layout, cards, form, mobile breakpoint
- script.js — all the logic: add, render, edit, delete, counters, storage, search
- screenshots/desktop.jpeg and screenshots/mobile.jpeg — the screenshots used below
- README.md — this file

## How it works

- Every task is an object { id, title, description, priority, status, dueDate }, and all tasks live in one array called tasks.
- renderTasks() redraws the list from that array after every change, so the screen always matches the data.
- The same form handles adding and editing. editingId holds the id of the task being edited, or null in add mode: if it holds an id, submitting updates that task; if it is null, submitting creates a new one with a fresh Date.now() id.
- saveTasks() stores the array in localStorage as JSON after every render, and loadTasks() reads it back when the page opens.
- getVisibleTasks() returns the tasks that match the search box and the two filters; the counters always show totals for all tasks.

## Implementation notes and challenges

- Approach: I built the structure first (header, counters, form, toolbar, list), then added behaviour one step at a time (create and render, then edit/delete/status, then localStorage, then search and filters), one commit per step.
- One source of truth: every change updates the tasks array and renderTasks() redraws the list and counters, so screen and data cannot drift apart.
- Editing reuses the add form: editingId decides whether a submit creates a task or updates the existing one, so nothing is duplicated.
- Challenges: edit mode, because one form had to behave differently in two states and still reset after save or cancel, and the mobile layout, where the form row and toolbar collapse to one column under 600px.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| ![Desktop view](screenshots/desktop.jpeg) | ![Mobile view](screenshots/mobile.jpeg) |

## AI use disclosure

AI tools were used during the development of this project, for scaffolding, code suggestions and reviewing the structure.

Every line in the final code was read, tested in the browser, and adjusted by me. I can explain what each function does, why this approach was chosen over the alternatives, and how to debug it live: how a task is created and stored, how the list is rendered, how the edit mode reuses the add form, how localStorage persistence works, and how search and filtering are implemented.
