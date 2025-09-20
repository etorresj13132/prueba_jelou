const express = require('express');
const { Pool } = require('pg');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

// Conexión BBDD
const pool = new Pool({
    user: 'jelou',
    host: '172.20.0.10',
    database: 'jelou',
    password: 'admin',
    port: 5432,
});

app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Pagina Principal
app.get('/', (req, res) => {
    res.render('index', { message: null, error: null });
});

// Contexto usuario nuevo
app.post('/register', async (req, res) => {
    const { name, email } = req.body;
    if (!name || !email) {
        return res.render('index', { message: null, error: 'Por favor, completa todos los campos.' });
    }

    try {
        const result = await pool.query(
            'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
            [name, email]
        );
        res.render('index', { message: `Usuario ${result.rows[0].name} registrado con éxito.`, error: null });
    } catch (err) {
        console.error('Error al registrar usuario:', err);
        res.render('index', { message: null, error: 'Error al registrar el usuario.' });
    }
});

// Contexto buscar usuario
app.get('/search', async (req, res) => {
    const { query } = req.query;
    if (!query) {
        return res.render('search-results', { users: [], query: null });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE name ILIKE $1 OR email ILIKE $1',
            [`%${query}%`]
        );
        res.render('search-results', { users: result.rows, query: query });
    } catch (err) {
        console.error('Error al buscar usuarios:', err);
        res.render('search-results', { users: [], query: query, error: 'Error al realizar la búsqueda.' });
    }
});

// Contexto eliminar un usuario
app.post('/delete', async (req, res) => {
    const { id } = req.body;
    try {
        const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
        if (result.rowCount > 0) {
            res.redirect('/?message=Usuario eliminado con éxito.');
        } else {
            res.redirect('/?error=No se encontró el usuario para eliminar.');
        }
    } catch (err) {
        console.error('Error al eliminar usuario:', err);
        res.redirect('/?error=Error al eliminar el usuario.');
    }
});

// Contexto actualizar un usuario
app.post('/update', async (req, res) => {
    const { id, name, email } = req.body;
    try {
        const result = await pool.query(
            'UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *',
            [name, email, id]
        );
        if (result.rowCount > 0) {
            res.redirect('/?message=Usuario actualizado con éxito.');
        } else {
            res.redirect('/?error=No se encontró el usuario para actualizar.');
        }
    } catch (err) {
        console.error('Error al actualizar usuario:', err);
        res.redirect('/?error=Error al actualizar el usuario.');
    }
});

// Iniciar el servidor
app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
});