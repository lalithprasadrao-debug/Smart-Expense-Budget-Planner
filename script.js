// Wait for the DOM to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {
    // Get references to all the necessary DOM elements
    const budgetInput = document.getElementById('budget-input');
    const setBudgetBtn = document.getElementById('set-budget-btn');
    const expenseForm = document.getElementById('expense-form');
    const expenseAmountInput = document.getElementById('expense-amount');
    const expenseCategoryInput = document.getElementById('expense-category');
    const expenseDescriptionInput = document.getElementById('expense-description');
    const totalSpendingSpan = document.getElementById('total-spending');
    const budgetLeftSpan = document.getElementById('budget-left');
    const expenseList = document.getElementById('expense-list');
    const expenseChartCanvas = document.getElementById('expense-chart');

    // Initialize budget and expenses from localStorage or set to defaults
    let budget = parseFloat(localStorage.getItem('budget')) || 0;
    let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

    // Function to update the display (budget, spending, and expenses list)
    const updateDisplay = () => {
        const totalSpending = expenses.reduce((total, expense) => total + expense.amount, 0);
        const budgetLeft = budget - totalSpending;

        budgetInput.value = budget > 0 ? budget : '';
        totalSpendingSpan.textContent = `₹${totalSpending.toFixed(2)}`;
        budgetLeftSpan.textContent = `₹${budgetLeft.toFixed(2)}`;

        // Clear the current expense list
        expenseList.innerHTML = '';

        // Add each expense to the list
        expenses.forEach((expense, index) => {
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <span>${expense.description} (${expense.category})</span>
                <span>₹${expense.amount.toFixed(2)}</span>
                <button class="delete-btn" data-index="${index}">Remove</button>
            `;
            expenseList.appendChild(listItem);
        });

        // Update the chart
        updateChart();
    };

    // Function to update the pie chart
    const updateChart = () => {
        const categorySpending = expenses.reduce((acc, expense) => {
            acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
            return acc;
        }, {});

        const chartData = {
            labels: Object.keys(categorySpending),
            datasets: [{
                data: Object.values(categorySpending),
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF']
            }]
        };

        // If a chart instance already exists, destroy it before creating a new one
        if (window.expenseChart instanceof Chart) {
            window.expenseChart.destroy();
        }

        // Create a new pie chart
        window.expenseChart = new Chart(expenseChartCanvas, {
            type: 'pie',
            data: chartData
        });
    };

    // Event listener for setting the budget
    setBudgetBtn.addEventListener('click', () => {
        const newBudget = parseFloat(budgetInput.value);
        if (!isNaN(newBudget) && newBudget > 0) {
            budget = newBudget;
            localStorage.setItem('budget', budget);
            updateDisplay();
        } else {
            alert('Please enter a valid budget amount.');
        }
    });

    // Event listener for adding a new expense
    expenseForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Prevent form from submitting the traditional way

        const amount = parseFloat(expenseAmountInput.value);
        const category = expenseCategoryInput.value;
        const description = expenseDescriptionInput.value;

        if (!isNaN(amount) && amount > 0 && description) {
            const newExpense = { amount, category, description };
            expenses.push(newExpense);
            localStorage.setItem('expenses', JSON.stringify(expenses));
            updateDisplay();

            // Clear the form fields
            expenseAmountInput.value = '';
            expenseDescriptionInput.value = '';
        } else {
            alert('Please fill in all fields with valid values.');
        }
    });

    // Event listener for deleting an expense
    expenseList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const index = parseInt(e.target.getAttribute('data-index'));
            expenses.splice(index, 1); // Remove the expense from the array
            localStorage.setItem('expenses', JSON.stringify(expenses)); // Update localStorage
            updateDisplay(); // Re-render the list and totals
        }
    });

    // Initial display update when the page loads
    updateDisplay();
});