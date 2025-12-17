import './style.css'
import type { FormEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'

type Priority = 'low' | 'medium' | 'high'
type Filter = 'all' | 'active' | 'completed'

type Todo = {
  id: string
  title: string
  description?: string
  completed: boolean
  createdAt: string
  priority: Priority
}

const PRIORITY_LABEL: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`

const STORAGE_KEY = 'premium-todo-app'

export function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const parsed = JSON.parse(raw) as Todo[]
      setTodos(parsed)
    } catch {
      // ignore invalid storage
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const filteredTodos = useMemo(() => {
    return todos.filter((t: Todo) => {
      if (filter === 'active' && t.completed) return false
      if (filter === 'completed' && !t.completed) return false
      if (!query.trim()) return true
      const q = query.toLowerCase()
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description ?? '').toLowerCase().includes(q)
      )
    })
  }, [todos, filter, query])

  const stats = useMemo(() => {
    const total = todos.length
    const completed = todos.filter((t) => t.completed).length
    const active = total - completed
    return { total, completed, active }
  }, [todos])

  const handleAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title.trim()) return
    const next: Todo = {
      id: createId(),
      title: title.trim(),
      description: description.trim() || undefined,
      completed: false,
      createdAt: new Date().toISOString(),
      priority,
    }
    setTodos((prev) => [next, ...prev])
    setTitle('')
    setDescription('')
    setPriority('medium')
  }

  const toggleTodo = (id: string) => {
    setTodos((prev: Todo[]) =>
      prev.map((t: Todo) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
            }
          : t,
      ),
    )
  }

  const removeTodo = (id: string) => {
    setTodos((prev: Todo[]) => prev.filter((t: Todo) => t.id !== id))
  }

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed))
  }

  const setTodoPriority = (id: string, value: Priority) => {
    setTodos((prev: Todo[]) =>
      prev.map((t: Todo) => (t.id === id ? { ...t, priority: value } : t)),
    )
  }

  return (
    <div className="shell">
      <div className="shell-gradient" />
      <header className="shell-header">
        <div>
          <p className="eyebrow">Today</p>
          <h1 className="shell-title">Your Focus Board</h1>
          <p className="shell-subtitle">
            Capture tasks, prioritize with intent, and glide through your day with a calm,
            premium workspace.
          </p>
        </div>
        <div className="stats-card">
          <div className="stats-row">
            <div className="stats-item">
              <span className="stats-label">Active</span>
              <span className="stats-value">{stats.active}</span>
            </div>
            <div className="stats-item">
              <span className="stats-label">Completed</span>
              <span className="stats-value">{stats.completed}</span>
            </div>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div
              className="progress-bar"
              style={{
                width:
                  stats.total === 0
                    ? '0%'
                    : `${Math.round((stats.completed / stats.total) * 100)}%`,
              }}
            />
          </div>
          <p className="progress-caption">
            {stats.total === 0
              ? 'Create your first task to get started.'
              : stats.completed === stats.total
                ? 'Beautiful. Everything for today is complete.'
                : 'A few focused steps away from done.'}
          </p>
        </div>
      </header>

      <main className="shell-main">
        <section className="panel panel-primary" aria-label="Create a new task">
          <form onSubmit={handleAdd} className="task-form">
            <div className="task-form-main">
              <input
                className="input title-input"
                placeholder="What would you like to get done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <button type="submit" className="button button-primary">
                Add task
              </button>
            </div>
            <div className="task-form-secondary">
              <textarea
                className="input description-input"
                placeholder="Optional notes or context…"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="task-form-meta">
                <div className="pill-group" aria-label="Select priority">
                  {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={
                        'pill ' + (priority === p ? 'pill-active pill-' + p : 'pill-' + p)
                      }
                      onClick={() => setPriority(p)}
                    >
                      {PRIORITY_LABEL[p]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </form>
        </section>

        <section className="panel panel-secondary" aria-label="Task list">
          <div className="toolbar">
            <div className="filters">
              {(['all', 'active', 'completed'] as Filter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={
                    'chip ' +
                    (filter === f ? 'chip-active' : '') +
                    (f === 'completed' ? ' chip-ghost' : '')
                  }
                  onClick={() => setFilter(f)}
                >
                  {f === 'all'
                    ? 'All'
                    : f === 'active'
                      ? 'Active'
                      : 'Completed'}
                </button>
              ))}
            </div>
            <div className="toolbar-right">
              <div className="search">
                <span className="search-icon">⌕</span>
                <input
                  className="search-input"
                  placeholder="Search tasks"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="link-button"
                onClick={clearCompleted}
                disabled={stats.completed === 0}
              >
                Clear completed
              </button>
            </div>
          </div>

          {filteredTodos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-orb" />
              <h2>No tasks yet</h2>
              <p>
                Add what matters most right now. Start small, keep it intentional, and
                enjoy a calm list.
              </p>
            </div>
          ) : (
            <ul className="todo-list">
              {filteredTodos.map((todo) => (
                <li
                  key={todo.id}
                  className={
                    'todo-item ' +
                    (todo.completed ? 'todo-completed ' : '') +
                    'priority-' +
                    todo.priority
                  }
                >
                  <label className="todo-main">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                    />
                    <div className="todo-content">
                      <div className="todo-title-row">
                        <span className="todo-title">{todo.title}</span>
                        <span className="priority-dot" aria-hidden="true" />
                      </div>
                      {todo.description && (
                        <p className="todo-description">{todo.description}</p>
                      )}
                    </div>
                  </label>
                  <div className="todo-meta">
                    <select
                      className="priority-select"
                      value={todo.priority}
                      onChange={(e) =>
                        setTodoPriority(todo.id, e.target.value as Priority)
                      }
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => removeTodo(todo.id)}
                      aria-label="Delete task"
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}

export default App


