/* Простой SPA "Список задач" с применением принципов функционального программирования.
   Комментарии — подробно, чтобы ты мог объяснить код на защите. */

// ---------- state (единственное место, где храним текущее состояние приложения) ----------
let state = {
  todos: [],         // массив задач: { id: string, text: string, done: boolean }
  filter: 'all'      // 'all' | 'active' | 'completed'
};

// ---------- ЧИСТЫЕ функции для работы со списком (они НЕ изменяют входные данные) ----------

/*
 addTodo(todos, text) -> возвращает НОВЫЙ массив todos с добавленной задачей.
 Использует spread-оператор — это иммутабельная операция.
 */
const addTodo = (todos, text) => {
  const trimmed = text.trim();
  if (!trimmed) return todos; // если пустая строка — возвращаем тот же список (чисто)
  const newTodo = {
    id: String(Date.now()), // генерация id — небольшая "побочная" операция, но простая и понятная
    text: trimmed,
    done: false
  };
  return [...todos, newTodo];
};

/*
 toggleTodo(todos, id) -> возвращает НОВЫЙ массив, где задача с id имеет противоположное done.
 Это чистая функция: для одних и тех же входов всегда вернёт один и тот же результат, и не меняет вход.
 */
const toggleTodo = (todos, id) =>
  todos.map(t => t.id === id ? { ...t, done: !t.done } : t);

/*
 deleteTodo(todos, id) -> новый массив без задачи с данным id.
 */
const deleteTodo = (todos, id) => todos.filter(t => t.id !== id);

/*
 clearCompleted(todos) -> новый массив без выполненных задач.
 */
const clearCompleted = (todos) => todos.filter(t => !t.done);

/*
 filterTodos(todos, filter) -> чистая функция, возвращает отфильтрованный массив
 */
const filterTodos = (todos, filter) => {
  if (filter === 'active') return todos.filter(t => !t.done);
  if (filter === 'completed') return todos.filter(t => t.done);
  return todos;
};

// ---------- Функция высшего порядка: применяем трансформацию к текущему списку ----------
/*
 updateTodos(transform)
 - transform: функция (todos) => newTodos
 Эта функция демонстрирует HOF: мы передаём функцию-трансформер, которая описывает, как
 нужно изменить todos. updateTodos выполняет "одно место изменения" и рендерит.
 */
const updateTodos = (transform) => {
  // transform не должен мутировать вход — мы ожидаем чистую функцию
  const newTodos = transform(state.todos);
  state = { ...state, todos: newTodos }; // заменяем состояние на новый объект (иммутабельно)
  render(); // побочный эффект: обновляем DOM
};

// ---------- Управление фильтром (небольшой имупурный код — меняем state.filter) ----------
const setFilter = (filter) => {
  state = { ...state, filter };
  render();
};

// ---------- Рисуем DOM: функция render (импурная — меняет DOM) ----------
const todoListEl = document.getElementById('todoList');
const counterEl = document.getElementById('counter');
const filtersEls = document.querySelectorAll('.filter');

function render() {
  const visible = filterTodos(state.todos, state.filter);

  // очищаем список и заново создаём элементы — это простой и понятный способ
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

  // обновим счётчик
  const total = state.todos.length;
  counterEl.textContent = `${total} ${declOfNum(total, ['задача', 'задачи', 'задач'])}`;

  // подсветим активный фильтр
  filtersEls.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === state.filter);
  });
}

/* Небольшая функция для корректного склонения слова "задача" */
function declOfNum(number, titles) {
  const n = Math.abs(number) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return titles[2];
  if (n1 > 1 && n1 < 5) return titles[1];
  if (n1 === 1) return titles[0];
  return titles[2];
}

// ---------- Привязка событий (обработчики) ----------
const inputEl = document.getElementById('newTodo');
const addBtn = document.getElementById('addBtn');
const clearCompletedBtn = document.getElementById('clearCompleted');

addBtn.addEventListener('click', () => {
  const text = inputEl.value;
  updateTodos(todos => addTodo(todos, text)); // HOF: передаём чистую функцию addTodo
  inputEl.value = '';
  inputEl.focus();
});

inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    addBtn.click();
  }
});

// делегирование кликов в списке задач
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

// фильтры
filtersEls.forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

// очистка выполненных
clearCompletedBtn.addEventListener('click', () => {
  updateTodos(todos => clearCompleted(todos));
});

// ---------- начальная отрисовка ----------
render();

/* === Примечание по чистым/нечистым функциям ===
 - Чистые: toggleTodo, deleteTodo, clearCompleted, filterTodos — они не меняют вход.
 - addTodo использует Date.now() для id — это небольшая побочная операция (id зависит от времени).
   Если нужно полностью чисто — можно передавать id как аргумент извне.
 - render и обработчики — импурные: они обновляют DOM и state (побочные эффекты).
   В функциональном дизайне часто разделяют "чистые трансформации состояния" и "эффекты/рендер".
*/
