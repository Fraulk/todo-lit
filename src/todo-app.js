import { LitElement, html, css } from 'https://unpkg.com/lit@2?module';

class TodoApp extends LitElement {
  static properties = {
    todos: { type: Array },
    newTodo: { type: String }
  };

  static styles = css`
    :host { display:block; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; max-width:600px; margin:2rem auto; padding:1rem; }
    .app { background:white; border-radius:8px; box-shadow: 0 2px 10px rgba(0,0,0,.08); padding:1rem; }
    h1 { margin:0 0 1rem; font-size:1.25rem; text-align:center;}
    form { display:flex; gap:.5rem; }
    input[type="text"] { flex:1; padding:.6rem; border-radius:4px; border:1px solid #ddd; }
    button { padding:.6rem .8rem; border-radius:4px; border: none; background:#0078d4; color:white; cursor:pointer; }
    ul{ list-style:none; padding:0; margin:1rem 0 0; }
    li{ display:flex; align-items:center; gap:.6rem; padding:.45rem .5rem; border-bottom:1px solid #f0f0f0; }
    li.completed { color:#888; text-decoration:line-through; }
    .actions { margin-top:.75rem; display:flex; gap:.5rem; justify-content:space-between; align-items:center; }
    .small-btn { background:#eee; color:#111; border:none; padding:.4rem .6rem; border-radius:4px; cursor:pointer; }
    .delete { background:#e53935; color:white; }
  `;

  constructor() {
    super();
    try {
      this.todos = JSON.parse(localStorage.getItem('todos') || '[]');
    } catch (e) {
      this.todos = [];
    }
    this.newTodo = '';
  }

  render() {
    return html`
      <div class="app">
        <h1>Todo List</h1>
        <form @submit=${this.addTodo}>
          <input type="text" placeholder="Nouvelle tâche..." .value=${this.newTodo} @input=${this._onInput} />
          <button type="submit">Ajouter</button>
        </form>

        ${this.todos.length ? html`
          <ul>
            ${this.todos.map(todo => html`
              <li class=${todo.done ? 'completed' : ''}>
                <input type="checkbox" .checked=${todo.done} @change=${() => this.toggleTodo(todo.id)} />
                <span>${todo.text}</span>
                <button @click=${() => this.deleteTodo(todo.id)} class="small-btn delete">Suppr</button>
              </li>
            `)}
          </ul>
          <div class="actions">
            <div>
              <button class="small-btn" @click=${this.toggleAll}>Tout cocher</button>
              <button class="small-btn" @click=${this.clearCompleted}>Suppr. terminés</button>
            </div>
            <div>${this.todos.filter(t => !t.done).length} tâches restantes</div>
          </div>
        ` : html`<p>Aucune tâche. Ajoutez-en une !</p>`}
      </div>
    `;
  }

  _onInput(e) {
    this.newTodo = e.target.value;
  }

  addTodo(e) {
    e.preventDefault();
    const text = this.newTodo.trim();
    if (!text) return;
    const newItem = { id: Date.now(), text, done: false };
    this.todos = [...this.todos, newItem];
    this.newTodo = '';
    this._save();
  }

  toggleTodo(id) {
    this.todos = this.todos.map(t => t.id === id ? { ...t, done: !t.done } : t);
    this._save();
  }

  deleteTodo(id) {
    this.todos = this.todos.filter(t => t.id !== id);
    this._save();
  }

  clearCompleted() {
    this.todos = this.todos.filter(t => !t.done);
    this._save();
  }

  toggleAll() {
    const allDone = this.todos.length > 0 && this.todos.every(t => t.done);
    this.todos = this.todos.map(t => ({ ...t, done: !allDone }));
    this._save();
  }

  _save() {
    localStorage.setItem('todos', JSON.stringify(this.todos));
    this.requestUpdate();
  }
}

customElements.define('todo-app', TodoApp);
