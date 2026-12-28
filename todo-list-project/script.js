const state = { tasks: [], filter: 'all', nextId: 1 };
const form = document.querySelector('#taskForm');
const input = document.querySelector('#taskInput');
const addBtn = document.querySelector('#addBtn');
const list = document.querySelector('#taskList');
const empty = document.querySelector('#empty');
const count = document.querySelector('#count');
const filters = document.querySelector('.filters');

const digits = n => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

function render() {
  const remaining = state.tasks.filter(t => !t.done).length;
  count.textContent = `${digits(remaining)} کار فعال مانده`;

  const visible = state.tasks.filter(
    t => state.filter === 'all' || (state.filter === 'active' ? !t.done : t.done)
  );
  list.replaceChildren();

  visible.forEach(task => {
    const li = document.createElement('li');
    li.dataset.id = task.id;

    if (task.done) li.classList.add('done');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'check';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', 'تغییر وضعیت ' + task.text);

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.text;

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'delete';
    del.textContent = 'حذف';
    del.setAttribute('aria-label', 'حذف ' + task.text);

    li.append(checkbox, span, del);
    list.append(li);
  });

  empty.hidden = visible.length > 0;
  filters.querySelectorAll('button').forEach(b => {
    const active = b.dataset.filter === state.filter;
    b.classList.toggle('selected', active);
    b.setAttribute('aria-pressed', String(active));
  });
}

input.addEventListener('input', () => {
  addBtn.disabled = !input.value.trim();
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  state.tasks.push({ id: state.nextId++, text, done: false });
  input.value = '';
  addBtn.disabled = true;
  render();
  input.focus();
});

list.addEventListener('click', e => {
  const item = e.target.closest('li');
  if (!item) return;

  const id = Number(item.dataset.id);
  if (e.target.closest('.delete')) {
    state.tasks = state.tasks.filter(t => t.id !== id);
  } else if (e.target.matches('.check') || e.target.closest('.task-text')) {
    const task = state.tasks.find(t => t.id === id);
    if (task) task.done = !task.done;
  } else {
    return;
  }

  render();
});

filters.addEventListener('click', e => {
  const btn = e.target.closest('button[data-filter]');
  if (!btn) return;

  state.filter = btn.dataset.filter;
  render();
});

render();
