const form = document.getElementById("transaction-form");
const list = document.getElementById("transaction-list");
const incomeDisplay = document.getElementById("total-income");
const expenseDisplay = document.getElementById("total-expenses");
const balanceDisplay = document.getElementById("net-balance");
const filter = document.getElementById("filter");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

form.addEventListener("submit", addTransaction);
filter.addEventListener("change", renderTransactions);

function addTransaction(e) {
  e.preventDefault();

  const date = document.getElementById("date").value;
  const desc = document.getElementById("description").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value;

  if (!date || !desc || isNaN(amount) || amount <= 0) {
    alert("Please fill out all fields correctly.");
    return;
  }

  const transaction = {
    id: Date.now(),
    date,
    desc,
    amount,
    type,
    category
  };

  transactions.push(transaction);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  form.reset();
  renderTransactions();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  renderTransactions();
}

function renderTransactions() {
  list.innerHTML = "";
  const selectedCategory = filter.value;
  let income = 0, expense = 0;
  const categoryTotals = {};

  transactions.forEach(transaction => {
    if (selectedCategory !== "all" && transaction.category !== selectedCategory) return;

    const li = document.createElement("li");
    li.className = transaction.type === "expense" ? "expense" : "income";
    li.innerHTML = `
      ${transaction.date} - ${transaction.desc} (${transaction.category}) - ₹${transaction.amount}
      <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">X</button>
    `;
    list.appendChild(li);

    if (transaction.type === "income") income += transaction.amount;
    else {
      expense += transaction.amount;
      categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + transaction.amount;
    }
  });

  incomeDisplay.textContent = income.toFixed(2);
  expenseDisplay.textContent = expense.toFixed(2);
  balanceDisplay.textContent = (income - expense).toFixed(2);

  renderChart(categoryTotals);
}

// Pie Chart
let chart;
function renderChart(data) {
  const ctx = document.getElementById("chart").getContext("2d");
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(data),
      datasets: [{
        label: "Expenses by Category",
        data: Object.values(data),
        backgroundColor: [
          "#FF6384", "#36A2EB", "#FFCE56", "#4CAF50", "#9C27B0"
        ]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

renderTransactions();
