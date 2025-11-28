# Inventory Management & Barcode Generator System

A comprehensive web-based inventory management system with integrated barcode generation, real-time stock tracking, and automated notifications.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-ISC-green)

## 🌟 Features

### Core Functionality
- **📦 Inventory Management**: Add, edit, delete, and track inventory items
- **📊 Real-time Dashboard**: Visual overview of inventory status and metrics
- **🔔 Smart Notifications**: Automatic alerts for low stock and out-of-stock items
- **🏷️ Barcode Generator**: Generate barcodes using TEC-IT API with multiple formats
- **📈 Purchase Tracking**: Record and monitor purchase history
- **📑 Advanced Reports**: Category analysis, supplier tracking, and value reports
- **🔍 Search & Filter**: Powerful filtering by category, stock level, and keywords
- **💾 Data Export**: Export inventory and history to CSV format

### Additional Features
- **Multi-category Support**: Organize items by Electronics, Clothing, Food, Hardware, etc.
- **Minimum Stock Alerts**: Configurable thresholds for automatic reorder notifications
- **Email Notifications**: Optional email alerts for critical stock levels
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Local Storage**: Client-side data persistence for quick access
- **Database Backend**: SQLite database for permanent server-side storage
- **RESTful API**: Complete API for integration with other systems

## 🛠️ Technology Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Font Awesome Icons
- Responsive Grid Layout

### Backend
- Node.js
- Express.js
- SQLite3
- Nodemailer (for email notifications)

### Barcode Generation
- TEC-IT Barcode API
- Supports: Code 128, EAN-13, UPC-A, QR Code, Code 39, Data Matrix

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)

## 🚀 Installation

### 1. Clone or Download the Project

```bash
cd barcode
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file and configure it:

```bash
copy .env.example .env
```

Edit `.env` file with your settings:

```env
PORT=3000
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password
```

**Note**: Email configuration is optional. The system works without it, but you won't receive email notifications.

### 4. Start the Application

**Option A: Standard Mode**
```bash
npm start
```

**Option B: Development Mode** (with auto-restart)
```bash
npm run dev
```

### 5. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## 📖 Usage Guide

### Adding Items

1. Click **"Add Item"** in the sidebar
2. Fill in the required fields:
   - Item Name
   - SKU/Barcode
   - Category
   - Unit of Measure
   - Unit Price
   - Initial Quantity
   - Minimum Stock Level
3. Optionally add:
   - Reorder Quantity
   - Supplier
   - Description
4. Click **"Add Item"**

### Recording Purchases

1. Navigate to **"Record Purchase"**
2. Select an item from the dropdown
3. Enter quantity purchased
4. Select purchase date
5. Add optional notes
6. Click **"Record Purchase"**

The system automatically updates inventory levels and checks stock thresholds.

### Generating Barcodes

1. Go to **"Barcode Generator"**
2. Enter barcode data (or click barcode icon from inventory)
3. Select barcode type (Code 128, QR Code, etc.)
4. Adjust width if needed
5. Click **"Generate Barcode"**
6. Download or print the barcode

### Viewing Reports

1. Click **"Reports"** in the sidebar
2. View analytics including:
   - Inventory value by category
   - Top 10 most valuable items
   - Items by supplier
   - Recent purchase activity
3. Export data using the export buttons

### Managing Stock Alerts

The system automatically:
- Checks stock levels when items are added or updated
- Displays notifications for low stock items
- Shows critical items on the dashboard
- Sends email alerts (if configured)

## 🗂️ Project Structure

```
barcode/
│
├── index.html          # Main frontend interface
├── styles.css          # Complete styling
├── app.js             # Frontend JavaScript logic
├── server.js          # Backend Express server
├── package.json       # Dependencies and scripts
├── .env.example       # Environment variables template
├── .gitignore         # Git ignore rules
├── README.md          # This file
│
└── inventory.db       # SQLite database (auto-created)
```

## 🔌 API Documentation

### Inventory Endpoints

- `GET /api/inventory` - Get all items
- `GET /api/inventory/:id` - Get single item
- `POST /api/inventory` - Add new item
- `PUT /api/inventory/:id` - Update item
- `DELETE /api/inventory/:id` - Delete item

### Purchase History Endpoints

- `GET /api/purchases` - Get all purchases
- `POST /api/purchases` - Record purchase

### Reports Endpoints

- `GET /api/reports/low-stock` - Get low stock items
- `GET /api/reports/value-by-category` - Get value by category
- `GET /api/reports/purchase-activity` - Get purchase activity

### Notifications Endpoints

- `GET /api/notifications` - Get all notifications
- `PUT /api/notifications/:id/read` - Mark as read

### Settings Endpoints

- `GET /api/settings/alerts` - Get alert settings
- `POST /api/settings/alerts` - Update alert settings

## 🎨 Customization

### Adding Categories

Edit the category dropdown in `index.html`:

```html
<select id="itemCategory">
    <option value="YourCategory">Your Category</option>
