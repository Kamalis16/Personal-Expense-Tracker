const STORAGE_KEY = "personal-expense-tracker-transactions";
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const monthFilter = document.getElementById("month-filter");
const list = document.getElementById("transaction-list");
const message = document.getElementById("form-message");

let transactions = loadTransactions();

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value);
}

function render() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  document.getElementById("income").textContent = formatCurrency(income);
  document.getElementById("expenses").textContent = formatCurrency(expenses);
  document.getElementById("balance").textContent = formatCurrency(income - expenses);

  const selectedMonth = monthFilter.value;
  const visible = transactions
    .filter(item => !selectedMonth || item.date.startsWith(selectedMonth))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  if (visible.length === 0) {
    list.innerHTML = '<tr><td colspan="5" class="empty">No transactions found for this month.</td></tr>';
    return;
  }

  list.innerHTML = "";
  visible.forEach(item => {
    const row = document.createElement("tr");
    const description = document.createElement("td");
    const category = document.createElement("td");
    const date = document.createElement("td");
    const amount = document.createElement("td");
    const action = document.createElement("td");
    const deleteButton = document.createElement("button");

    description.textContent = item.description;
    category.textContent = item.category;
    date.textContent = item.date;
    amount.textContent = `${item.type === "income" ? "+" : "−"}${formatCurrency(item.amount)}`;
    amount.className = item.type === "income" ? "amount-income" : "amount-expense";

    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${item.description}`);
    deleteButton.addEventListener("click", () => {
      transactions = transactions.filter(transaction => transaction.id !== item.id);
      saveTransactions();
      render();
    });

    action.appendChild(deleteButton);
    row.append(description, category, date, amount, action);
    list.appendChild(row);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!description || !Number.isFinite(amount) || amount <= 0 || !date) {
    message.textContent = "Please enter a description, valid amount, and date.";
    return;
  }

  transactions.push({
    id: Date.now(),
    description,
    amount,
    type: typeInput.value,
    category: categoryInput.value,
    date
  });

  saveTransactions();
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  message.textContent = "Transaction added successfully.";
  render();
});

monthFilter.addEventListener("change", render);
dateInput.value = new Date().toISOString().slice(0, 10);
render();
