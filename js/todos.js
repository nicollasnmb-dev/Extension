const TodosManager = {
    todos: [],
    filter: 'all', 
};

function initTodos() {
    console.log('📝 Inicializando To-Do List...');
    
    loadTodos();
    
    renderTodos();
    
    setupTodoListeners();
    
    console.log('✅ To-Do List inicializada');
}

function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    
    if (savedTodos) {
        try {
            TodosManager.todos = JSON.parse(savedTodos);
        } catch (error) {
            console.error('Erro ao carregar todos:', error);
            TodosManager.todos = [];
        }
    }
}

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(TodosManager.todos));
}

function renderTodos() {
    const todoList = document.getElementById('todo-list');
    
    if (!todoList) return;
    
    todoList.innerHTML = '';
    
    const filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'empty-message';
        emptyMessage.style.cssText = `
            padding: 30px 20px;
            text-align: center;
            color: var(--text-tertiary);
            font-size: 14px;
        `;
        
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Nenhuma tarefa ainda. Adicione uma!',
            en: 'No tasks yet. Add one!',
            es: '¡Ninguna tarea aún. Agrega una!'
        };
        
        emptyMessage.textContent = messages[language] || messages.pt;
        todoList.appendChild(emptyMessage);
        return;
    }
    
    filteredTodos.forEach(todo => {
        const todoItem = createTodoElement(todo);
        todoList.appendChild(todoItem);
    });
    
    updateTodoCounter();
}

function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.id = todo.id;
    
    if (todo.completed) {
        li.classList.add('completed');
    }
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));
    
    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;
    
    text.addEventListener('dblclick', () => editTodo(todo.id));
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-delete';
    deleteBtn.innerHTML = '×';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
    
    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(deleteBtn);
    
    return li;
}

function setupTodoListeners() {
    const todoInput = document.getElementById('todo-input');
    const addTodoBtn = document.getElementById('add-todo-btn');
    
    if (!todoInput || !addTodoBtn) return;
    
    addTodoBtn.addEventListener('click', addTodo);
    
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
}

