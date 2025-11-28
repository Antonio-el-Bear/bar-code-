# 📘 Inventory Management System - User Manual

## Table of Contents
1. [Getting Started](#getting-started)
2. [Dashboard Overview](#dashboard-overview)
3. [Managing Inventory](#managing-inventory)
4. [Recording Purchases](#recording-purchases)
5. [Generating Barcodes](#generating-barcodes)
6. [Viewing Reports](#viewing-reports)
7. [Understanding Notifications](#understanding-notifications)
8. [Search and Filters](#search-and-filters)
9. [Exporting Data](#exporting-data)
10. [Tips and Best Practices](#tips-and-best-practices)
11. [Troubleshooting](#troubleshooting)

---

## 1. Getting Started

### First Time Setup

After opening the application at `http://localhost:3000`, you'll see the main dashboard. The system is ready to use immediately - no login required (in this version).

### Navigation

The left sidebar contains all main features:
- **Dashboard** - Overview of your inventory
- **Add Item** - Add new products to inventory
- **Inventory** - View and manage all items
- **Record Purchase** - Log new stock arrivals
- **Purchase History** - View all past purchases
- **Barcode Generator** - Create barcodes for items
- **Reports** - Analytics and insights

### Header Statistics

At the top of every page, you'll see three key metrics:
- **Total Items** - Number of different products in inventory
- **Low Stock** - Items below minimum stock level
- **Total Value** - Combined value of all inventory (quantity × price)

---

## 2. Dashboard Overview

### What You'll See

The dashboard provides a quick snapshot of your inventory health:

#### Inventory Summary
- **Total Categories** - Number of product categories
- **Out of Stock** - Items with zero quantity
- **Avg Stock Level** - Average quantity across all items

#### Recent Alerts
Shows the 5 most critical items requiring attention:
- Items that are out of stock
- Items below minimum stock level

#### Items Requiring Attention
Complete list of all items that need reordering, sorted by urgency (lowest stock first).

### Understanding Status Badges

- 🟢 **In Stock** (Green) - Quantity above minimum level
- 🟡 **Low Stock** (Yellow) - Quantity at or below minimum, but not zero
- 🔴 **Out of Stock** (Red) - Zero quantity remaining

---

## 3. Managing Inventory

### Adding a New Item

1. **Click "Add Item"** in the sidebar
2. **Fill in Required Fields** (marked with *):
   - **Item Name**: Product name (e.g., "Laptop Dell XPS 15")
   - **SKU/Barcode**: Unique identifier (e.g., "LAP-DELL-001")
   - **Category**: Select from dropdown
   - **Unit of Measure**: pieces, kg, liters, boxes, packs
   - **Unit Price**: Cost per unit in dollars
   - **Initial Quantity**: Starting stock level
   - **Minimum Stock Level**: Threshold for low stock alerts

3. **Optional Fields**:
   - **Reorder Quantity**: Suggested amount to order when low
   - **Supplier**: Vendor or supplier name
   - **Description**: Additional product details

4. **Click "Add Item"** button

5. **Success Notification** will appear confirming the item was added

### Viewing All Items

1. Click **"Inventory"** in the sidebar
2. You'll see a table with all items showing:
   - SKU
   - Item Name
   - Category
   - Current Quantity
   - Unit Price
   - Total Value (quantity × price)
   - Status (In Stock / Low Stock / Out of Stock)
   - Action buttons

### Editing an Item

1. In the **Inventory** view, find the item
2. Click the **✏️ Edit** button (pencil icon)
3. A modal window will open with current details
4. Modify the fields you want to change:
   - Item Name
   - Quantity
   - Unit Price
   - Minimum Stock
   - Reorder Quantity
   - Supplier
5. Click **"Save Changes"**
6. The modal closes and inventory updates automatically

**Note**: You cannot edit SKU, category, or unit type after creation. If these need changing, delete and recreate the item.

### Deleting an Item

1. In the **Inventory** view, find the item
2. Click the **🗑️ Delete** button (trash icon)
3. Confirm the deletion in the popup dialog
4. Item is permanently removed from inventory

**⚠️ Warning**: This action cannot be undone. All purchase history for this item remains, but you cannot add new purchases.

---

## 4. Recording Purchases

### When to Record a Purchase

Record a purchase whenever you:
- Receive new stock from a supplier
- Transfer items from another location
- Need to increase inventory levels

### Steps to Record a Purchase

1. **Click "Record Purchase"** in the sidebar
2. **Select Item** from the dropdown
   - The dropdown shows: Item Name (SKU) - Current: X units
3. **Enter Quantity Purchased**: Number of units received
4. **Select Purchase Date**: Date stock was received
5. **Add Notes** (optional): 
   - Invoice number
   - Supplier information
   - Special conditions
   - Quality notes
6. **Click "Record Purchase"**

### What Happens Next

- ✅ Item quantity is automatically increased
- ✅ Purchase is logged in history with timestamp
- ✅ System checks if stock level is now adequate
- ✅ Low stock alerts are cleared if applicable
- ✅ Success notification appears

### Example

```
Item: Office Paper A4
Current Stock: 5 packs
Purchase Quantity: 50 packs
Result: New stock level = 55 packs
```

---

## 5. Generating Barcodes

### Creating a Barcode

1. **Click "Barcode Generator"** in the sidebar
2. **Enter Barcode Data**:
   - Can be SKU, product code, or any text
   - Example: "ABC-123-XYZ"
3. **Select Barcode Type** (optional):
   - **Code 128** (default) - Versatile, alphanumeric
   - **EAN-13** - 13-digit retail products
   - **UPC-A** - 12-digit US retail products
   - **QR Code** - 2D code, can store more data
   - **Code 39** - Common industrial barcode
   - **Data Matrix** - 2D code for small items
4. **Adjust Width** (optional): 100-600 pixels
5. **Click "Generate Barcode"**

### Working with Generated Barcodes

Once generated, you can:

#### Download
- Click **"Download"** button
- Saves as PNG image file
- Filename: `barcode_[your-data].png`

#### Print
- Click **"Print"** button
- Opens print dialog
- Print on label paper or regular paper
- Can be cut and attached to products

### Quick Barcode from Inventory

1. Go to **"Inventory"** view
2. Find your item
3. Click the **📊 Barcode** icon
4. System automatically:
   - Switches to Barcode Generator
   - Fills in the item's SKU
   - Generates the barcode

### Barcode Type Guide

| Type | Best For | Example Use |
|------|----------|-------------|
| Code 128 | General purpose, alphanumeric | Internal SKUs, mixed data |
| EAN-13 | Retail products (international) | Products sold in stores |
| UPC-A | Retail products (USA/Canada) | US retail items |
| QR Code | URLs, large data, mobile scanning | Website links, detailed info |
| Code 39 | Industrial, simple alphanumeric | Warehouse labels |
| Data Matrix | Small items, space-limited | Electronics, medical devices |

---

## 6. Viewing Reports

### Available Reports

Click **"Reports"** in the sidebar to access analytics:

#### 1. Inventory Value by Category
- Shows total value (quantity × price) per category
- Sorted from highest to lowest value
- Helps identify which categories hold most value

**Example Output**:
```
Electronics: $15,450.00
Office Supplies: $3,200.50
Hardware: $2,100.00
```

#### 2. Top 10 Most Valuable Items
- Lists individual items with highest total value
- Useful for identifying premium stock
- Focus protection efforts on these items

#### 3. Items by Supplier
- Groups items by supplier
- Shows item count per supplier
- Helps manage supplier relationships

#### 4. Recent Purchase Activity
- Last 10 purchase transactions
- Shows what was restocked recently
- Includes dates and quantities

### Exporting Reports

At the bottom of the Reports page:

#### Export Inventory to CSV
- Creates spreadsheet with all inventory items
- Includes: SKU, Name, Category, Quantity, Price, Value, Status
- Opens in Excel, Google Sheets, or any spreadsheet app
- Filename: `inventory_YYYY-MM-DD.csv`

#### Export History to CSV
- Creates spreadsheet with all purchase records
- Includes: Date, Item, SKU, Quantity, Notes
- Useful for accounting and audits
- Filename: `purchase_history_YYYY-MM-DD.csv`

### Using Exported Data

CSV files can be:
- Opened in Microsoft Excel
- Imported to Google Sheets
- Used in accounting software
- Analyzed with data tools
- Shared with management or accountants

---

## 7. Understanding Notifications

### Types of Notifications

The system shows notifications in the top-right corner:

#### 🟢 Success Notifications (Green)
- Item added successfully
- Purchase recorded
- Item updated
- Export completed

#### 🟡 Warning Notifications (Yellow)
- Low stock alert
- Item approaching minimum level
- Data validation warnings

#### 🔴 Critical Notifications (Red)
- Item out of stock
- Urgent reorder required
- Error messages

### Automatic Stock Alerts

The system automatically checks stock levels and notifies you when:

1. **Item Added Below Minimum**: New item starts with low stock
2. **Purchase Reduces Stock**: Recording a purchase that brings stock below minimum
3. **Manual Update**: Editing quantity to below minimum

### Alert Messages

**Low Stock Alert**:
```
⚠️ LOW STOCK: Office Paper (SKU-001) - Only 5 packs remaining
```

**Out of Stock Alert**:
```
🔴 OUT OF STOCK: Printer Ink (SKU-042) - Reorder 20 units
```

### Dismissing Notifications

- Notifications auto-dismiss after 5 seconds
- Click the **×** button to close immediately
- Multiple notifications stack vertically

---

## 8. Search and Filters

### Searching Inventory

In the **Inventory** view, use the search box to find items:

**Search works on**:
- Item names
- SKU codes
- Descriptions

**Example Searches**:
- "laptop" - finds all laptops
- "DELL" - finds all Dell products
- "123" - finds items with "123" in SKU

**Tips**:
- Search is case-insensitive
- Partial matches work
- Updates results as you type
- Clear search to see all items

### Category Filter

**Filter by Category**:
1. Click the **Category** dropdown
2. Select a category
3. View only items in that category
4. Select "All Categories" to clear filter

**Available Categories**:
- Electronics
- Clothing
- Food & Beverages
- Hardware
- Office Supplies
- Other

### Stock Level Filter

**Filter by Stock Status**:
1. Click the **Stock Level** dropdown
2. Choose:
   - **All Stock Levels** - Show everything
   - **Low Stock** - Items at or below minimum (but not zero)
   - **Out of Stock** - Items with zero quantity
   - **Normal Stock** - Items above minimum level

### Combining Filters

You can use multiple filters together:

**Example 1**: Find low stock electronics
- Category: Electronics
- Stock Level: Low Stock

**Example 2**: Search for specific low stock items
- Search: "paper"
- Stock Level: Low Stock

### Purchase History Filters

**Filter by Date Range**:
1. Go to **Purchase History**
2. Select **Start Date** (optional)
3. Select **End Date** (optional)
4. Click **"Filter"** button
5. Click **"Clear"** to reset

**Example Uses**:
- View this month's purchases: Start = First of month, End = Today
- View last week: Start = 7 days ago, End = Today
- View specific period: Start = Jan 1, End = Jan 31

---

## 9. Exporting Data

### Why Export Data?

Export data to:
- Create backups
- Share with colleagues
- Import to other systems
- Analyze in Excel/Google Sheets
- Prepare financial reports
- Archive historical data

### Exporting Inventory

1. Go to **Reports** page
2. Click **"Export Inventory to CSV"**
3. File downloads automatically
4. Open with spreadsheet software

**Exported Columns**:
- SKU
- Name
- Category
- Quantity
- Unit
- Price
- Total Value
- Min Stock
- Reorder Qty
- Supplier
- Status

### Exporting Purchase History

1. Go to **Reports** page
2. Click **"Export History to CSV"**
3. File downloads automatically

**Exported Columns**:
- Date
- Item
- SKU
- Quantity
- Notes

### Working with CSV Files

#### In Microsoft Excel:
1. Double-click the CSV file
2. File opens in Excel
3. Use Excel features (sort, filter, charts)
4. Save as .xlsx if needed

#### In Google Sheets:
1. Go to Google Sheets
2. File → Import
3. Upload the CSV file
4. Choose import settings
5. Click "Import data"

#### Tips:
- CSV files are plain text
- Can be opened in any text editor
- Compatible with most software
- Preserves data structure

---

## 10. Tips and Best Practices

### Inventory Management

✅ **Set Realistic Minimum Stock Levels**
- Consider lead time from supplier
- Account for usage rate
- Include safety buffer
- Review and adjust periodically

✅ **Use Consistent SKU Format**
- Example: `CAT-BRAND-###` (e.g., "ELC-DELL-001")
- Makes searching easier
- Enables better organization
- Simplifies barcode scanning

✅ **Regular Stock Checks**
- Verify physical stock matches system
- Update quantities if discrepancies found
- Schedule monthly audits
- Investigate missing items

✅ **Complete Item Information**
- Always add supplier info
- Include meaningful descriptions
- Set appropriate reorder quantities
- Keep pricing current

### Purchase Recording

✅ **Record Immediately**
- Enter purchases when received
- Don't wait or batch entries
- Ensures accurate stock levels
- Prevents forgotten entries

✅ **Add Detailed Notes**
- Include invoice numbers
- Note any damaged items
- Record special pricing
- Document quality issues

✅ **Verify Quantities**
- Count items before recording
- Check against delivery note
- Report discrepancies to supplier
- Update system with actual received

### Barcode Usage

✅ **Standard Formats**
- Use Code 128 for internal items
- Use EAN-13/UPC-A for retail
- Use QR codes for detailed info
- Be consistent across categories

✅ **Label Quality**
- Print on quality label paper
- Ensure barcodes are scannable
- Place in accessible location
- Replace faded labels

✅ **Test Before Mass Printing**
- Print one test label
- Scan with barcode reader
- Verify readability
- Adjust size if needed

### Organization

✅ **Categorize Effectively**
- Create logical categories
- Don't make too many categories
- Group similar items
- Review category structure regularly

✅ **Supplier Management**
- Maintain consistent supplier names
- Keep contact information updated
- Track supplier performance
- Build good relationships

✅ **Reorder Strategy**
- Set reorder quantities based on:
  - Minimum order quantities
  - Bulk pricing breaks
  - Storage capacity
  - Usage patterns

### Data Management

✅ **Regular Backups**
- Export data weekly/monthly
- Store exports securely
- Keep historical records
- Test restore procedures

✅ **Clean Data**
- Remove obsolete items
- Update prices regularly
- Correct typos promptly
- Merge duplicate entries

✅ **Security**
- Don't share access publicly
- Backup database file
- Keep software updated
- Monitor for unusual activity

---

## 11. Troubleshooting

### Common Issues and Solutions

#### Issue: Can't Add Item - "SKU Already Exists"
**Cause**: Another item already uses this SKU
**Solution**: 
- Search inventory for existing SKU
- Use different SKU for new item
- Or edit existing item instead

#### Issue: Low Stock Alert Won't Clear
**Cause**: Quantity still below minimum level
**Solution**:
- Record purchase to increase quantity
- Or edit item to reduce minimum stock level
- Alert will clear when quantity > minimum

#### Issue: Barcode Won't Generate
**Cause**: No internet connection (TEC-IT API is online)
**Solution**:
- Check internet connection
- Verify barcode data is valid
- Try different barcode type
- Ensure no special characters (for some types)

#### Issue: Can't Find Item in Inventory
**Cause**: Filters are active
**Solution**:
- Clear search box
- Set category to "All Categories"
- Set stock filter to "All Stock Levels"
- Check if item was deleted

#### Issue: Purchase History Empty
**Cause**: No purchases recorded yet
**Solution**:
- Record first purchase
- Purchases appear only after recording
- Check date filters aren't excluding all records

#### Issue: Export Not Downloading
**Cause**: Browser blocking downloads
**Solution**:
- Check browser download settings
- Allow downloads from localhost
- Check Downloads folder
- Try different browser

#### Issue: Numbers Not Displaying Correctly
**Cause**: Incorrect data type entered
**Solution**:
- Use numbers only for quantity/price
- Don't include currency symbols in price field
- Use decimal point (.) not comma
- Ensure minimum stock is less than quantity

### Performance Issues

#### Slow Loading
- Too many items in inventory (1000+)
- Clear browser cache
- Close other browser tabs
- Restart application

#### Data Not Saving
- Check browser console for errors
- Ensure server is running
- Verify database permissions
- Check disk space

### Getting Help

If issues persist:

1. **Check Browser Console**
   - Press F12
   - Look for error messages in Console tab
   - Note any red error text

2. **Verify Server Status**
   - Check if server is running (terminal window)
   - Look for error messages
   - Try restarting: `npm start`

3. **Check Files**
   - Ensure all files are present
   - Verify `.env` configuration
   - Check database file exists

4. **Test in Different Browser**
   - Try Chrome, Firefox, or Edge
   - Clear browser cache
   - Disable extensions

---

## Quick Reference Card

### Keyboard Shortcuts
- **Ctrl + F** - Focus search box (in Inventory view)
- **Esc** - Close modal windows
- **Tab** - Navigate between form fields

### Status Indicators
- 🟢 Green = In Stock (Above minimum)
- 🟡 Yellow = Low Stock (At or below minimum)
- 🔴 Red = Out of Stock (Zero quantity)

### Action Icons
- 📊 - View/Generate Barcode
- ✏️ - Edit Item
- 🗑️ - Delete Item

### Best Practice Checklist
- [ ] Set minimum stock levels for all items
- [ ] Add supplier information
- [ ] Use consistent SKU format
- [ ] Record purchases immediately
- [ ] Check dashboard daily
- [ ] Export data weekly
- [ ] Review and adjust minimums monthly
- [ ] Physical stock count quarterly

---

## Glossary

**SKU** - Stock Keeping Unit, a unique identifier for each product

**Minimum Stock Level** - The threshold at which low stock alerts trigger

**Reorder Quantity** - Suggested amount to purchase when restocking

**Unit of Measure** - How the item is counted (pieces, kg, liters, etc.)

**Total Value** - Quantity multiplied by unit price

**Purchase History** - Log of all stock increases/arrivals

**Category** - Group classification for similar items

**Barcode** - Machine-readable code representing the SKU or product identifier

---

**Version**: 1.0.0  
**Last Updated**: November 2025  
**For Support**: Refer to README.md or system administrator

---

*This manual is designed to help you maximize the efficiency of your inventory management. Keep it handy for reference!* 📚
