// ========================================
// Inventory Management System
// Main Application Logic
// ========================================

class InventoryManager {
    constructor() {
        this.inventory = [];
        this.purchaseHistory = [];
        this.notifications = [];
        this.init();
    }

    init() {
        this.loadData();
        this.initEventListeners();
        this.updateDashboard();
        this.checkLowStock();
        this.renderInventory();
        
        // Set default date for purchase form
        document.getElementById('purchaseDate').valueAsDate = new Date();
    }

    // ========================================
    // Data Management
    // ========================================
    
    loadData() {
        const savedInventory = localStorage.getItem('inventory');
        const savedHistory = localStorage.getItem('purchaseHistory');
        
        if (savedInventory) {
            this.inventory = JSON.parse(savedInventory);
        }
        
        if (savedHistory) {
            this.purchaseHistory = JSON.parse(savedHistory);
        }
    }

    saveData() {
        localStorage.setItem('inventory', JSON.stringify(this.inventory));
        localStorage.setItem('purchaseHistory', JSON.stringify(this.purchaseHistory));
    }

    // ========================================
    // Event Listeners
    // ========================================
    
    initEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchView(e.target.dataset.view));
        });

        // Add Item Form
        document.getElementById('addItemForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addItem();
        });

        // Purchase Form
        document.getElementById('purchaseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.recordPurchase();
        });

        // Edit Item Form
        document.getElementById('editItemForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEditedItem();
        });

        // Modal Controls
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelEdit').addEventListener('click', () => this.closeModal());

        // Search & Filter
        document.getElementById('searchInventory').addEventListener('input', (e) => {
            this.filterInventory();
        });
        
        document.getElementById('filterCategory').addEventListener('change', () => {
            this.filterInventory();
        });
        
        document.getElementById('filterStock').addEventListener('change', () => {
            this.filterInventory();
        });

        // History Filters
        document.getElementById('filterHistoryBtn').addEventListener('click', () => {
            this.filterHistory();
        });
        
        document.getElementById('clearFilterBtn').addEventListener('click', () => {
            document.getElementById('filterStartDate').value = '';
            document.getElementById('filterEndDate').value = '';
            this.renderHistory();
        });

        // Barcode Generator
        document.getElementById('generateBarcodeBtn').addEventListener('click', () => {
            this.generateBarcode();
        });
        
        document.getElementById('downloadBarcodeBtn').addEventListener('click', () => {
            this.downloadBarcode();
        });
        
        document.getElementById('printBarcodeBtn').addEventListener('click', () => {
            this.printBarcode();
        });

        // Export Functions
        document.getElementById('exportInventoryBtn').addEventListener('click', () => {
            this.exportToCSV('inventory');
        });
        
        document.getElementById('exportHistoryBtn').addEventListener('click', () => {
            this.exportToCSV('history');
        });
    }

    // ========================================
    // Navigation
    // ========================================
    
    switchView(viewName) {
        // Update active nav button
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.closest('.nav-btn').classList.add('active');

        // Update active view
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById(viewName).classList.add('active');

        // Update content based on view
        if (viewName === 'dashboard') {
            this.updateDashboard();
        } else if (viewName === 'inventory') {
            this.renderInventory();
        } else if (viewName === 'purchase') {
            this.updatePurchaseItemSelect();
        } else if (viewName === 'history') {
            this.renderHistory();
        } else if (viewName === 'reports') {
            this.generateReports();
        }
    }

    // ========================================
    // Item Management
    // ========================================
    
    addItem() {
        const item = {
            id: Date.now().toString(),
            sku: document.getElementById('itemSKU').value.trim(),
            name: document.getElementById('itemName').value.trim(),
            category: document.getElementById('itemCategory').value,
            unit: document.getElementById('itemUnit').value,
            price: parseFloat(document.getElementById('itemPrice').value),
            quantity: parseInt(document.getElementById('itemQuantity').value),
            minStock: parseInt(document.getElementById('itemMinStock').value),
            reorderQty: parseInt(document.getElementById('itemReorderQty').value) || 0,
            supplier: document.getElementById('itemSupplier').value.trim(),
            description: document.getElementById('itemDescription').value.trim(),
            dateAdded: new Date().toISOString()
        };

        // Check for duplicate SKU
        if (this.inventory.find(i => i.sku === item.sku)) {
            this.showNotification('Item with this SKU already exists!', 'danger');
            return;
        }

        this.inventory.push(item);
        this.saveData();
        
        this.showNotification(`Item "${item.name}" added successfully!`, 'success');
        document.getElementById('addItemForm').reset();
        
        this.updateDashboard();
        this.checkLowStock();
    }

    editItem(id) {
        const item = this.inventory.find(i => i.id === id);
        if (!item) return;

        // Populate modal
        document.getElementById('editItemId').value = item.id;
        document.getElementById('editItemName').value = item.name;
        document.getElementById('editItemQuantity').value = item.quantity;
        document.getElementById('editItemPrice').value = item.price;
        document.getElementById('editItemMinStock').value = item.minStock;
        document.getElementById('editItemReorderQty').value = item.reorderQty;
        document.getElementById('editItemSupplier').value = item.supplier;

        // Show modal
        document.getElementById('editModal').classList.add('active');
    }

    saveEditedItem() {
        const id = document.getElementById('editItemId').value;
        const item = this.inventory.find(i => i.id === id);
        
        if (!item) return;

        item.name = document.getElementById('editItemName').value.trim();
        item.quantity = parseInt(document.getElementById('editItemQuantity').value);
        item.price = parseFloat(document.getElementById('editItemPrice').value);
        item.minStock = parseInt(document.getElementById('editItemMinStock').value);
        item.reorderQty = parseInt(document.getElementById('editItemReorderQty').value);
        item.supplier = document.getElementById('editItemSupplier').value.trim();

        this.saveData();
        this.closeModal();
        this.renderInventory();
        this.updateDashboard();
        this.checkLowStock();
        
        this.showNotification('Item updated successfully!', 'success');
    }

    deleteItem(id) {
        if (!confirm('Are you sure you want to delete this item?')) return;

        const item = this.inventory.find(i => i.id === id);
        this.inventory = this.inventory.filter(i => i.id !== id);
        this.saveData();
        
        this.renderInventory();
        this.updateDashboard();
        this.showNotification(`Item "${item.name}" deleted successfully!`, 'success');
    }

    closeModal() {
        document.getElementById('editModal').classList.remove('active');
    }

    // ========================================
    // Purchase Management
    // ========================================
    
    recordPurchase() {
        const itemId = document.getElementById('purchaseItem').value;
        const quantity = parseInt(document.getElementById('purchaseQuantity').value);
        const date = document.getElementById('purchaseDate').value;
        const notes = document.getElementById('purchaseNotes').value.trim();

        const item = this.inventory.find(i => i.id === itemId);
        if (!item) return;

        // Update inventory
        item.quantity += quantity;

        // Record purchase
        const purchase = {
            id: Date.now().toString(),
            itemId: item.id,
            itemName: item.name,
            sku: item.sku,
            quantity: quantity,
            date: date,
            notes: notes,
            timestamp: new Date().toISOString()
        };

        this.purchaseHistory.push(purchase);
        this.saveData();

        this.showNotification(`Purchase recorded: ${quantity} ${item.unit} of ${item.name}`, 'success');
        document.getElementById('purchaseForm').reset();
        document.getElementById('purchaseDate').valueAsDate = new Date();
        
        this.updateDashboard();
        this.checkLowStock();
    }

    updatePurchaseItemSelect() {
        const select = document.getElementById('purchaseItem');
        select.innerHTML = '<option value="">Choose an item...</option>';
        
        this.inventory.forEach(item => {
            const option = document.createElement('option');
            option.value = item.id;
            option.textContent = `${item.name} (${item.sku}) - Current: ${item.quantity} ${item.unit}`;
            select.appendChild(option);
        });
    }

    // ========================================
    // Notifications & Alerts
    // ========================================
    
    showNotification(message, type = 'success') {
        const panel = document.getElementById('notificationsPanel');
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icon = type === 'success' ? 'fa-check-circle' : 
                     type === 'warning' ? 'fa-exclamation-triangle' : 
                     'fa-times-circle';
        
        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        `;
        
        panel.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
        
        // Manual close
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }

    checkLowStock() {
        const lowStockItems = this.inventory.filter(item => 
            item.quantity <= item.minStock && item.quantity > 0
        );
        
        const outOfStockItems = this.inventory.filter(item => 
            item.quantity === 0
        );

        // Show notifications for critical items
        outOfStockItems.forEach(item => {
            this.showNotification(
                `OUT OF STOCK: ${item.name} (${item.sku}) - Reorder ${item.reorderQty || item.minStock} ${item.unit}`,
                'danger'
            );
        });

        lowStockItems.forEach(item => {
            this.showNotification(
                `LOW STOCK: ${item.name} (${item.sku}) - Only ${item.quantity} ${item.unit} remaining`,
                'warning'
            );
        });
    }

    // ========================================
    // Dashboard
    // ========================================
    
    updateDashboard() {
        // Update header stats
        document.getElementById('totalItems').textContent = this.inventory.length;
        
        const lowStockCount = this.inventory.filter(item => 
            item.quantity <= item.minStock
        ).length;
        document.getElementById('lowStockCount').textContent = lowStockCount;
        
        const totalValue = this.inventory.reduce((sum, item) => 
            sum + (item.quantity * item.price), 0
        );
        document.getElementById('totalValue').textContent = '$' + totalValue.toFixed(2);

        // Update dashboard cards
        const categories = [...new Set(this.inventory.map(item => item.category))];
        document.getElementById('totalCategories').textContent = categories.length;
        
        const outOfStock = this.inventory.filter(item => item.quantity === 0).length;
        document.getElementById('outOfStock').textContent = outOfStock;
        
        const avgStock = this.inventory.length > 0 
            ? (this.inventory.reduce((sum, item) => sum + item.quantity, 0) / this.inventory.length).toFixed(1)
            : 0;
        document.getElementById('avgStock').textContent = avgStock;

        // Recent alerts
        this.renderRecentAlerts();

        // Items requiring attention
        this.renderAttentionItems();
    }

    renderRecentAlerts() {
        const alertsContainer = document.getElementById('recentAlerts');
        const alerts = this.inventory
            .filter(item => item.quantity <= item.minStock)
            .slice(0, 5);

        if (alerts.length === 0) {
            alertsContainer.innerHTML = '<p class="no-data">No alerts at the moment</p>';
            return;
        }

        alertsContainer.innerHTML = alerts.map(item => `
            <div class="alert-item">
                <strong>${item.name}</strong> - ${item.quantity} ${item.unit} remaining
                ${item.quantity === 0 ? '(OUT OF STOCK)' : '(Low Stock)'}
            </div>
        `).join('');
    }

    renderAttentionItems() {
        const container = document.getElementById('attentionItems');
        const items = this.inventory
            .filter(item => item.quantity <= item.minStock)
            .sort((a, b) => a.quantity - b.quantity);

        if (items.length === 0) {
            container.innerHTML = '<p class="no-data">All items are well stocked!</p>';
            return;
        }

        container.innerHTML = items.map(item => `
            <div class="attention-item">
                <div class="item-info">
                    <h4>${item.name} (${item.sku})</h4>
                    <p>Current: ${item.quantity} ${item.unit} | Minimum: ${item.minStock} ${item.unit}</p>
                </div>
                <div>
                    <span class="status-badge ${item.quantity === 0 ? 'out' : 'low'}">
                        ${item.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                    </span>
                    ${item.reorderQty ? `<p style="margin-top: 0.5rem; font-size: 0.875rem;">Reorder: ${item.reorderQty} ${item.unit}</p>` : ''}
                </div>
            </div>
        `).join('');
    }

    // ========================================
    // Inventory Display
    // ========================================
    
    renderInventory(items = null) {
        const tbody = document.getElementById('inventoryTableBody');
        const displayItems = items || this.inventory;

        if (displayItems.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="no-data">No items in inventory</td></tr>';
            return;
        }

        tbody.innerHTML = displayItems.map(item => {
            const status = item.quantity === 0 ? 'out' : 
                          item.quantity <= item.minStock ? 'low' : 'normal';
            const statusText = item.quantity === 0 ? 'Out of Stock' : 
                              item.quantity <= item.minStock ? 'Low Stock' : 'In Stock';
            const totalValue = (item.quantity * item.price).toFixed(2);

            return `
                <tr>
                    <td><strong>${item.sku}</strong></td>
                    <td>${item.name}</td>
                    <td>${item.category}</td>
                    <td>${item.quantity} ${item.unit}</td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>$${totalValue}</td>
                    <td><span class="status-badge ${status}">${statusText}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="action-btn" onclick="app.viewBarcode('${item.sku}')" title="View Barcode">
                                <i class="fas fa-qrcode"></i>
                            </button>
                            <button class="action-btn" onclick="app.editItem('${item.id}')" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete" onclick="app.deleteItem('${item.id}')" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    filterInventory() {
        const searchTerm = document.getElementById('searchInventory').value.toLowerCase();
        const category = document.getElementById('filterCategory').value;
        const stockFilter = document.getElementById('filterStock').value;

        let filtered = this.inventory;

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(item => 
                item.name.toLowerCase().includes(searchTerm) ||
                item.sku.toLowerCase().includes(searchTerm) ||
                item.description.toLowerCase().includes(searchTerm)
            );
        }

        // Category filter
        if (category) {
            filtered = filtered.filter(item => item.category === category);
        }

        // Stock level filter
        if (stockFilter === 'low') {
            filtered = filtered.filter(item => 
                item.quantity <= item.minStock && item.quantity > 0
            );
        } else if (stockFilter === 'out') {
            filtered = filtered.filter(item => item.quantity === 0);
        } else if (stockFilter === 'normal') {
            filtered = filtered.filter(item => item.quantity > item.minStock);
        }

        this.renderInventory(filtered);
    }

    // ========================================
    // Purchase History
    // ========================================
    
    renderHistory(history = null) {
        const tbody = document.getElementById('historyTableBody');
        const displayHistory = history || this.purchaseHistory;

        if (displayHistory.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="no-data">No purchase history</td></tr>';
            return;
        }

        // Sort by date descending
        const sorted = [...displayHistory].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        );

        tbody.innerHTML = sorted.map(purchase => `
            <tr>
                <td>${new Date(purchase.date).toLocaleDateString()}</td>
                <td>${purchase.itemName}</td>
                <td>${purchase.sku}</td>
                <td>${purchase.quantity}</td>
                <td>${purchase.notes || '-'}</td>
            </tr>
        `).join('');
    }

    filterHistory() {
        const startDate = document.getElementById('filterStartDate').value;
        const endDate = document.getElementById('filterEndDate').value;

        if (!startDate && !endDate) {
            this.renderHistory();
            return;
        }

        let filtered = this.purchaseHistory;

        if (startDate) {
            filtered = filtered.filter(p => p.date >= startDate);
        }

        if (endDate) {
            filtered = filtered.filter(p => p.date <= endDate);
        }

        this.renderHistory(filtered);
    }

    // ========================================
    // Barcode Generator
    // ========================================
    
    generateBarcode() {
        const data = document.getElementById('barcodeData').value.trim();
        const type = document.getElementById('barcodeType').value;
        const width = document.getElementById('barcodeWidth').value;

        if (!data) {
            this.showNotification('Please enter barcode data', 'warning');
            return;
        }

        // Build TEC-IT API URL
        const apiUrl = `https://barcode.tec-it.com/barcode.ashx?data=${encodeURIComponent(data)}&code=${type}&translate-esc=on&dpi=96&eclevel=L&width=${width}`;

        // Display barcode
        const resultDiv = document.getElementById('barcodeResult');
        const barcodeImg = document.getElementById('barcodeImage');
        
        barcodeImg.src = apiUrl;
        barcodeImg.alt = `Barcode: ${data}`;
        resultDiv.style.display = 'block';

        this.showNotification('Barcode generated successfully!', 'success');
    }

    viewBarcode(sku) {
        // Switch to barcode generator view
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.view === 'barcode-gen') {
                btn.classList.add('active');
            }
        });

        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById('barcode-gen').classList.add('active');

        // Set SKU and generate
        document.getElementById('barcodeData').value = sku;
        this.generateBarcode();
    }

    downloadBarcode() {
        const img = document.getElementById('barcodeImage');
        const link = document.createElement('a');
        link.href = img.src;
        link.download = `barcode_${document.getElementById('barcodeData').value}.png`;
        link.click();
    }

    printBarcode() {
        const img = document.getElementById('barcodeImage');
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Print Barcode</title>
                    <style>
                        body { text-align: center; padding: 2rem; }
                        img { max-width: 100%; }
                    </style>
                </head>
                <body>
                    <img src="${img.src}" alt="Barcode">
                    <script>
                        window.onload = function() {
                            window.print();
                            window.close();
                        }
                    </script>
                </body>
            </html>
        `);
    }

    // ========================================
    // Reports
    // ========================================
    
    generateReports() {
        this.categoryReport();
        this.topItemsReport();
        this.supplierReport();
        this.purchaseActivityReport();
    }

    categoryReport() {
        const container = document.getElementById('categoryReport');
        
        const categoryData = {};
        this.inventory.forEach(item => {
            if (!categoryData[item.category]) {
                categoryData[item.category] = 0;
            }
            categoryData[item.category] += item.quantity * item.price;
        });

        const sorted = Object.entries(categoryData)
            .sort((a, b) => b[1] - a[1]);

        if (sorted.length === 0) {
            container.innerHTML = '<p class="no-data">No data available</p>';
            return;
        }

        container.innerHTML = sorted.map(([category, value]) => `
            <div class="report-item">
                <span class="name">${category}</span>
                <span class="value">$${value.toFixed(2)}</span>
            </div>
        `).join('');
    }

    topItemsReport() {
        const container = document.getElementById('topItemsReport');
        
        const sorted = [...this.inventory]
            .map(item => ({
                name: item.name,
                value: item.quantity * item.price
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10);

        if (sorted.length === 0) {
            container.innerHTML = '<p class="no-data">No data available</p>';
            return;
        }

        container.innerHTML = sorted.map(item => `
            <div class="report-item">
                <span class="name">${item.name}</span>
                <span class="value">$${item.value.toFixed(2)}</span>
            </div>
        `).join('');
    }

    supplierReport() {
        const container = document.getElementById('supplierReport');
        
        const supplierData = {};
        this.inventory.forEach(item => {
            const supplier = item.supplier || 'Unknown';
            if (!supplierData[supplier]) {
                supplierData[supplier] = 0;
            }
            supplierData[supplier]++;
        });

        const sorted = Object.entries(supplierData)
            .sort((a, b) => b[1] - a[1]);

        if (sorted.length === 0) {
            container.innerHTML = '<p class="no-data">No data available</p>';
            return;
        }

        container.innerHTML = sorted.map(([supplier, count]) => `
            <div class="report-item">
                <span class="name">${supplier}</span>
                <span class="value">${count} items</span>
            </div>
        `).join('');
    }

    purchaseActivityReport() {
        const container = document.getElementById('purchaseActivityReport');
        
        const recent = [...this.purchaseHistory]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 10);

        if (recent.length === 0) {
            container.innerHTML = '<p class="no-data">No recent activity</p>';
            return;
        }

        container.innerHTML = recent.map(purchase => `
            <div class="report-item">
                <span class="name">${purchase.itemName}</span>
                <span class="value">+${purchase.quantity} on ${new Date(purchase.date).toLocaleDateString()}</span>
            </div>
        `).join('');
    }

    // ========================================
    // Export Functions
    // ========================================
    
    exportToCSV(type) {
        let csv = '';
        let filename = '';

        if (type === 'inventory') {
            csv = 'SKU,Name,Category,Quantity,Unit,Price,Total Value,Min Stock,Reorder Qty,Supplier,Status\n';
            
            this.inventory.forEach(item => {
                const status = item.quantity === 0 ? 'Out of Stock' : 
                              item.quantity <= item.minStock ? 'Low Stock' : 'In Stock';
                const totalValue = (item.quantity * item.price).toFixed(2);
                
                csv += `"${item.sku}","${item.name}","${item.category}",${item.quantity},"${item.unit}",${item.price},${totalValue},${item.minStock},${item.reorderQty},"${item.supplier}","${status}"\n`;
            });
            
            filename = `inventory_${new Date().toISOString().split('T')[0]}.csv`;
        } else if (type === 'history') {
            csv = 'Date,Item,SKU,Quantity,Notes\n';
            
            this.purchaseHistory.forEach(purchase => {
                csv += `"${purchase.date}","${purchase.itemName}","${purchase.sku}",${purchase.quantity},"${purchase.notes || ''}"\n`;
            });
            
            filename = `purchase_history_${new Date().toISOString().split('T')[0]}.csv`;
        }

        // Download
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(url);

        this.showNotification(`Exported to ${filename}`, 'success');
    }
}

// ========================================
// Initialize Application
// ========================================

let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new InventoryManager();
});