</select>
```

Also update the filter dropdown in the inventory section.

### Changing Color Scheme

Modify CSS variables in `styles.css`:

```css
:root {
    --primary-color: #2563eb;
    --success-color: #10b981;
    --warning-color: #f59e0b;
    --danger-color: #ef4444;
}
```

### Configuring Email Alerts

1. For Gmail, enable 2-Step Verification
2. Generate an App Password
3. Update `.env` file with credentials
4. Restart the server

## 📧 Email Notification Setup

### Gmail Configuration

1. Go to Google Account Settings
2. Enable 2-Step Verification
3. Generate App Password:
   - Security → App passwords
   - Select "Mail" and your device
   - Copy the 16-character password
4. Use this password in `.env`:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx
```

### Other Email Services

Update `EMAIL_SERVICE` in `.env` to one of:
- `gmail`
- `outlook`
- `yahoo`
- Custom SMTP settings in `server.js`

## 🔐 Security Considerations

- Never commit `.env` file to version control
- Use strong passwords for email configuration
- Consider implementing user authentication for production use
- Regularly backup the `inventory.db` database
- Use HTTPS in production environments

## 🐛 Troubleshooting

### Database Issues

If database errors occur:
```bash
# Delete and recreate database
rm inventory.db
npm start
```

### Port Already in Use

Change the port in `.env`:
```env
PORT=3001
```

### Email Not Sending

- Verify email credentials in `.env`
- Check if 2-Step Verification is enabled
- Ensure App Password is correct
- Check spam folder

### Barcode Not Generating

- Verify internet connection (API requires online access)
- Check browser console for errors
- Ensure barcode data is valid for selected type

## 📱 Mobile Compatibility

The system is fully responsive and works on:
- ✅ Desktop computers
- ✅ Tablets
- ✅ Smartphones
- ✅ All modern browsers

## 🔄 Data Backup

### Manual Backup

Copy the database file:
```bash
copy inventory.db inventory_backup.db
```

### Automated Backup (Recommended)

Add to your system's scheduled tasks to backup regularly.

## 🚀 Deployment

### Local Network Access

1. Find your computer's IP address:
```bash
ipconfig
```

2. Access from other devices:
```
http://YOUR_IP:3000
```

### Production Deployment

Consider deploying to:
- Heroku
- DigitalOcean
- AWS
- Azure
- Google Cloud

Update database to PostgreSQL or MySQL for production.

## 📄 License

ISC License - Free for commercial and non-commercial use.

**Barcode Generation**: Uses TEC-IT Barcode API - Back-linking required for non-commercial use.

## 🙏 Credits

- **Barcode Generator**: [TEC-IT Barcode Software](https://www.tec-it.com)
- **Icons**: [Font Awesome](https://fontawesome.com)

## 📞 Support

For issues or questions:
1. Check this README
2. Review console logs for errors
3. Verify all dependencies are installed
4. Ensure Node.js version is compatible

## 🎯 Future Enhancements

Potential features to add:
- [ ] Multi-user support with authentication
- [ ] Advanced analytics and charts
- [ ] Bulk import from CSV/Excel
- [ ] Mobile app version
- [ ] Integration with e-commerce platforms
- [ ] Automated reordering system
- [ ] Barcode scanning with camera
- [ ] Multi-language support
- [ ] Cloud database synchronization

## 🤝 Contributing

Contributions are welcome! Feel free to submit pull requests or open issues for bugs and feature requests.

---

**Made with ❤️ for efficient inventory management**
