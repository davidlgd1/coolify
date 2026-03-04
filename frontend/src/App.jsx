import { useState, useEffect } from 'react';
import './App.css';

const API_URL = '/api/tareas';

function App() {
  const [tareas, setTareas] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTareas = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setTareas(data);
    } catch (err) {
      console.error('Error al cargar tareas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTareas();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titulo.trim()) return;
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo, descripcion }),
      });
      if (res.ok) {
        setTitulo('');
        setDescripcion('');
        fetchTareas();
      }
    } catch (err) {
      console.error('Error al crear tarea:', err);
    }
  };

  const toggleCompletada = async (tarea) => {
    try {
      await fetch(`${API_URL}/${tarea.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completada: !tarea.completada }),
      });
      fetchTareas();
    } catch (err) {
      console.error('Error al actualizar tarea:', err);
    }
  };

  const eliminarTarea = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      fetchTareas();
    } catch (err) {
      console.error('Error al eliminar tarea:', err);
    }
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="header-icon">✦</div>
          <h1>Mis Tareas</h1>
          <p className="subtitle">Organiza tu día de forma simple</p>
        </header>

        <form className="form" onSubmit={handleSubmit}>
          <div className="form-group">
            <input
              id="input-titulo"
              type="text"
              placeholder="¿Qué necesitas hacer?"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="input input-title"
              required
            />
          </div>
          <div className="form-group">
            <textarea
              id="input-descripcion"
              placeholder="Añade una descripción (opcional)"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="input input-desc"
              rows="2"
            />
          </div>
          <button id="btn-crear" type="submit" className="btn-create">
            <span className="btn-icon">+</span>
            Añadir tarea
          </button>
        </form>

        <div className="tasks-section">
          <div className="tasks-header">
            <h2>Lista de tareas</h2>
            <span className="task-count">
              {tareas.filter(t => !t.completada).length} pendientes
            </span>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Cargando tareas...</p>
            </div>
          ) : tareas.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p>No hay tareas todavía</p>
              <span>¡Crea tu primera tarea arriba!</span>
            </div>
          ) : (
            <ul className="task-list">
              {tareas.map((tarea) => (
                <li key={tarea.id} className={`task-item ${tarea.completada ? 'completed' : ''}`}>
                  <button
                    className={`check-btn ${tarea.completada ? 'checked' : ''}`}
                    onClick={() => toggleCompletada(tarea)}
                    aria-label={tarea.completada ? 'Marcar como pendiente' : 'Marcar como completada'}
                  >
                    {tarea.completada && <span className="check-icon">✓</span>}
                  </button>
                  <div className="task-content">
                    <h3 className="task-title">{tarea.titulo}</h3>
                    {tarea.descripcion && (
                      <p className="task-desc">{tarea.descripcion}</p>
                    )}
                  </div>
                  <button
                    className="delete-btn"
                    onClick={() => eliminarTarea(tarea.id)}
                    aria-label="Eliminar tarea"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
