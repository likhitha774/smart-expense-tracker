// API Configuration
const API_URL = 'http://localhost:5000/api';

// DOM Elements
const transactionForm = document.getElementById('transactionForm');
const transactionsList = document.getElementById('transactionsList');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const cancelEditBtn = document.getElementById('cancelEdit');
const closeModalBtn = document.querySelector('.close');
const searchInput = document.getElementById('searchInput');
const typeFilter = document.getElementById('typeFilter');
const categoryFilter = document.getElementById('categoryFilter');
const resetFilterBtn = document.getElementById('resetFilter');
const categoryChart = document.getElementById('categoryChart');
const summarySection = document.getElementById('summarySection');

// Set today's date as default
document.getElementById('date').valueAsDate = new Date();

// Event Listeners
transactionForm.addEventListener('submit', addTransaction);
editForm.addEventListener('submit', updateTransaction);
cancelEditBtn.addEventListener('click', closeModal);
closeModalBtn.addEventListener('click', closeModal);
searchInput.addEventListener('keyup', loadTransactions);
typeFilter.addEventListener('change', loadTransactions);
categoryFilter.addEventListener('change', loadTransactions);
resetFilterBtn.addEventListener('click', resetFilters);

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadTransactions();
    loadSummary();
    populateCategoryFilters();
});

// Load all transactions with filters
async function loadTransactions() {
    try {
        const search = searchInput.value;
        const type = typeFilter.value;
        const category = categoryFilter.value;

        let url = `${API_URL}/transactions/search?`;
        const params = new URLSearchParams();

        if (search) params.append('search', search);
        if (type) params.append('type', type);
        if (category) params.append('category', category);

        const response = await fetch(url + params.toString());
        const transactions = await response.json();

        if (transactions.error) {
            transactionsList.innerHTML = '<p class="empty-message">Error loading transactions</p>';
            return;
        }

        if (transactions.length === 0) {
            transactionsList.innerHTML = '<p class="empty-message">No transactions found. Add one to get started!</p>';
            return;
        }

        // Sort transactions by date (newest first)
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        transactionsList.innerHTML = transactions.map(transaction => `
            <div class="transaction-item ${transaction.type}">
                <div class="transaction-info">
                    <div class="transaction-header">
                        <div class="transaction-title">${escapeHtml(transaction.title)}</div>
                        <div class="transaction-date">${formatDate(transaction.date)}</div>
                    </div>
                    <div class="transaction-details">
                        <div class="transaction-detail">
                            <label>Category:</label>
                            <value>${escapeHtml(transaction.category)}</value>
                        </div>
                        <div class="transaction-detail">
                            <label>Type:</label>
                            <value>${capitalize(transaction.type)}</value>
                        </div>
                    </div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'income' ? '+' : '-'}₹${parseFloat(transaction.amount).toFixed(2)}
                </div>
                <div class="transaction-actions">
                    <button class="btn btn-info" onclick="editTransaction('${transaction.id}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteTransaction('${transaction.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading transactions:', error);
        transactionsList.innerHTML = '<p class="empty-message">Error loading transactions</p>';
    }
}

// Load summary and statistics
async function loadSummary() {
    try {
        const response = await fetch(`${API_URL}/summary`);
        const summary = await response.json();

        if (summary.error) {
            console.error('Error loading summary:', summary.error);
            return;
        }

        // Update dashboard
        document.getElementById('totalIncome').textContent = `₹${parseFloat(summary.totalIncome).toFixed(2)}`;
        document.getElementById('totalExpenses').textContent = `₹${parseFloat(summary.totalExpenses).toFixed(2)}`;
        document.getElementById('balance').textContent = `₹${parseFloat(summary.balance).toFixed(2)}`;

        // Update balance color
        const balanceElement = document.getElementById('balance');
        if (summary.balance >= 0) {
            balanceElement.style.color = '#10b981';
        } else {
            balanceElement.style.color = '#ef4444';
        }

        // Load category-wise expense summary
        if (Object.keys(summary.categoryWiseExpense).length > 0) {
            loadCategorySummary(summary.categoryWiseExpense);
            summarySection.style.display = 'block';
        } else {
            summarySection.style.display = 'none';
        }
    } catch (error) {
        console.error('Error loading summary:', error);
    }
}

// Load category-wise expense summary
function loadCategorySummary(categoryWiseExpense) {
    const maxAmount = Math.max(...Object.values(categoryWiseExpense));

    const categoryHtml = Object.entries(categoryWiseExpense)
        .sort((a, b) => b[1] - a[1])
        .map(([category, amount]) => {
            const percentage = (amount / maxAmount) * 100;
            return `
                <div class="category-item">
                    <div class="category-name">${escapeHtml(category)}</div>
                    <div class="category-amount">₹${parseFloat(amount).toFixed(2)}</div>
                    <div class="category-bar">
                        <div class="category-bar-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
        }).join('');

    categoryChart.innerHTML = categoryHtml;
}

