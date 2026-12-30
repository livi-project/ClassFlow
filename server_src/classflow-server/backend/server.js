const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config();

const { pool, initDb } = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend from the public folder
app.use(express.static(path.join(__dirname, '..', 'public')));

const ok = (res, data, message = 'Success', code = 200) =>
    res.status(code).json({ success: true, message, data });

const fail = (res, message, code = 400) =>
    res.status(code).json({ success: false, message, data: null });

// Authentication middleware
function auth(req, res, next) {
    const h = req.headers.authorization || '';

    if (!h.startsWith('Bearer ')) {
        return fail(res, 'No token', 401);
    }

    try {
        req.user = jwt.verify(
            h.slice(7),
            process.env.JWT_SECRET
        );
        next();
    } catch {
        return fail(res, 'Invalid token', 401);
    }
}

// Health check
app.get('/api/health', (req, res) =>
    ok(res, { status: 'running' })
);

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return fail(res, 'Name, email and password required');
        }

        const hash = await bcrypt.hash(password, 10);

        const [result] = await pool.query(
            'INSERT INTO users(name,email,password) VALUES(?,?,?)',
            [name, email, hash]
        );

        ok(res, { id: result.insertId, name, email }, 'Registered', 201);
    } catch (e) {
        fail(
            res,
            e.code === 'ER_DUP_ENTRY'
                ? 'Email already registered'
                : e.message
        );
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const [rows] = await pool.query(
            'SELECT * FROM users WHERE email=?',
            [email]
        );

        if (
            !rows.length ||
            !(await bcrypt.compare(password, rows[0].password))
        ) {
            return fail(res, 'Wrong email or password', 401);
        }

        const user = rows[0];

        const token = jwt.sign(
            { id: user.id, name: user.name, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        ok(
            res,
            {
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            },
            'Logged in'
        );
    } catch (e) {
        fail(res, e.message, 500);
    }
});

// User profile
app.get('/api/auth/profile', auth, (req, res) =>
    ok(res, req.user)
);

// Get all tasks
app.get('/api/tasks', auth, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT * FROM tasks
             WHERE user_id=?
             ORDER BY deadline IS NULL, deadline, created_at DESC`,
            [req.user.id]
        );

        ok(res, rows);
    } catch (e) {
        fail(res, e.message, 500);
    }
});

// Get one task
app.get('/api/tasks/:id', auth, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM tasks WHERE id=? AND user_id=?',
            [req.params.id, req.user.id]
        );

        if (!rows.length) {
            return fail(res, 'Task not found', 404);
        }

        ok(res, rows[0]);
    } catch (e) {
        fail(res, e.message, 500);
    }
});

// Add task
app.post('/api/tasks', auth, async (req, res) => {
    try {
        const {
            title,
            description = '',
            category = 'Assignments',
            priority = 'Medium',
            status = 'To Do',
            deadline = null
        } = req.body;

        if (!title) {
            return fail(res, 'Title required');
        }

        const [result] = await pool.query(
            `INSERT INTO tasks
            (user_id,title,description,category,priority,status,deadline)
            VALUES(?,?,?,?,?,?,?)`,
            [
                req.user.id,
                title,
                description,
                category,
                priority,
                status,
                deadline || null
            ]
        );

        const [rows] = await pool.query(
            'SELECT * FROM tasks WHERE id=?',
            [result.insertId]
        );

        ok(res, rows[0], 'Task created', 201);
    } catch (e) {
        fail(res, e.message);
    }
});

// Edit task
app.put('/api/tasks/:id', auth, async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            priority,
            status,
            deadline
        } = req.body;

        const [result] = await pool.query(
            `UPDATE tasks SET
            title=COALESCE(?,title),
            description=COALESCE(?,description),
            category=COALESCE(?,category),
            priority=COALESCE(?,priority),
            status=COALESCE(?,status),
            deadline=?
            WHERE id=? AND user_id=?`,
            [
                title,
                description,
                category,
                priority,
                status,
                deadline || null,
                req.params.id,
                req.user.id
            ]
        );

        if (!result.affectedRows) {
            return fail(res, 'Task not found', 404);
        }

        const [rows] = await pool.query(
            'SELECT * FROM tasks WHERE id=?',
            [req.params.id]
        );

        ok(res, rows[0], 'Task updated');
    } catch (e) {
        fail(res, e.message);
    }
});

// Delete task
app.delete('/api/tasks/:id', auth, async (req, res) => {
    try {
        const [result] = await pool.query(
            'DELETE FROM tasks WHERE id=? AND user_id=?',
            [req.params.id, req.user.id]
        );

        if (!result.affectedRows) {
            return fail(res, 'Task not found', 404);
        }

        ok(res, null, 'Task deleted');
    } catch (e) {
        fail(res, e.message, 500);
    }
});

// Dashboard statistics
app.get('/api/dashboard', auth, async (req, res) => {
    try {
        const [[data]] = await pool.query(
            `SELECT
            COUNT(*) total,
            SUM(status='Completed') completed,
            SUM(status='In Progress') inProgress,
            SUM(status='To Do') todo,
            SUM(priority='High' AND status!='Completed') highPriority
            FROM tasks WHERE user_id=?`,
            [req.user.id]
        );

        ok(res, data);
    } catch (e) {
        fail(res, e.message, 500);
    }
});

// Progress
app.get('/api/progress', auth, async (req, res) => {
    try {
        const [[data]] = await pool.query(
            `SELECT COUNT(*) total,
            SUM(status='Completed') completed
            FROM tasks WHERE user_id=?`,
            [req.user.id]
        );

        const percent = data.total
            ? Math.round(data.completed / data.total * 100)
            : 0;

        ok(res, { ...data, percent });
    } catch (e) {
        fail(res, e.message, 500);
    }
});

// Start server
const port = process.env.PORT || 3000;

initDb()
    .then(() => {
        app.listen(port, () => {
            console.log(
                `ClassFlow backend running at http://localhost:${port}/api`
            );
        });
    })
    .catch(e => {
        console.error('Database error:', e.message);
        console.error('Check MySQL and your .env settings.');
        process.exit(1);
    });