const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Database Setup
const db = new sqlite3.Database('./inventory.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize Database Tables
function initializeDatabase() {
    db.serialize(() => {
        // Inventory Table
        db.run(`
            CREATE TABLE IF NOT EXISTS inventory (
                id TEXT PRIMARY KEY,
                sku TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                unit TEXT NOT NULL,
                price REAL NOT NULL,
                quantity INTEGER NOT NULL,
                minStock INTEGER NOT NULL,
                reorderQty INTEGER DEFAULT 0,
                supplier TEXT,
                description TEXT,
                dateAdded TEXT NOT NULL
            )
        `);

        // Purchase History Table
        db.run(`
            CREATE TABLE IF NOT EXISTS purchase_history (
                id TEXT PRIMARY KEY,
                itemId TEXT NOT NULL,
                itemName TEXT NOT NULL,
                sku TEXT NOT NULL,
                quantity INTEGER NOT NULL,
                date TEXT NOT NULL,
                notes TEXT,
                timestamp TEXT NOT NULL,
                FOREIGN KEY (itemId) REFERENCES inventory(id)
            )
        `);

        // Notifications Table
        db.run(`
            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                itemId TEXT NOT NULL,
                type TEXT NOT NULL,
                message TEXT NOT NULL,
                isRead INTEGER DEFAULT 0,
                timestamp TEXT NOT NULL,
                FOREIGN KEY (itemId) REFERENCES inventory(id)
            )
        `);

        // Alert Settings Table
        db.run(`
            CREATE TABLE IF NOT EXISTS alert_settings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                emailEnabled INTEGER DEFAULT 0,
                emailAddress TEXT,
                alertFrequency TEXT DEFAULT 'immediate'
            )
        `);

        console.log('Database tables initialized');
    });
}

// ========================================
// Email Notification Setup
// ========================================

const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function sendEmailAlert(item, type) {
    const settings = await getAlertSettings();
    
    if (!settings.emailEnabled || !settings.emailAddress) {
        return;
    }

    let subject, html;
    
    if (type === 'low_stock') {
        subject = `Low Stock Alert: ${item.name}`;
        html = `
            <h2>Low Stock Alert</h2>
            <p><strong>${item.name}</strong> (SKU: ${item.sku}) is running low.</p>
            <p>Current Stock: ${item.quantity} ${item.unit}</p>
            <p>Minimum Stock: ${item.minStock} ${item.unit}</p>
            <p>Suggested Reorder: ${item.reorderQty || item.minStock} ${item.unit}</p>
            ${item.supplier ? `<p>Supplier: ${item.supplier}</p>` : ''}
        `;
    } else if (type === 'out_of_stock') {
        subject = `OUT OF STOCK: ${item.name}`;
        html = `
            <h2 style="color: #ef4444;">OUT OF STOCK ALERT</h2>
            <p><strong>${item.name}</strong> (SKU: ${item.sku}) is out of stock!</p>
            <p>Suggested Reorder: ${item.reorderQty || item.minStock} ${item.unit}</p>
            ${item.supplier ? `<p>Supplier: ${item.supplier}</p>` : ''}
            <p><em>Immediate action required.</em></p>
        `;
    }

    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: settings.emailAddress,
            subject: subject,
            html: html
        });
        console.log(`Email alert sent for ${item.name}`);
    } catch (error) {
        console.error('Error sending email:', error);
    }
}

function getAlertSettings() {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM alert_settings ORDER BY id DESC LIMIT 1', (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row || { emailEnabled: 0, emailAddress: null, alertFrequency: 'immediate' });
            }
        });
    });
}

// ========================================
// API Routes - Inventory
// ========================================

// Get all inventory items
app.get('/api/inventory', (req, res) => {
    db.all('SELECT * FROM inventory', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get single item
app.get('/api/inventory/:id', (req, res) => {
    db.get('SELECT * FROM inventory WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Item not found' });
            return;
        }
        res.json(row);
    });
});

