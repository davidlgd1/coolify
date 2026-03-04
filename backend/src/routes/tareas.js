const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/tareas - Listar todas las tareas
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM tareas ORDER BY created_at DESC');
        // Convertir campo completada a boolean (mysql2 devuelve 0/1)
        const tareas = rows.map(r => ({ ...r, completada: !!r.completada }));
        res.json(tareas);
    } catch (err) {
        console.error('Error al obtener tareas:', err);
        res.status(500).json({ error: 'Error al obtener tareas' });
    }
});

// POST /api/tareas - Crear una tarea
router.post('/', async (req, res) => {
    const { titulo, descripcion } = req.body;
    if (!titulo) {
        return res.status(400).json({ error: 'El título es obligatorio' });
    }
    try {
        const [result] = await pool.query(
            'INSERT INTO tareas (titulo, descripcion) VALUES (?, ?)',
            [titulo, descripcion || '']
        );
        const [rows] = await pool.query('SELECT * FROM tareas WHERE id = ?', [result.insertId]);
        const tarea = { ...rows[0], completada: !!rows[0].completada };
        res.status(201).json(tarea);
    } catch (err) {
        console.error('Error al crear tarea:', err);
        res.status(500).json({ error: 'Error al crear tarea' });
    }
});

// PUT /api/tareas/:id - Actualizar estado de una tarea
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { completada } = req.body;
    try {
        const [result] = await pool.query('UPDATE tareas SET completada = ? WHERE id = ?', [completada, id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }
        const [rows] = await pool.query('SELECT * FROM tareas WHERE id = ?', [id]);
        const tarea = { ...rows[0], completada: !!rows[0].completada };
        res.json(tarea);
    } catch (err) {
        console.error('Error al actualizar tarea:', err);
        res.status(500).json({ error: 'Error al actualizar tarea' });
    }
});

// DELETE /api/tareas/:id - Eliminar una tarea
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await pool.query('DELETE FROM tareas WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }
        res.json({ message: 'Tarea eliminada' });
    } catch (err) {
        console.error('Error al eliminar tarea:', err);
        res.status(500).json({ error: 'Error al eliminar tarea' });
    }
});

module.exports = router;
