# Smart Expense Tracker

A modern web application for tracking income and expenses with a beautiful responsive UI.

## Features

✨ **Modern UI Design** - Clean, responsive, and attractive interface
💰 **Income & Expense Tracking** - Add, edit, and delete transactions
📊 **Dashboard** - View total income, total expenses, and balance at a glance
📈 **Category-wise Summary** - Visualize expense distribution by category
🔍 **Search & Filter** - Search transactions by title/category or filter by type and category
📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
💾 **Local Storage** - All data stored in a JSON file (no external database needed)

## Project Structure

```
smart-expense-tracker/
├── public/
│   ├── index.html      - Main HTML file
│   ├── style.css       - CSS styling
│   └── script.js       - Frontend JavaScript
├── data/
│   └── transactions.json - Data storage (auto-created)
├── server.js           - Express.js server
├── package.json        - Project dependencies
├── .gitignore          - Git ignore rules
└── README.md           - This file
```

## Installation

### Prerequisites
- Node.js (v12 or higher)
- npm (Node Package Manager)

### Setup Steps

1. **Navigate to the project directory:**
   ```bash
   cd "smart expense tracker"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open in browser:**
   - Visit `http://localhost:5000` in your web browser
   - The application will be ready to use

## Usage

### Adding a Transaction
1. Fill in all fields in the "Add Transaction" form
2. Select the transaction type (Income or Expense)
3. Choose a category from the dropdown
4. Click "Add Transaction" button

### Viewing Transactions
- All transactions appear in the "Transactions" section
- Transactions are sorted by date (newest first)
- Each transaction shows: title, amount, category, date, and type

### Editing a Transaction
1. Click the "Edit" button on any transaction
2. Modify the details in the modal
3. Click "Update Transaction" to save changes

### Deleting a Transaction
1. Click the "Delete" button on any transaction
2. Confirm the deletion when prompted

### Searching & Filtering
- **Search**: Enter text to search by title or category
- **Filter by Type**: Select "Income" or "Expense" to filter
- **Filter by Category**: Select specific category to view
- **Reset**: Click "Reset Filters" to view all transactions

### Dashboard
The dashboard shows:
- **Total Income**: Sum of all income transactions
- **Total Expenses**: Sum of all expense transactions
- **Balance**: Income minus Expenses

### Category Summary
- Shows expense breakdown by category
- Displays visual bar chart for each category
- Categories sorted by expense amount (highest first)

## Transaction Fields

- **Title**: Description of the transaction
- **Amount**: Numerical value of the transaction
- **Category**: 
  - Income: Salary, Freelance, Bonus, Other Income
  - Expense: Food, Transport, Shopping, Entertainment, Utilities, Healthcare, Education, Rent, Other Expense
- **Date**: Date of the transaction
- **Type**: Income or Expense

## API Endpoints

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Add new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/search` - Search with filters

### Summary
- `GET /api/summary` - Get income, expenses, balance, and category-wise summary

## Data Storage

All transaction data is stored in `data/transactions.json`. The file is automatically created when the server starts for the first time.

Example data structure:
```json
[
  {
    "id": "uuid-string",
    "title": "Monthly Salary",
    "amount": 50000,
    "category": "Salary",
    "date": "2024-01-15",
    "type": "income",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Troubleshooting

### Port 5000 already in use
If port 5000 is already in use, modify the PORT variable in `server.js` to use a different port.

### CORS errors
The application includes CORS middleware. If you encounter CORS issues, check that the API_URL in `script.js` matches your server address.

### Transactions not loading
- Check that the server is running
- Verify the browser console for errors
- Ensure `data/transactions.json` file exists and has proper permissions

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: JSON file storage
- **Styling**: Custom CSS with Grid and Flexbox
- **API**: RESTful API with Express.js

## Future Enhancements

- User authentication and login
- SQLite/MongoDB database support
- Recurring transaction templates
- Budget alerts
- Export data as CSV/PDF
- Dark mode theme
- Monthly and yearly reports

## License

MIT License - Feel free to use this project for personal or commercial purposes.

## Support

If you encounter any issues or have suggestions for improvements, please check the browser console for error messages and ensure all dependencies are properly installed.

---

**Happy tracking!** 💸