// Add new item
app.post('/api/inventory', async (req, res) => {
    const item = req.body;
    
    const sql = `
        INSERT INTO inventory (id, sku, name, category, unit, price, quantity, minStock, reorderQty, supplier, description, dateAdded)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
        item.id,
        item.sku,
        item.name,
        item.category,
        item.unit,
        item.price,
        item.quantity,
        item.minStock,
        item.reorderQty || 0,
        item.supplier || '',
        item.description || '',
        item.dateAdded
    ];

    db.run(sql, params, async function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        // Check stock levels and send alerts
        if (item.quantity <= item.minStock) {
            const alertType = item.quantity === 0 ? 'out_of_stock' : 'low_stock';
            await sendEmailAlert(item, alertType);
            
            // Create notification
            db.run(
                'INSERT INTO notifications (itemId, type, message, timestamp) VALUES (?, ?, ?, ?)',
                [item.id, alertType, `${item.name} is ${alertType === 'out_of_stock' ? 'out of stock' : 'running low'}`, new Date().toISOString()]
            );
        }
        
        res.json({ id: item.id, message: 'Item added successfully' });
    });
});

// Update item
app.put('/api/inventory/:id', async (req, res) => {
    const item = req.body;
    
    const sql = `
        UPDATE inventory 
        SET name = ?, quantity = ?, price = ?, minStock = ?, reorderQty = ?, supplier = ?
        WHERE id = ?
    `;
    
    const params = [
        item.name,
        item.quantity,
        item.price,
        item.minStock,
        item.reorderQty,
        item.supplier,
        req.params.id
    ];

    db.run(sql, params, async function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        // Check stock levels and send alerts
        if (item.quantity <= item.minStock) {
            const alertType = item.quantity === 0 ? 'out_of_stock' : 'low_stock';
            await sendEmailAlert(item, alertType);
        }
        
        res.json({ message: 'Item updated successfully' });
    });
});

// Delete item
app.delete('/api/inventory/:id', (req, res) => {
    db.run('DELETE FROM inventory WHERE id = ?', [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        // Delete related notifications
        db.run('DELETE FROM notifications WHERE itemId = ?', [req.params.id]);
        
        res.json({ message: 'Item deleted successfully' });
    });
});

// ========================================
// API Routes - Purchase History
// ========================================

// Get all purchase history
app.get('/api/purchases', (req, res) => {
    db.all('SELECT * FROM purchase_history ORDER BY date DESC', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Record purchase
app.post('/api/purchases', async (req, res) => {
    const purchase = req.body;
    
    // Insert purchase record
    const sql = `
        INSERT INTO purchase_history (id, itemId, itemName, sku, quantity, date, notes, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
        purchase.id,
        purchase.itemId,
        purchase.itemName,
        purchase.sku,
        purchase.quantity,
        purchase.date,
        purchase.notes || '',
        purchase.timestamp
    ];

    db.run(sql, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        // Update inventory quantity
        db.run(
            'UPDATE inventory SET quantity = quantity + ? WHERE id = ?',
            [purchase.quantity, purchase.itemId],
            function(err) {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }
                
                res.json({ id: purchase.id, message: 'Purchase recorded successfully' });
            }
        );
    });
});

// ========================================
// API Routes - Notifications
// ========================================

// Get all notifications
app.get('/api/notifications', (req, res) => {
    db.all('SELECT * FROM notifications ORDER BY timestamp DESC LIMIT 50', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Mark notification as read
app.put('/api/notifications/:id/read', (req, res) => {
    db.run('UPDATE notifications SET isRead = 1 WHERE id = ?', [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Notification marked as read' });
    });
});

// ========================================
// API Routes - Alert Settings
// ========================================

// Get alert settings
app.get('/api/settings/alerts', async (req, res) => {
    try {
        const settings = await getAlertSettings();
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update alert settings
app.post('/api/settings/alerts', (req, res) => {
    const { emailEnabled, emailAddress, alertFrequency } = req.body;
    
    const sql = `
        INSERT INTO alert_settings (emailEnabled, emailAddress, alertFrequency)
        VALUES (?, ?, ?)
    `;
    
    db.run(sql, [emailEnabled ? 1 : 0, emailAddress, alertFrequency], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Settings updated successfully' });
    });
});

// ========================================
// API Routes - Reports & Analytics
// ========================================

// Get low stock items
app.get('/api/reports/low-stock', (req, res) => {
    db.all('SELECT * FROM inventory WHERE quantity <= minStock', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get inventory value by category
app.get('/api/reports/value-by-category', (req, res) => {
    const sql = `
        SELECT category, 
               SUM(quantity * price) as totalValue,
               COUNT(*) as itemCount
        FROM inventory
        GROUP BY category
        ORDER BY totalValue DESC
    `;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get purchase activity summary
app.get('/api/reports/purchase-activity', (req, res) => {
    const sql = `
        SELECT date, COUNT(*) as purchaseCount, SUM(quantity) as totalQuantity
        FROM purchase_history
        GROUP BY date
        ORDER BY date DESC
        LIMIT 30
    `;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// ========================================
// Scheduled Tasks
// ========================================

// Check for low stock items every hour
setInterval(async () => {
    db.all('SELECT * FROM inventory WHERE quantity <= minStock', [], async (err, rows) => {
        if (err) {
            console.error('Error checking stock levels:', err);
            return;
        }
        
        for (const item of rows) {
            const alertType = item.quantity === 0 ? 'out_of_stock' : 'low_stock';
            
            // Check if we already sent an alert recently (within last 24 hours)
            db.get(
                'SELECT * FROM notifications WHERE itemId = ? AND type = ? AND timestamp > datetime("now", "-24 hours")',
                [item.id, alertType],
                async (err, notification) => {
                    if (!notification) {
                        await sendEmailAlert(item, alertType);
                        
                        db.run(
                            'INSERT INTO notifications (itemId, type, message, timestamp) VALUES (?, ?, ?, ?)',
                            [item.id, alertType, `${item.name} is ${alertType === 'out_of_stock' ? 'out of stock' : 'running low'}`, new Date().toISOString()]
                        );
                    }
                }
            );
        }
    });
}, 3600000); // Every hour

// ========================================
// Serve Frontend
// ========================================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ========================================
// Start Server
// ========================================

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop');
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});
