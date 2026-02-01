// Theme Management
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    
    if (!themeToggle) return;
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    body.setAttribute('data-theme', savedTheme);
    themeToggle.textContent = savedTheme === 'light' ? '🌙' : '☀️';
    
    // Toggle theme
    themeToggle.addEventListener('click', () => {
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        body.setAttribute('data-theme', newTheme);
        themeToggle.textContent = newTheme === 'light' ? '🌙' : '☀️';
        localStorage.setItem('theme', newTheme);
    });
}

// Language Management
function initLanguage() {
    const langToggle = document.getElementById('langToggle');
    const body = document.body;
    
    if (!langToggle) return;
    
    // Load saved language
    const savedLang = localStorage.getItem('language') || 'en';
    body.classList.add(`lang-${savedLang}`);
    body.setAttribute('dir', savedLang === 'ar' ? 'rtl' : 'ltr');
    
    // Toggle language
    langToggle.addEventListener('click', () => {
        const currentLang = body.classList.contains('lang-en') ? 'en' : 'ar';
        const newLang = currentLang === 'en' ? 'ar' : 'en';
        
        body.classList.remove('lang-en', 'lang-ar');
        body.classList.add(`lang-${newLang}`);
        body.setAttribute('dir', newLang === 'ar' ? 'rtl' : 'ltr');
        
        localStorage.setItem('language', newLang);
    });
}

// Task Management
let tasks = [];
let currentFilter = 'all';

function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        tasks = JSON.parse(saved);
        renderTasks();
        updateStats();
    }
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateStats();
}

