
const express = require('express');
const router = express.Router();
const db = require('../database/database');

// GET all tasks with search, filter and pagination
router.get('/', (req, res) => {
    const {
        search = '',
        status = '',
        priority = '',
        page = 1,
        limit = 5
    } = req.query;

    const pageNumber = Math.max(1, parseInt(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, parseInt(limit) || 5));
    const offset = (pageNumber - 1) * limitNumber;

    let conditions = [];
    let params = [];

    if (search.trim()) {
        conditions.push('(title LIKE ? OR description LIKE ?)');
        params.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (status) {
        conditions.push('status = ?');
        params.push(status);
    }

    if (priority) {
        conditions.push('priority = ?');
        params.push(priority);
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

    db.get(
        `SELECT COUNT(*) AS total FROM tasks ${whereClause}`,
        params,
        (err, countResult) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to count tasks'
                });
            }

            db.all(
                `SELECT * FROM tasks ${whereClause}
                 ORDER BY created_at DESC
                 LIMIT ? OFFSET ?`,
                [...params, limitNumber, offset],
                (err, tasks) => {
                    if (err) {
                        return res.status(500).json({
                            message: 'Failed to fetch tasks'
                        });
                    }

                    res.json({
                        tasks,
                        total: countResult.total,
                        page: pageNumber,
                        limit: limitNumber,
                        totalPages: Math.ceil(
                            countResult.total / limitNumber
                        )
                    });
                }
            );
        }
    );
});

// GET single task
router.get('/:id', (req, res) => {
    db.get(
        'SELECT * FROM tasks WHERE id = ?',
        [req.params.id],
        (err, task) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to fetch task'
                });
            }

            if (!task) {
                return res.status(404).json({
                    message: 'Task not found'
                });
            }

            res.json(task);
        }
    );
});

// CREATE task
router.post('/', (req, res) => {
    const {
        title,
        description = '',
        status = 'Pending',
        priority = 'Medium',
        due_date = null
    } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
            message: 'Valid task title is required'
        });
    }

    if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
        return res.status(400).json({
            message: 'Invalid task status'
        });
    }

    if (!['Low', 'Medium', 'High'].includes(priority)) {
        return res.status(400).json({
            message: 'Invalid task priority'
        });
    }

    db.run(
        `INSERT INTO tasks
         (title, description, status, priority, due_date)
         VALUES (?, ?, ?, ?, ?)`,
        [title.trim(), description, status, priority, due_date],
        function (err) {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to create task'
                });
            }

            db.get(
                'SELECT * FROM tasks WHERE id = ?',
                [this.lastID],
                (err, task) => {
                    if (err) {
                        return res.status(500).json({
                            message: 'Task created but could not be retrieved'
                        });
                    }

                    res.status(201).json({
                        message: 'Task created successfully',
                        task
                    });
                }
            );
        }
    );
});

// UPDATE task
router.put('/:id', (req, res) => {
    const {
        title,
        description = '',
        status,
        priority,
        due_date = null
    } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
            message: 'Valid task title is required'
        });
    }

    if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
        return res.status(400).json({
            message: 'Invalid task status'
        });
    }

    if (!['Low', 'Medium', 'High'].includes(priority)) {
        return res.status(400).json({
            message: 'Invalid task priority'
        });
    }

    db.run(
        `UPDATE tasks
         SET title = ?,
             description = ?,
             status = ?,
             priority = ?,
             due_date = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
            title.trim(),
            description,
            status,
            priority,
            due_date,
            req.params.id
        ],
        function (err) {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to update task'
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    message: 'Task not found'
                });
            }

            db.get(
                'SELECT * FROM tasks WHERE id = ?',
                [req.params.id],
                (err, task) => {
                    if (err) {
                        return res.status(500).json({
                            message: 'Failed to retrieve updated task'
                        });
                    }

                    res.json({
                        message: 'Task updated successfully',
                        task
                    });
                }
            );
        }
    );
});

// DELETE task
router.delete('/:id', (req, res) => {
    db.run(
        'DELETE FROM tasks WHERE id = ?',
        [req.params.id],
        function (err) {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to delete task'
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    message: 'Task not found'
                });
            }

            res.json({
                message: 'Task deleted successfully'
            });
        }
    );
});

module.exports = router;
