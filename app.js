
let state = {
  todos: [],  
  filter: 'all'   
};

const addTodo = (todos, text) => {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  const newTodo = {
    id: String(Date.now()), 
    text: trimmed,
    done: false
  };
  return [...todos, newTodo];
};

const toggleTodo = (todos, id) =>
  todos.map(t => t.id === id ? { ...t, done: !t.done } : t);

const deleteTodo = (todos, id) => todos.filter(t => t.id !== id);

const clearCompleted = (todos) => todos.filter(t => !t.done);

const filterTodos = (todos, filter) => {
  if (filter === 'active') return todos.filter(t => !t.done);
  if (filter === 'completed') return todos.filter(t => t.done);
  return todos;
};

const updateTodos = (transform) => {

  const newTodos = transform(state.todos);
  state = { ...state, todos: newTodos }; 
  render(); 
};

const setFilter = (filter) => {
  state = { ...state, filter };
  render();
};

const todoListEl = document.getElementById('todoList');
const counterEl = document.getElementById('counter');
const filtersEls = document.querySelectorAll('.filter');

function render() {
  const visible = filterTodos(state.todos, state.filter);

  todoListEl.innerHTML = '';

  visible.forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '');
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.className = 'toggle-checkbox';
    checkbox.setAttribute('aria-label', 'Отметить задачу');

    const span = document.createElement('div');
    span.className = 'text';
    span.textContent = todo.text;

    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.textContent = 'Удалить';
    del.setAttribute('aria-label', 'Удалить задачу');

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(del);
    todoListEl.appendChild(li);
  });

  const total = state.todos.length;
  counterEl.textContent = `${total} ${declOfNum(total, ['задача', 'задачи', 'задач'])}`;

  filtersEls.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === state.filter);
  });
}

function declOfNum(number, titles) {
  const n = Math.abs(number) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return titles[2];
  if (n1 > 1 && n1 < 5) return titles[1];
  if (n1 === 1) return titles[0];
  return titles[2];
}

const inputEl = document.getElementById('newTodo');
const addBtn = document.getElementById('addBtn');
const clearCompletedBtn = document.getElementById('clearCompleted');

addBtn.addEventListener('click', () => {
  const text = inputEl.value;
  updateTodos(todos => addTodo(todos, text)); 
  inputEl.value = '';
  inputEl.focus();
});

inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    addBtn.click();
  }
});

todoListEl.addEventListener('click', (e) => {
  const li = e.target.closest('.todo-item');
  if (!li) return;
  const id = li.dataset.id;

  if (e.target.matches('.toggle-checkbox')) {
    updateTodos(todos => toggleTodo(todos, id));
  } else if (e.target.matches('.delete-btn')) {
    updateTodos(todos => deleteTodo(todos, id));
  }
});

filtersEls.forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

clearCompletedBtn.addEventListener('click', () => {
  updateTodos(todos => clearCompleted(todos));
});

render();