
const API_URL = '/api/tasks';

let currentPage = 1;
const limit = 5;
let totalPages = 1;

// DOM Elements
const taskList = document.getElementById('taskList');
const taskModal = document.getElementById('taskModal');
const taskForm = document.getElementById('taskForm');
const loading = document.getElementById('loading');

// Load tasks
async function loadTasks() {
    loading.style.display = 'block';
    taskList.innerHTML = '';
    
    const search = document.getElementById('searchInput').value;
    const status = document.getElementById('statusFilter').value;
    const priority = document.getElementById('priorityFilter').value;

    const params = new URLSearchParams({
        search,
        status,
        priority,
        page: currentPage,
        limit
    });

    try {
        const response = await fetch(`${API_URL}?${params}`);
        if (!response.ok) throw new Error('Failed to load tasks');

        const data = await response.json();

        loading.style.display = 'none';

        totalPages = data.totalPages || 1;

        // Display task statistics
        await loadStatistics();

        if (data.tasks.length === 0) {
            taskList.innerHTML = '<p class="empty">No tasks found. Add your first task!</p>';
        } else {
            data.tasks.forEach(task => {
                const card = document.createElement('div');
                card.className = 'task-card';

                const details = document.createElement('div');

                const title = document.createElement('h3');
                title.textContent = task.title;

                const description = document.createElement('p');
                description.textContent = task.description || 'No description';

                const meta = document.createElement('div');
                meta.className = 'task-meta';
                meta.textContent = `Status: ${task.status} | Priority: ${task.priority} | Due: ${task.due_date || 'Not set'}`;

                details.append(title, description, meta);

                const actions = document.createElement('div');
                actions.className = 'task-actions';

                const editButton = document.createElement('button');
                editButton.className = 'edit-btn';
                editButton.textContent = 'Edit';
                editButton.addEventListener('click', () => editTask(task.id));

                const deleteButton = document.createElement('button');
                deleteButton.className = 'delete-btn';
                deleteButton.textContent = 'Delete';
                deleteButton.addEventListener('click', () => deleteTask(task.id));

                actions.append(editButton, deleteButton);
                card.append(details, actions);
                taskList.appendChild(card);
            });
        }

        renderPagination();

    } catch (error) {
        loading.style.display = 'none';
        taskList.innerHTML = '<p class="empty">Unable to load tasks. Please try again.</p>';
        console.error(error);
    }
}

// Load statistics
async function loadStatistics() {
    try {
        const response = await fetch(`${API_URL}?limit=100`);
        if (!response.ok) throw new Error('Statistics unavailable');

        const data = await response.json();
        const tasks = data.tasks;

        document.getElementById('totalTasks').textContent = data.total;

        document.getElementById('pendingTasks').textContent =
            tasks.filter(t => t.status === 'Pending').length;

        document.getElementById('progressTasks').textContent =
            tasks.filter(t => t.status === 'In Progress').length;

        document.getElementById('completedTasks').textContent =
            tasks.filter(t => t.status === 'Completed').length;

    } catch (error) {
        console.error(error);
    }
}

// Open add task modal
document.getElementById('addTaskBtn').addEventListener('click', () => {
    taskForm.reset();
    document.getElementById('taskId').value = '';
    document.getElementById('modalTitle').textContent = 'Add New Task';
    taskModal.style.display = 'flex';
});

// Close modal
document.getElementById('closeModal').addEventListener('click', closeModal);

function closeModal() {
    taskModal.style.display = 'none';
}

window.addEventListener('click', (event) => {
    if (event.target === taskModal) closeModal();
});

// Add or update task
taskForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const id = document.getElementById('taskId').value;

    const task = {
        title: document.getElementById('title').value.trim(),
        description: document.getElementById('description').value.trim(),
        status: document.getElementById('status').value,
        priority: document.getElementById('priority').value,
        due_date: document.getElementById('due_date').value || null
    };

    if (!task.title) {
        alert('Please enter a task title');
        return;
    }

    try {
        const response = await fetch(
            id ? `${API_URL}/${id}` : API_URL,
            {
                method: id ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(task)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to save task');
        }

        alert(result.message);
        closeModal();
        currentPage = 1;
        loadTasks();

    } catch (error) {
        alert(error.message);
    }
});

// Edit task
async function editTask(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Unable to fetch task');

        const task = await response.json();

        document.getElementById('taskId').value = task.id;
        document.getElementById('title').value = task.title;
        document.getElementById('description').value = task.description || '';
        document.getElementById('status').value = task.status;
        document.getElementById('priority').value = task.priority;
        document.getElementById('due_date').value = task.due_date || '';

        document.getElementById('modalTitle').textContent = 'Edit Task';
        taskModal.style.display = 'flex';

    } catch (error) {
        alert(error.message);
    }
}

// Delete task
async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        alert(result.message);
        loadTasks();

    } catch (error) {
        alert(error.message);
    }
}

// Pagination
function renderPagination() {
    const pagination = document.getElementById('pagination');
    pagination.innerHTML = '';

    if (totalPages <= 1) return;

    for (let page = 1; page <= totalPages; page++) {
        const button = document.createElement('button');
        button.textContent = page;

        if (page === currentPage) {
            button.classList.add('active');
        }

        button.addEventListener('click', () => {
            currentPage = page;
            loadTasks();
        });

        pagination.appendChild(button);
    }
}

// Search and filters
document.getElementById('searchInput').addEventListener('input', () => {
    currentPage = 1;
    loadTasks();
});

document.getElementById('statusFilter').addEventListener('change', () => {
    currentPage = 1;
    loadTasks();
});

document.getElementById('priorityFilter').addEventListener('change', () => {
    currentPage = 1;
    loadTasks();
});

// Initial load
loadTasks();