function addTodo() {
    const todoInput = document.getElementById('todo-input');
    
    if (!todoInput) return;
    
    const text = todoInput.value.trim();
    
    if (!text) {
        todoInput.style.animation = 'shake 0.3s';
        setTimeout(() => {
            todoInput.style.animation = '';
        }, 300);
        return;
    }
    
    const newTodo = {
        id: Date.now().toString(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    TodosManager.todos.unshift(newTodo);
    
    saveTodos();
    
    renderTodos();
    
    todoInput.value = '';
    
    const addBtn = document.getElementById('add-todo-btn');
    addBtn.style.transform = 'scale(1.2)';
    setTimeout(() => {
        addBtn.style.transform = 'scale(1)';
    }, 200);
}

function toggleTodo(id) {
    const todo = TodosManager.todos.find(t => t.id === id);
    
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        
        const todoElement = document.querySelector(`[data-id="${id}"]`);
        if (todoElement) {
            todoElement.style.animation = 'pulse 0.3s';
            setTimeout(() => {
                todoElement.style.animation = '';
            }, 300);
        }
    }
}

function deleteTodo(id) {
    const todoElement = document.querySelector(`[data-id="${id}"]`);
    
    if (todoElement) {
        todoElement.style.animation = 'slideOut 0.3s ease';
        
        setTimeout(() => {
            TodosManager.todos = TodosManager.todos.filter(t => t.id !== id);
            saveTodos();
            renderTodos();
        }, 300);
    } else {
        TodosManager.todos = TodosManager.todos.filter(t => t.id !== id);
        saveTodos();
        renderTodos();
    }
}

function editTodo(id) {
    const todo = TodosManager.todos.find(t => t.id === id);
    
    if (!todo) return;
    
    const newText = prompt('Editar tarefa:', todo.text);
    
    if (newText !== null && newText.trim()) {
        todo.text = newText.trim();
        saveTodos();
        renderTodos();
    }
}

function getFilteredTodos() {
    switch (TodosManager.filter) {
        case 'active':
            return TodosManager.todos.filter(t => !t.completed);
        case 'completed':
            return TodosManager.todos.filter(t => t.completed);
        default:
            return TodosManager.todos;
    }
}

function setFilter(filter) {
    TodosManager.filter = filter;
    renderTodos();
    updateFilterButtons();
}

function updateFilterButtons() {
    const filterButtons = document.querySelectorAll('.todo-filter-btn');
    
    filterButtons.forEach(btn => {
        if (btn.dataset.filter === TodosManager.filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function updateTodoCounter() {
    const activeTodos = TodosManager.todos.filter(t => !t.completed).length;
    
    const todosTabBtn = document.querySelector('[data-tab="todos"]');
    
    if (todosTabBtn) {
        let badge = todosTabBtn.querySelector('.tab-badge');
        
        if (activeTodos > 0) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'tab-badge';
                badge.style.cssText = `
                    display: inline-block;
                    margin-left: 5px;
                    padding: 2px 6px;
                    background: var(--accent-color);
                    border-radius: 10px;
                    font-size: 11px;
                    font-weight: 600;
                `;
                todosTabBtn.appendChild(badge);
            }
            badge.textContent = activeTodos;
        } else if (badge) {
            badge.remove();
        }
    }
}

function clearCompletedTodos() {
    const completedCount = TodosManager.todos.filter(t => t.completed).length;
    
    if (completedCount === 0) {
        const language = localStorage.getItem('language') || 'pt';
        const messages = {
            pt: 'Nenhuma tarefa completada para limpar.',
            en: 'No completed tasks to clear.',
            es: 'Ninguna tarea completada para limpiar.'
        };
        alert(messages[language] || messages.pt);
        return;
    }
    
    const language = localStorage.getItem('language') || 'pt';
    const confirmMessages = {
        pt: `Deseja limpar ${completedCount} tarefa(s) completada(s)?`,
        en: `Clear ${completedCount} completed task(s)?`,
        es: `¿Limpiar ${completedCount} tarea(s) completada(s)?`
    };
    
    if (confirm(confirmMessages[language] || confirmMessages.pt)) {
        TodosManager.todos = TodosManager.todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
    }
}

function addTodoActions() {
    const todosTab = document.getElementById('todos-tab');
    
    if (!todosTab) return;
    
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'todo-actions';
    actionsDiv.style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 15px;
        padding-top: 15px;
        border-top: 1px solid var(--input-border);
    `;
    
    const filtersDiv = document.createElement('div');
    filtersDiv.className = 'todo-filters';
    filtersDiv.style.cssText = `
        display: flex;
        gap: 5px;
    `;
    
    const language = localStorage.getItem('language') || 'pt';
    const filterLabels = {
        pt: { all: 'Todas', active: 'Ativas', completed: 'Concluídas' },
        en: { all: 'All', active: 'Active', completed: 'Completed' },
        es: { all: 'Todas', active: 'Activas', completed: 'Completadas' }
    };
    
    const labels = filterLabels[language] || filterLabels.pt;
    
    ['all', 'active', 'completed'].forEach(filter => {
        const btn = document.createElement('button');
        btn.className = 'todo-filter-btn';
        btn.dataset.filter = filter;
        btn.textContent = labels[filter];
        btn.style.cssText = `
            padding: 5px 10px;
            background: transparent;
            border: 1px solid var(--input-border);
            border-radius: 5px;
            color: var(--text-primary);
            font-size: 11px;
            cursor: pointer;
            transition: all 0.2s ease;
        `;
        
        if (filter === TodosManager.filter) {
            btn.classList.add('active');
            btn.style.background = 'var(--accent-color)';
            btn.style.borderColor = 'var(--accent-color)';
        }
        
        btn.addEventListener('click', () => setFilter(filter));
        filtersDiv.appendChild(btn);
    });
    
    const clearBtn = document.createElement('button');
    clearBtn.className = 'clear-completed-btn';
    clearBtn.textContent = '🗑️';
    clearBtn.title = language === 'pt' ? 'Limpar completadas' : 
                     language === 'es' ? 'Limpiar completadas' : 'Clear completed';
    clearBtn.style.cssText = `
        padding: 5px 10px;
        background: transparent;
        border: 1px solid var(--input-border);
        border-radius: 5px;
        color: var(--text-primary);
        font-size: 14px;
        cursor: pointer;
        transition: all 0.2s ease;
    `;
    
    clearBtn.addEventListener('click', clearCompletedTodos);
    clearBtn.addEventListener('mouseenter', () => {
        clearBtn.style.background = 'var(--danger-color)';
        clearBtn.style.borderColor = 'var(--danger-color)';
    });
    clearBtn.addEventListener('mouseleave', () => {
        clearBtn.style.background = 'transparent';
        clearBtn.style.borderColor = 'var(--input-border)';
    });
    
    actionsDiv.appendChild(filtersDiv);
    actionsDiv.appendChild(clearBtn);
    
    todosTab.appendChild(actionsDiv);
}

function addTodoAnimations() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px); }
            75% { transform: translateX(10px); }
        }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }
        
        @keyframes slideOut {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(-100%);
            }
        }
        
        .todo-filter-btn.active {
            background: var(--accent-color) !important;
            border-color: var(--accent-color) !important;
        }
    `;
    document.head.appendChild(style);
}

function getTodoStats() {
    const total = TodosManager.todos.length;
    const completed = TodosManager.todos.filter(t => t.completed).length;
    const active = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return {
        total,
        completed,
        active,
        completionRate
    };
}

function exportTodos() {
    const data = JSON.stringify(TodosManager.todos, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todos-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importTodos() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedTodos = JSON.parse(e.target.result);
                
                if (Array.isArray(importedTodos)) {
                    TodosManager.todos = importedTodos;
                    saveTodos();
                    renderTodos();
                    alert('Tarefas importadas com sucesso!');
                } else {
                    alert('Arquivo inválido.');
                }
            } catch (error) {
                alert('Erro ao importar tarefas.');
            }
        };
        reader.readAsText(file);
    });
    
    input.click();
}

document.addEventListener('DOMContentLoaded', () => {
    initTodos();
    addTodoActions();
    addTodoAnimations();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initTodos,
        addTodo,
        toggleTodo,
        deleteTodo,
        getTodoStats,
        exportTodos,
        importTodos
    };
}