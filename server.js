const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, 'data', 'transactions.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Initialize data file if it doesn't exist
function initializeDatabase() {
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
}

// Helper functions to read and write data
function readTransactions() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading transactions:', error);
    return [];
  }
}

function writeTransactions(transactions) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(transactions, null, 2));
  } catch (error) {
    console.error('Error writing transactions:', error);
  }
}

// API Routes

// Get all transactions
app.get('/api/transactions', (req, res) => {
  try {
    const transactions = readTransactions();
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Add new transaction
app.post('/api/transactions', (req, res) => {
  try {
    const { title, amount, category, date, type } = req.body;

    if (!title || !amount || !category || !date || !type) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const transactions = readTransactions();
    const newTransaction = {
      id: uuidv4(),
      title,
      amount: parseFloat(amount),
      category,
      date,
      type,
      createdAt: new Date().toISOString()
    };

    transactions.push(newTransaction);
    writeTransactions(transactions);

    res.status(201).json({ message: 'Transaction added successfully', transaction: newTransaction });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add transaction' });
  }
});

// Update transaction
app.put('/api/transactions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount, category, date, type } = req.body;

    if (!title || !amount || !category || !date || !type) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const transactions = readTransactions();
    const index = transactions.findIndex(t => t.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    transactions[index] = {
      ...transactions[index],
      title,
      amount: parseFloat(amount),
      category,
      date,
      type
    };

    writeTransactions(transactions);
    res.json({ message: 'Transaction updated successfully', transaction: transactions[index] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update transaction' });
  }
});

// Delete transaction
app.delete('/api/transactions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const transactions = readTransactions();
    const index = transactions.findIndex(t => t.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const deletedTransaction = transactions.splice(index, 1);
    writeTransactions(transactions);

    res.json({ message: 'Transaction deleted successfully', transaction: deletedTransaction[0] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

// Get summary statistics
app.get('/api/summary', (req, res) => {
  try {
    const transactions = readTransactions();
    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryWiseExpense = {};

    transactions.forEach(transaction => {
      const amount = transaction.amount;
      if (transaction.type === 'income') {
        totalIncome += amount;
      } else if (transaction.type === 'expense') {
        totalExpenses += amount;
        categoryWiseExpense[transaction.category] = (categoryWiseExpense[transaction.category] || 0) + amount;
      }
    });

    res.json({
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      categoryWiseExpense
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// Search and filter transactions
app.get('/api/transactions/search', (req, res) => {
  try {
    const { type, category, startDate, endDate, search } = req.query;
    let transactions = readTransactions();

    if (type) {
      transactions = transactions.filter(t => t.type === type);
    }

    if (category) {
      transactions = transactions.filter(t => t.category === category);
    }

    if (startDate) {
      transactions = transactions.filter(t => new Date(t.date) >= new Date(startDate));
    }

    if (endDate) {
      transactions = transactions.filter(t => new Date(t.date) <= new Date(endDate));
    }

    if (search) {
      const searchLower = search.toLowerCase();
      transactions = transactions.filter(t => t.title.toLowerCase().includes(searchLower) || t.category.toLowerCase().includes(searchLower));
    }

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search transactions' });
  }
});

// Initialize database and start server
initializeDatabase();

app.listen(PORT, () => {
  console.log(`Smart Expense Tracker server is running on http://localhost:${PORT}`);
  console.log('Server started successfully!');
});
