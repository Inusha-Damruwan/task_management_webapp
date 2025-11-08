// DOM Elements
const addTaskBtn = document.getElementById('addTaskBtn');
const taskModal = document.getElementById('taskModal');
const deleteModal = document.getElementById('deleteModal');
const closeModal = document.getElementById('closeModal');
const closeDeleteModal = document.getElementById('closeDeleteModal');
const cancelBtn = document.getElementById('cancelBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const taskForm = document.getElementById('taskForm');
const searchInput = document.getElementById('searchInput');
const filterOptions = document.querySelectorAll('.filter-options li');
const priorityItems = document.querySelectorAll('.priority-item');

// Task Management Variables
let tasks = [];
let currentFilter = 'all';
let currentPriorityFilter = 'all';
let taskToDelete = null;
let isEditing = false;

// Initialize the application
function init() {
    loadTasks();
    renderTasks();
    setupEventListeners();
    
    // Show welcome message if no tasks
    if (tasks.length === 0) {
        showWelcomeMessage();
    }
}

// Load tasks from localStorage
function loadTasks() {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    } else {
        tasks = [];
        saveTasks();
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Set up event listeners
function setupEventListeners() {
    // Modal controls
    addTaskBtn.addEventListener('click', () => openAddModal());
    closeModal.addEventListener('click', () => closeTaskModal());
    cancelBtn.addEventListener('click', () => closeTaskModal());
    closeDeleteModal.addEventListener('click', () => closeDeleteModalFunc());
    cancelDeleteBtn.addEventListener('click', () => closeDeleteModalFunc());
    confirmDeleteBtn.addEventListener('click', () => deleteTask());
    
    // Form submission
    taskForm.addEventListener('submit', handleFormSubmit);
    
    // Search functionality
    searchInput.addEventListener('input', filterTasks);
    
    // Filter options
    filterOptions.forEach(option => {
        option.addEventListener('click', () => {
            filterOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            currentFilter = option.dataset.filter;
            filterTasks();
        });
    });
    
    // Priority filters
    priorityItems.forEach(item => {
        item.addEventListener('click', () => {
            priorityItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            currentPriorityFilter = item.dataset.priority;
            filterTasks();
        });
    });
}

// Show welcome message
function showWelcomeMessage() {
    const todoList = document.getElementById('todo-list');
    todoList.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-clipboard-list"></i>
            <h3>Welcome to TaskFlow!</h3>
            <p>Get started by adding your first task</p>
            <button class="add-first-task" onclick="openAddModal()">
                <i class="fas fa-plus"></i> Add Your First Task
            </button>
        </div>
    `;
}

// Open modal for adding a new task
function openAddModal() {
    const modalTitle = document.getElementById('modalTitle');
    const taskId = document.getElementById('taskId');
    const taskTitle = document.getElementById('taskTitle');
    const taskDescription = document.getElementById('taskDescription');
    const taskDueDate = document.getElementById('taskDueDate');
    const taskPriority = document.getElementById('taskPriority');
    const taskStatus = document.getElementById('taskStatus');
    
    // Add mode
    modalTitle.textContent = 'Add New Task';
    taskForm.reset();
    taskId.value = '';
    
    // Set default due date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    taskDueDate.value = tomorrow.toISOString().split('T')[0];
    
    // Set default priority to medium
    taskPriority.value = 'medium';
    
    // Set default status to todo
    taskStatus.value = 'todo';
    
    isEditing = false;
    taskModal.style.display = 'flex';
}

// Open modal for editing an existing task
function openEditModal(task) {
    const modalTitle = document.getElementById('modalTitle');
    const taskId = document.getElementById('taskId');
    const taskTitle = document.getElementById('taskTitle');
    const taskDescription = document.getElementById('taskDescription');
    const taskDueDate = document.getElementById('taskDueDate');
    const taskPriority = document.getElementById('taskPriority');
    const taskStatus = document.getElementById('taskStatus');
    
    // Edit mode
    modalTitle.textContent = 'Edit Task';
    taskId.value = task.id;
    taskTitle.value = task.title;
    taskDescription.value = task.description;
    taskDueDate.value = task.dueDate;
    taskPriority.value = task.priority;
    taskStatus.value = task.status;
    
    isEditing = true;
    taskModal.style.display = 'flex';
}

// Close task modal
function closeTaskModal() {
    taskModal.style.display = 'none';
    isEditing = false;
}

// Close delete confirmation modal
function closeDeleteModalFunc() {
    deleteModal.style.display = 'none';
    taskToDelete = null;
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const taskId = document.getElementById('taskId').value;
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const dueDate = document.getElementById('taskDueDate').value;
    const priority = document.getElementById('taskPriority').value;
    const status = document.getElementById('taskStatus').value;
    
    if (isEditing && taskId) {
        updateTask(parseInt(taskId), { title, description, dueDate, priority, status });
    } else {
        addTask({ title, description, dueDate, priority, status });
    }
    
    closeTaskModal();
}

// Add a new task
function addTask(taskData) {
    const newTask = {
        id: Date.now(),
        ...taskData
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    showNotification('Task added successfully!', 'success');
}

// Update an existing task
function updateTask(id, updatedData) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, ...updatedData };
        }
        return task;
    });
    
    saveTasks();
    renderTasks();
    showNotification('Task updated successfully!', 'success');
}

// Open delete confirmation modal
function confirmDelete(taskId) {
    taskToDelete = taskId;
    deleteModal.style.display = 'flex';
}

// Delete a task
function deleteTask() {
    if (taskToDelete) {
        tasks = tasks.filter(task => task.id !== taskToDelete);
        saveTasks();
        renderTasks();
        closeDeleteModalFunc();
        showNotification('Task deleted successfully!', 'success');
    }
}

// Change task status
function changeStatus(taskId, newStatus) {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return { ...task, status: newStatus };
        }
        return task;
    });
    
    saveTasks();
    renderTasks();
}

// Filter tasks
function filterTasks() {
    const searchTerm = searchInput.value.toLowerCase();
    
    const filteredTasks = tasks.filter(task => {
        if (currentFilter !== 'all' && task.status !== currentFilter) return false;
        if (currentPriorityFilter !== 'all' && task.priority !== currentPriorityFilter) return false;
        if (searchTerm && !task.title.toLowerCase().includes(searchTerm) && 
            !task.description.toLowerCase().includes(searchTerm)) return false;
        return true;
    });
    
    renderTasks(filteredTasks);
}

// Render tasks to the DOM
function renderTasks(tasksToRender = tasks) {
    document.getElementById('todo-list').innerHTML = '';
    document.getElementById('in-progress-list').innerHTML = '';
    document.getElementById('completed-list').innerHTML = '';
    
    let todoCount = 0;
    let inProgressCount = 0;
    let completedCount = 0;
    
    tasksToRender.forEach(task => {
        const taskElement = createTaskElement(task);
        
        if (task.status === 'todo') {
            document.getElementById('todo-list').appendChild(taskElement);
            todoCount++;
        } else if (task.status === 'in-progress') {
            document.getElementById('in-progress-list').appendChild(taskElement);
            inProgressCount++;
        } else if (task.status === 'completed') {
            document.getElementById('completed-list').appendChild(taskElement);
            completedCount++;
        }
    });
    
    // Update counts
    document.getElementById('todo-count').textContent = tasks.filter(t => t.status === 'todo').length;
    document.getElementById('in-progress-count').textContent = tasks.filter(t => t.status === 'in-progress').length;
    document.getElementById('completed-count').textContent = tasks.filter(t => t.status === 'completed').length;
    document.getElementById('total-count').textContent = tasks.length;
    
    document.getElementById('todo-section-count').textContent = todoCount;
    document.getElementById('in-progress-section-count').textContent = inProgressCount;
    document.getElementById('completed-section-count').textContent = completedCount;
    
    // Show empty states
    showEmptyState('todo-list', todoCount, 'No tasks to do');
    showEmptyState('in-progress-list', inProgressCount, 'No tasks in progress');
    showEmptyState('completed-list', completedCount, 'No completed tasks');
}

// Create a task element
function createTaskElement(task) {
    const taskCard = document.createElement('div');
    taskCard.className = `task-card ${task.status}`;
    
    const dueDate = new Date(task.dueDate);
    const formattedDate = dueDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isOverdue = dueDate < today && task.status !== 'completed';
    
    taskCard.innerHTML = `
        <div class="task-header">
            <div>
                <div class="task-title">${task.title}</div>
                <span class="task-priority priority-${task.priority}">
                    ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                </span>
            </div>
            <div class="task-actions">
                <button class="edit-btn" title="Edit Task"><i class="fas fa-edit"></i></button>
                <button class="delete-btn" title="Delete Task"><i class="fas fa-trash"></i></button>
            </div>
        </div>
        <div class="task-description">${task.description}</div>
        <div class="task-footer">
            <div class="task-due-date ${isOverdue ? 'overdue' : ''}">
                <i class="far fa-calendar${isOverdue ? '-times' : ''}"></i>
                <span>${isOverdue ? 'Overdue: ' : 'Due: '}${formattedDate}</span>
            </div>
            <div class="status-actions">
                ${task.status !== 'todo' ? `<button class="move-btn" data-status="todo"><i class="fas fa-arrow-left"></i></button>` : ''}
                ${task.status !== 'in-progress' ? `<button class="move-btn" data-status="in-progress"><i class="fas fa-arrow-right"></i></button>` : ''}
                ${task.status !== 'completed' ? `<button class="move-btn" data-status="completed"><i class="fas fa-check"></i></button>` : ''}
            </div>
        </div>
    `;
    
    const editBtn = taskCard.querySelector('.edit-btn');
    const deleteBtn = taskCard.querySelector('.delete-btn');
    const moveBtns = taskCard.querySelectorAll('.move-btn');
    
    editBtn.addEventListener('click', () => openEditModal(task));
    deleteBtn.addEventListener('click', () => confirmDelete(task.id));
    moveBtns.forEach(btn => {
        btn.addEventListener('click', () => changeStatus(task.id, btn.dataset.status));
    });
    
    return taskCard;
}

// Show empty state message
function showEmptyState(containerId, count, message) {
    const container = document.getElementById(containerId);
    
    if (count === 0) {
        if (tasks.length === 0 && containerId === 'todo-list') {
            showWelcomeMessage();
        } else {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <p>${message}</p>
                </div>
            `;
        }
    }
}

// Show notification
function showNotification(message, type = 'info') {
    // Simple alert for now - you can enhance this with a proper notification system
    alert(message);
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);