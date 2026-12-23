const express = require('express');
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const PORT = process.env.PORT || 5000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'todos.json');
fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

function load() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}
const save = (todos) => fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2));

const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/api/todos', (req, res) => res.json(load()));

app.post('/api/todos', (req, res) => {
  const text = String(req.body?.text ?? '').trim().slice(0, 200);
  if (!text) return res.status(400).json({ error: 'text is required' });
  const todo = { id: randomUUID(), text, done: false };
  save([...load(), todo]);
  res.status(201).json(todo);
});

app.patch('/api/todos/:id', (req, res) => {
  const todos = load();
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) return res.status(404).json({ error: 'not found' });
  todo.done = !todo.done;
  save(todos);
  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  save(load().filter((t) => t.id !== req.params.id));
  res.status(204).end();
});

app.listen(PORT, () => console.log(`API running on port ${PORT}`));
