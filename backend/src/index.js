const express = require('express');
const cors = require('cors');
const pool = require('./db');
const tareasRoutes = require('./routes/tareas');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/tareas', tareasRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Inicializar base de datos y arrancar servidor
async function initDB() {
    let retries = 10;
    while (retries > 0) {
        try {
            const conn = await pool.getConnection();
            await conn.query(`
        CREATE TABLE IF NOT EXISTS tareas (
          id INT AUTO_INCREMENT PRIMARY KEY,
          titulo VARCHAR(255) NOT NULL,
          descripcion TEXT DEFAULT '',
          completada BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
            conn.release();
            console.log('Base de datos inicializada correctamente');
            return;
        } catch (err) {
            console.log(`Esperando a la base de datos... (${retries} intentos restantes)`);
            retries--;
            await new Promise(resolve => setTimeout(resolve, 3000));
        }
    }
    console.error('No se pudo conectar a la base de datos');
    process.exit(1);
}

initDB().then(() => {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Servidor corriendo en http://0.0.0.0:${PORT}`);
    });
});