// Populate category filter dropdown
async function populateCategoryFilters() {
    try {
        const response = await fetch(`${API_URL}/transactions`);
        const transactions = await response.json();

        const categories = new Set();
        transactions.forEach(t => categories.add(t.category));

        const sortedCategories = Array.from(categories).sort();
        const categoryOptions = sortedCategories.map(cat => `<option value="${cat}">${cat}</option>`).join('');

        categoryFilter.innerHTML = '<option value="">All Categories</option>' + categoryOptions;
    } catch (error) {
        console.error('Error populating category filters:', error);
    }
}

// Add new transaction
async function addTransaction(e) {
    e.preventDefault();

    const title = document.getElementById('title').value;
    const amount = document.getElementById('amount').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const type = document.querySelector('input[name="type"]:checked').value;

    if (!title || !amount || !category || !date || !type) {
        alert('Please fill in all fields');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/transactions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, amount, category, date, type })
        });

        const result = await response.json();

        if (response.ok) {
            // Reset form
            transactionForm.reset();
            document.getElementById('date').valueAsDate = new Date();

            // Reload transactions
            loadTransactions();
            loadSummary();
            populateCategoryFilters();

            showNotification('Transaction added successfully!');
        } else {
            showNotification(result.error || 'Error adding transaction', 'error');
        }
    } catch (error) {
        console.error('Error adding transaction:', error);
        showNotification('Error adding transaction', 'error');
    }
}

// Open edit modal
async function editTransaction(id) {
    try {
        const response = await fetch(`${API_URL}/transactions`);
        const transactions = await response.json();
        const transaction = transactions.find(t => t.id === id);

        if (!transaction) {
            showNotification('Transaction not found', 'error');
            return;
        }

        document.getElementById('editId').value = transaction.id;
        document.getElementById('editTitle').value = transaction.title;
        document.getElementById('editAmount').value = transaction.amount;
        document.getElementById('editCategory').value = transaction.category;
        document.getElementById('editDate').value = transaction.date;
        document.querySelector(`input[name="editType"][value="${transaction.type}"]`).checked = true;

        editModal.classList.add('show');
    } catch (error) {
        console.error('Error loading transaction for edit:', error);
        showNotification('Error loading transaction', 'error');
    }
}

// Update transaction
async function updateTransaction(e) {
    e.preventDefault();

    const id = document.getElementById('editId').value;
    const title = document.getElementById('editTitle').value;
    const amount = document.getElementById('editAmount').value;
    const category = document.getElementById('editCategory').value;
    const date = document.getElementById('editDate').value;
    const type = document.querySelector('input[name="editType"]:checked').value;

    if (!title || !amount || !category || !date || !type) {
        alert('Please fill in all fields');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/transactions/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, amount, category, date, type })
        });

        const result = await response.json();

        if (response.ok) {
            closeModal();
            loadTransactions();
            loadSummary();
            showNotification('Transaction updated successfully!');
        } else {
            showNotification(result.error || 'Error updating transaction', 'error');
        }
    } catch (error) {
        console.error('Error updating transaction:', error);
        showNotification('Error updating transaction', 'error');
    }
}

// Delete transaction
async function deleteTransaction(id) {
    if (!confirm('Are you sure you want to delete this transaction?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/transactions/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok) {
            loadTransactions();
            loadSummary();
            showNotification('Transaction deleted successfully!');
        } else {
            showNotification(result.error || 'Error deleting transaction', 'error');
        }
    } catch (error) {
        console.error('Error deleting transaction:', error);
        showNotification('Error deleting transaction', 'error');
    }
}

// Close modal
function closeModal() {
    editModal.classList.remove('show');
    editForm.reset();
}

// Reset filters
function resetFilters() {
    searchInput.value = '';
    typeFilter.value = '';
    categoryFilter.value = '';
    loadTransactions();
}

// Utility functions
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background-color: ${type === 'error' ? '#ef4444' : '#10b981'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 2000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}
