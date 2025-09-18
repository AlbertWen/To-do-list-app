// 获取DOM元素
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearBtn = document.getElementById('clear-btn');
const taskCount = document.getElementById('task-count');

// 待办事项数组
let todos = [];
let currentFilter = 'all';

// 从本地存储加载待办事项
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
        renderTodos();
    }
}

// 保存待办事项到本地存储
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 渲染待办事项列表
function renderTodos() {
    // 清空列表
    todoList.innerHTML = '';
    
    // 根据当前筛选条件过滤待办事项
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }
    
    // 渲染过滤后的待办事项
    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;
        
        li.innerHTML = `
            <input type="checkbox" class="checkbox" ${todo.completed ? 'checked' : ''}>
            <span class="todo-text">${todo.text}</span>
            <button class="delete-btn">×</button>
        `;
        
        todoList.appendChild(li);
        
        // 添加删除动画
        setTimeout(() => {
            li.style.opacity = '1';
        }, 10);
    });
    
    // 更新待办事项计数
    updateTaskCount();
}

// 更新待办事项计数
function updateTaskCount() {
    const activeCount = todos.filter(todo => !todo.completed).length;
    taskCount.textContent = `${activeCount} 个待办事项`;
}

// 添加新的待办事项
function addTodo() {
    const text = todoInput.value.trim();
    if (text) {
        const todo = {
            id: Date.now(),
            text: text,
            completed: false
        };
        
        todos.push(todo);
        saveTodos();
        renderTodos();
        
        // 清空输入框并聚焦
        todoInput.value = '';
        todoInput.focus();
        
        // 添加成功提示动画
        addBtn.classList.add('success');
        setTimeout(() => {
            addBtn.classList.remove('success');
        }, 300);
    }
}

// 切换待办事项完成状态
function toggleTodo(id) {
    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// 删除待办事项
function deleteTodo(id) {
    const todoElement = document.querySelector(`[data-id="${id}"]`);
    if (todoElement) {
        todoElement.style.opacity = '0';
        todoElement.style.height = '0';
        todoElement.style.marginBottom = '0';
        todoElement.style.paddingTop = '0';
        todoElement.style.paddingBottom = '0';
        todoElement.style.overflow = 'hidden';
        todoElement.style.transition = 'all 0.3s ease';
        
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }, 300);
    }
}

// 清除已完成的待办事项
function clearCompleted() {
    const completedTodos = todos.filter(todo => todo.completed);
    if (completedTodos.length > 0) {
        // 添加确认提示
        if (confirm(`确定要清除所有 ${completedTodos.length} 个已完成的待办事项吗？`)) {
            todos = todos.filter(todo => !todo.completed);
            saveTodos();
            renderTodos();
        }
    }
}

// 设置筛选条件
function setFilter(filter) {
    currentFilter = filter;
    
    // 更新筛选按钮状态
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTodos();
}

// 添加事件监听器
function initEventListeners() {
    // 添加按钮点击事件
    addBtn.addEventListener('click', addTodo);
    
    // 输入框回车事件
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
    
    // 待办列表点击事件（事件委托）
    todoList.addEventListener('click', (e) => {
        const todoElement = e.target.closest('.todo-item');
        if (!todoElement) return;
        
        const id = parseInt(todoElement.dataset.id);
        
        if (e.target.classList.contains('checkbox')) {
            toggleTodo(id);
        } else if (e.target.classList.contains('delete-btn')) {
            deleteTodo(id);
        }
    });
    
    // 筛选按钮点击事件
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            setFilter(btn.dataset.filter);
        });
    });
    
    // 清除已完成按钮点击事件
    clearBtn.addEventListener('click', clearCompleted);
}

// 初始化应用
function initApp() {
    initEventListeners();
    loadTodos();
    
    // 自动聚焦输入框
    todoInput.focus();
}

// 启动应用
initApp();