function addTask(taskData) {
    const task = {
        id: Date.now(),
        title: taskData.title,
        description: taskData.description || '',
        date: taskData.date || '',
        time: taskData.time || '',
        category: taskData.category || 'personal',
        priority: taskData.priority || 'medium',
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(task);
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function filterTasks(filter) {
    currentFilter = filter;
    renderTasks();
}

function renderTasks() {
    const container = document.getElementById('tasksList');
    if (!container) return;
    
    let filteredTasks = tasks;
    
    // Apply filter
    if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    } else if (currentFilter === 'active') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'high') {
        filteredTasks = tasks.filter(t => t.priority === 'high');
    } else if (currentFilter === 'today') {
        const today = new Date().toISOString().split('T')[0];
        filteredTasks = tasks.filter(t => t.date === today);
    } else if (currentFilter === 'work' || currentFilter === 'personal' || currentFilter === 'shopping') {
        filteredTasks = tasks.filter(t => t.category === currentFilter);
    }
    
    if (filteredTasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <h3 class="empty-title en-only">No tasks found</h3>
                <h3 class="empty-title ar-only">لا توجد مهام</h3>
                <p class="empty-text en-only">Add a new task to get started</p>
                <p class="empty-text ar-only">أضف مهمة جديدة للبدء</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredTasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})">
                ${task.completed ? '' : ''}
            </div>
            <div class="task-content">
                <div class="task-title">${task.title}</div>
                ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
                <div class="task-meta">
                    ${task.date ? `<span>📅 ${task.date}</span>` : ''}
                    ${task.time ? `<span>⏰ ${task.time}</span>` : ''}
                    <span>${getCategoryIcon(task.category)} ${getCategoryName(task.category)}</span>
                </div>
            </div>
            <span class="task-priority priority-${task.priority}">
                <span class="en-only">${getPriorityName(task.priority)}</span>
                <span class="ar-only">${getPriorityNameAr(task.priority)}</span>
            </span>
            <button class="icon-btn" onclick="deleteTask(${task.id})" style="margin-left: 0.5rem;">🗑️</button>
        </div>
    `).join('');
}

function getCategoryIcon(category) {
    const icons = {
        work: '💼',
        personal: '🏠',
        shopping: '🛒',
        health: '💪'
    };
    return icons[category] || '📌';
}

function getCategoryName(category) {
    const names = {
        work: 'Work',
        personal: 'Personal',
        shopping: 'Shopping',
        health: 'Health'
    };
    return names[category] || category;
}

function getPriorityName(priority) {
    const names = {
        high: 'High',
        medium: 'Medium',
        low: 'Low'
    };
    return names[priority] || priority;
}

function getPriorityNameAr(priority) {
    const names = {
        high: 'عالي',
        medium: 'متوسط',
        low: 'منخفض'
    };
    return names[priority] || priority;
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    
    const totalEl = document.getElementById('totalTasks');
    const completedEl = document.getElementById('completedTasks');
    const activeEl = document.getElementById('activeTasks');
    
    if (totalEl) totalEl.textContent = total;
    if (completedEl) completedEl.textContent = completed;
    if (activeEl) activeEl.textContent = active;
    
    // Update sidebar counts
    updateSidebarCounts();
}

function updateSidebarCounts() {
    const today = new Date().toISOString().split('T')[0];
    
    const counts = {
        all: tasks.length,
        today: tasks.filter(t => t.date === today).length,
        important: tasks.filter(t => t.priority === 'high').length,
        work: tasks.filter(t => t.category === 'work').length,
        personal: tasks.filter(t => t.category === 'personal').length,
        shopping: tasks.filter(t => t.category === 'shopping').length
    };
    
    Object.keys(counts).forEach(key => {
        const el = document.getElementById(`count-${key}`);
        if (el) el.textContent = counts[key];
    });
}

// Task Form
function initTaskForm() {
    const form = document.getElementById('taskForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = {
            title: document.getElementById('taskTitle').value,
            description: document.getElementById('taskDescription').value,
            date: document.getElementById('taskDate').value,
            time: document.getElementById('taskTime').value,
            category: document.getElementById('taskCategory').value,
            priority: document.getElementById('taskPriority').value
        };
        
        if (formData.title.trim()) {
            addTask(formData);
            form.reset();
            
            // Show success message
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="en-only">✓ Task Added!</span><span class="ar-only">✓ تمت الإضافة!</span>';
            submitBtn.style.background = 'linear-gradient(135deg, #10b981, #34d399)';
            
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.style.background = '';
            }, 2000);
        }
    });
}

// Sidebar filters
function initSidebarFilters() {
    const items = document.querySelectorAll('.sidebar-item');
    items.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active from all
            items.forEach(i => i.classList.remove('active'));
            // Add active to clicked
            item.classList.add('active');
            
            // Get filter
            const filter = item.getAttribute('data-filter');
            if (filter) {
                filterTasks(filter);
            }
        });
    });
}

// Notes Management
let notes = [];
let currentNoteId = null;

function loadNotes() {
    const saved = localStorage.getItem('notes');
    if (saved) {
        notes = JSON.parse(saved);
    }
    
    renderNotesList();
    
    // Load first note if exists, otherwise show empty state
    if (notes.length > 0) {
        loadNote(notes[0].id);
    } else {
        // Show empty/welcome state
        const titleInput = document.getElementById('noteTitle');
        const contentInput = document.getElementById('noteContent');
        if (titleInput) titleInput.value = '';
        if (contentInput) contentInput.value = '';
        currentNoteId = null;
    }
}

function saveNotes() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

function createNote() {
    const note = {
        id: Date.now(),
        title: 'Untitled Note',
        content: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    notes.unshift(note);
    saveNotes();
    renderNotesList();
    loadNote(note.id);
    
    // Focus on title input
    const titleInput = document.getElementById('noteTitle');
    if (titleInput) {
        titleInput.focus();
        titleInput.select();
    }
}

function loadNote(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;
    
    currentNoteId = id;
    
    const titleInput = document.getElementById('noteTitle');
    const contentInput = document.getElementById('noteContent');
    
    if (titleInput) titleInput.value = note.title;
    if (contentInput) contentInput.value = note.content;
    
    // Update active state in list
    renderNotesList();
}

function saveCurrentNote() {
    if (!currentNoteId) {
        // If no note is selected, create a new one
        createNote();
        return;
    }
    
    const note = notes.find(n => n.id === currentNoteId);
    if (!note) return;
    
    const titleInput = document.getElementById('noteTitle');
    const contentInput = document.getElementById('noteContent');
    
    if (titleInput) note.title = titleInput.value || 'Untitled Note';
    if (contentInput) note.content = contentInput.value || '';
    note.updatedAt = new Date().toISOString();
    
    saveNotes();
    renderNotesList();
    
    // Show saved message
    const saveBtn = document.getElementById('saveNote');
    if (saveBtn) {
        const originalHTML = saveBtn.innerHTML;
        saveBtn.innerHTML = '<span>✓</span><span class="en-only">Saved!</span><span class="ar-only">تم الحفظ!</span>';
        saveBtn.style.background = 'linear-gradient(135deg, #10b981, #34d399)';
        
        setTimeout(() => {
            saveBtn.innerHTML = originalHTML;
            saveBtn.style.background = '';
        }, 2000);
    }
}

function deleteCurrentNote() {
    if (!currentNoteId) return;
    
    const currentLang = document.body.classList.contains('lang-ar') ? 'ar' : 'en';
    const confirmMsg = currentLang === 'ar' 
        ? 'هل أنت متأكد من حذف هذه الملاحظة؟' 
        : 'Are you sure you want to delete this note?';
    
    if (confirm(confirmMsg)) {
        notes = notes.filter(n => n.id !== currentNoteId);
        saveNotes();
        
        if (notes.length > 0) {
            loadNote(notes[0].id);
        } else {
            currentNoteId = null;
            const titleInput = document.getElementById('noteTitle');
            const contentInput = document.getElementById('noteContent');
            if (titleInput) titleInput.value = '';
            if (contentInput) contentInput.value = '';
        }
        
        renderNotesList();
    }
}

function renderNotesList() {
    const container = document.getElementById('notesList');
    if (!container) return;
    
    if (notes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📝</div>
                <p class="empty-text">
                    <span class="en-only">No notes yet</span>
                    <span class="ar-only">لا توجد ملاحظات</span>
                </p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = notes.map(note => `
        <div class="note-item ${note.id === currentNoteId ? 'active' : ''}" data-id="${note.id}" onclick="loadNote(${note.id})">
            <div class="note-item-title">${escapeHtml(note.title)}</div>
            <div class="note-item-date">${formatDate(note.updatedAt)}</div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    // Less than 1 minute
    if (diff < 60000) {
        return 'Just now';
    }
    
    // Less than 1 hour
    if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return `${minutes} min ago`;
    }
    
    // Less than 24 hours
    if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    }
    
    // Format as date
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme and language first
    initTheme();
    initLanguage();
    
    // Initialize task functionality
    initTaskForm();
    initSidebarFilters();
    loadTasks();
    
    // Initialize notes functionality
    loadNotes();
    
    // New note button
    const newNoteBtn = document.getElementById('newNoteBtn');
    if (newNoteBtn) {
        newNoteBtn.addEventListener('click', (e) => {
            e.preventDefault();
            createNote();
        });
    }
    
    // Save note button
    const saveNoteBtn = document.getElementById('saveNote');
    if (saveNoteBtn) {
        saveNoteBtn.addEventListener('click', (e) => {
            e.preventDefault();
            saveCurrentNote();
        });
    }
    
    // Delete note button
    const deleteNoteBtn = document.getElementById('deleteNote');
    if (deleteNoteBtn) {
        deleteNoteBtn.addEventListener('click', (e) => {
            e.preventDefault();
            deleteCurrentNote();
        });
    }
    
    // Auto-save notes on input
    const noteTitle = document.getElementById('noteTitle');
    const noteContent = document.getElementById('noteContent');
    
    if (noteTitle) {
        noteTitle.addEventListener('input', () => {
            if (currentNoteId) {
                clearTimeout(window.autoSaveTimer);
                window.autoSaveTimer = setTimeout(saveCurrentNote, 1000);
            }
        });
    }
    
    if (noteContent) {
        noteContent.addEventListener('input', () => {
            if (currentNoteId) {
                clearTimeout(window.autoSaveTimer);
                window.autoSaveTimer = setTimeout(saveCurrentNote, 1000);
            }
        });
    }
});
