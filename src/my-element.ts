import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'

interface Todo {
  id: number
  text: string
  completed: boolean
  isRemoving?: boolean
}

/**
 * Todo List Element
 */
@customElement('my-element')
export class MyElement extends LitElement {
  @property({ type: Array })
  todos: Todo[] = []

  @property({ type: String })
  inputValue: string = ''

  private nextId = 1

  connectedCallback() {
    super.connectedCallback()
    this.loadTodos()
  }

  private loadTodos() {
    const saved = localStorage.getItem('todos')
    if (saved) {
      try {
        const data = JSON.parse(saved)
        this.todos = data.todos
        this.nextId = data.nextId
      } catch (e) {
        console.error('Erreur lors du chargement des todos:', e)
      }
    }
  }

  private saveTodos() {
    localStorage.setItem('todos', JSON.stringify({
      todos: this.todos,
      nextId: this.nextId
    }))
  }

  render() {
    return html`
      <div class="container">
        <h1>Ma Todo List</h1>
        
        <div class="input-group">
          <input
            type="text"
            placeholder="Ajouter une tâche..."
            @keydown=${this._handleKeydown}
            @input=${this._handleInput}
            .value=${this.inputValue}
          />
          <button @click=${this._addTodo}>Ajouter</button>
        </div>

        <div class="stats">
          <span>${this.todos.filter(t => !t.completed).length} tâche(s) restante(s)</span>
        </div>

        <ul class="todo-list">
          ${this.todos.map(todo => html`
            <li class="${todo.completed ? 'completed' : ''} ${todo.isRemoving ? 'removing' : ''}">
              <input
                type="checkbox"
                .checked=${todo.completed}
                @change=${() => this._toggleTodo(todo.id)}
              />
              <span>${todo.text}</span>
              <button class="delete" @click=${() => this._deleteTodo(todo.id)}>×</button>
            </li>
          `)}
        </ul>

        ${this.todos.length === 0
          ? html`<p class="empty">Aucune tâche. Ajoute-en une!</p>`
          : ''}
      </div>
    `
  }

  private _handleInput(e: Event) {
    const target = e.target as HTMLInputElement
    this.inputValue = target.value
  }

  private _handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      this._addTodo()
    }
  }

  private _addTodo() {
    if (this.inputValue.trim() === '') return

    const newTodo: Todo = {
      id: this.nextId++,
      text: this.inputValue.trim(),
      completed: false
    }

    this.todos = [...this.todos, newTodo]
    this.inputValue = ''
    this.saveTodos()
  }

  private _toggleTodo(id: number) {
    this.todos = this.todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    )
    this.saveTodos()
  }

  private _deleteTodo(id: number) {
    // Marquer comme en cours de suppression
    this.todos = this.todos.map(todo =>
      todo.id === id ? { ...todo, isRemoving: true } : todo
    )
    
    // Attendre la fin de l'animation avant de vraiment supprimer
    setTimeout(() => {
      this.todos = this.todos.filter(todo => todo.id !== id)
      this.saveTodos()
    }, 300)
  }

  static styles = css`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    @keyframes slideInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes slideOutDown {
      from {
        opacity: 1;
        transform: translateY(0);
      }
      to {
        opacity: 0;
        transform: translateY(20px);
      }
    }

    :host {
      --text: #1a1a1a;
      --text-h: #00A651;
      --bg: #ffffff;
      --border: #d9e0e8;
      --accent: #00A651;
      --accent-bg: rgba(0, 166, 81, 0.05);
      --accent-hover: #008a41;
      --gold: #D4AF37;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }

    .container {
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    h1 {
      color: var(--text-h);
      text-align: center;
      margin-bottom: 30px;
      font-size: 32px;
      font-weight: 700;
      letter-spacing: -0.5px;
      border-bottom: 3px solid var(--gold);
      padding-bottom: 20px;
    }

    .input-group {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }

    input[type="text"] {
      flex: 1;
      padding: 12px;
      border: 2px solid var(--border);
      border-radius: 6px;
      font-size: 16px;
      color: var(--text);
      background: var(--bg);
      transition: all 0.3s ease;
    }

    input[type="text"]:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 4px var(--accent-bg);
    }

    button {
      padding: 12px 24px;
      background: var(--accent);
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(0, 166, 81, 0.15);
    }

    button:hover {
      background: var(--accent-hover);
      box-shadow: 0 4px 12px rgba(0, 166, 81, 0.25);
      transform: translateY(-2px);
    }

    .stats {
      text-align: center;
      margin-bottom: 20px;
      color: var(--text-h);
      font-size: 14px;
      font-weight: 500;
      padding: 10px;
      background: var(--accent-bg);
      border-radius: 6px;
    }

    .todo-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    li {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px;
      margin-bottom: 8px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 6px;
      color: var(--text);
      transition: all 0.3s ease;
      animation: slideInUp 0.4s ease-out;
    }

    li.removing {
      animation: slideOutDown 0.3s ease-out forwards;
    }

    li:hover {
      border-color: var(--accent);
      box-shadow: 0 2px 8px rgba(0, 166, 81, 0.12);
      background: var(--accent-bg);
    }

    li.completed {
      opacity: 0.6;
    }

    li.completed span {
      text-decoration: line-through;
    }

    input[type="checkbox"] {
      width: 20px;
      height: 20px;
      cursor: pointer;
      accent-color: var(--accent);
    }

    li span {
      flex: 1;
      text-align: left;
    }

    .delete {
      width: 32px;
      height: 32px;
      padding: 0;
      background: transparent;
      color: #d9534f;
      border: 1px solid #d9534f;
      border-radius: 4px;
      font-size: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .delete:hover {
      background: #d9534f;
      color: white;
      border-color: #d9534f;
      box-shadow: 0 2px 6px rgba(217, 83, 79, 0.3);
    }

    .empty {
      text-align: center;
      color: var(--text);
      opacity: 0.6;
      margin-top: 40px;
      font-size: 16px;
    }
  `
}

declare global {
  interface HTMLElementTagNameMap {
    'my-element': MyElement
  }
}
