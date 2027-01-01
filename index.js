
require('dotenv').config();

const express = require('express');
const path = require('path');
const db = require('./database/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Task API routes
const taskRoutes = require('./routes/tasks');
app.use('/api/tasks', taskRoutes);

// Home route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        message: 'TaskFlow API is running successfully!',
        status: 'OK'
    });
});

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(500).json({
        message: 'Internal server error'
    });
});

// Start server after database connection
db.once('open', () => {
    app.listen(PORT, () => {
        console.log(`TaskFlow server running on port ${PORT}`);
    });
});
