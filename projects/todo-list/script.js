// 1. DOM Elements ko select karna
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed-btn');

// 2. LocalStorage se tasks load karna ya empty array initialize karna
let tasks = JSON.parse(localStorage.getItem('todo_tasks')) || [];
let currentFilter = 'all';

// Page load hone par tasks render karna
document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
});

// 3. LocalStorage me save karne ka function
function saveTasks() {
    localStorage.setItem('todo_tasks', JSON.stringify(tasks));
}

// 4. Naya task add karne ka function
function addTask() {
    const text = taskInput.value.trim();

    if (text === '') {
        alert('Kripya task likhein!');
        return;
    }

    const newTask = {
        id: Date.now(), // Unique ID
        text: text,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();

    // Input clear aur focus karna
    taskInput.value = '';
    taskInput.focus();
}

// 5. Task complete/incomplete toggle karna
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });

    saveTasks();
    renderTasks();
}

// 6. Task delete karna
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

// 7. Completed tasks ko clear karna
clearCompletedBtn.addEventListener('click', () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
});

// 8. Tasks ko UI me render (display) karna
function renderTasks() {
    taskList.innerHTML = '';

    // Filter ke hisaab se tasks select karna
    let filteredTasks = tasks;
    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }

    // Agar koi task na ho toh message dikhana
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `<li class="empty-message">Koi task nahi hai.</li>`;
    } else {
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;

            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${escapeHtml(task.text)}</span>
                </div>
                <div class="task-actions">
                    <button class="delete-btn" title="Delete">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;

            // Checkbox event
            const checkbox = li.querySelector('input[type="checkbox"]');
            checkbox.addEventListener('change', () => toggleTask(task.id));

            // Delete button event
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            taskList.appendChild(li);
        });
    }

    // Pending count update karna
    updateTaskCount();
}

// 9. Pending count update function
function updateTaskCount() {
    const pendingCount = tasks.filter(t => !t.completed).length;
    taskCount.textContent = `${pendingCount} ${pendingCount === 1 ? 'task bacha hai' : 'tasks bache hain'}`;
}

// 10. Filter buttons par click handle karna
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// 11. Event Listeners (Add button & Enter key)
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Helper function: XSS attack se bachne ke liye safe text display
function escapeHtml(text) {
    const div = document.createElement('div');
    div.innerText = text;
    return div.innerHTML;
}
