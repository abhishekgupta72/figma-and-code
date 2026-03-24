// ================= AUTH =================

// Signup
function signup() {

  let name = document.getElementById("name").value;
  let email = document.getElementById("email").value;
  let password = document.getElementById("password").value;
  let confirmPassword = document.getElementById("confirmPassword").value;

  if (!name || !email || !password || !confirmPassword) {
    alert("Fill all fields!");
    return;
  }

  if (password !== confirmPassword) {
    alert("Passwords do not match!");
    return;
  }

  let user = { name, email, password };
  localStorage.setItem("user", JSON.stringify(user));

  alert("Signup Successful!");
  window.location.href = "login.html";
}

// Login
function login() {
  let savedUser = JSON.parse(localStorage.getItem("user"));

  let email = document.getElementById("email").value;
  let password = document.getElementById("password").value;

  if (!savedUser) {
    alert("No user found! Signup first.");
    return;
  }

  if (email === savedUser.email && password === savedUser.password) {
    localStorage.setItem("loggedIn", "true");
    window.location.href = "index.html";
  } else {
    alert("Invalid email or password");
  }
}

// Protect pages
if (!window.location.href.includes("login.html") &&
    !window.location.href.includes("signup.html")) {

  if (localStorage.getItem("loggedIn") !== "true") {
    window.location.href = "login.html";
  }
}

// Logout
function logout() {
  localStorage.removeItem("loggedIn");
  window.location.href = "login.html";
}


// ================= DATA =================

let data = JSON.parse(localStorage.getItem("transactions")) || [];

// Add transaction
function addTransaction() {
  let desc = document.getElementById("desc").value;
  let amount = parseInt(document.getElementById("amount").value);
  let type = document.getElementById("type").value;
  let date = document.getElementById("date").value;

  if (!desc || !amount || !date) {
    alert("Fill all fields!");
    return;
  }

  data.push({ desc, amount, type, date });
  localStorage.setItem("transactions", JSON.stringify(data));

  alert("Transaction Added!");
  window.location.href = "index.html";
}

// Delete
function del(i) {
  data.splice(i, 1);
  localStorage.setItem("transactions", JSON.stringify(data));
  loadData();
}

// Load data everywhere
function loadData() {
  let income = 0, expense = 0;

  let list = document.getElementById("list");
  let table = document.getElementById("tableData");

  if (list) list.innerHTML = "";
  if (table) table.innerHTML = "";

  data.forEach((t, i) => {

    if (t.type === "income") income += t.amount;
    else expense += t.amount;

    if (list) {
      list.innerHTML += `
        <li class="list-group-item d-flex justify-content-between">
          ${t.desc} <span>₹${t.amount}</span>
        </li>`;
    }

    if (table) {
      table.innerHTML += `
      <tr>
        <td>${t.desc}</td>
        <td>₹${t.amount}</td>
        <td>${t.type}</td>
        <td>${t.date}</td>
        <td><button onclick="del(${i})" class="btn btn-danger btn-sm">Delete</button></td>
      </tr>`;
    }
  });

  // Show user in profile
if (document.getElementById("userName")) {
  let user = JSON.parse(localStorage.getItem("user"));

  if (user) {
    document.getElementById("userName").innerText = user.name;
    document.getElementById("userEmail").innerText = user.email;
  }
}

function renderTable(filteredData) {

  let table = document.getElementById("tableData");
  if (!table) return;

  table.innerHTML = "";

  filteredData.forEach((t, i) => {

    let badge = t.type === "income"
      ? '<span class="badge bg-success">Income</span>'
      : '<span class="badge bg-danger">Expense</span>';

    table.innerHTML += `
      <tr>
        <td>${t.desc}</td>
        <td>₹${t.amount}</td>
        <td>${badge}</td>
        <td>${t.date}</td>
        <td class="text-center">
          <button onclick="del(${i})" class="btn btn-sm btn-outline-danger">🗑</button>
        </td>
      </tr>
    `;
  });
}


// FILTER + SEARCH LOGIC
function applyFilters() {

  let search = document.getElementById("search").value.toLowerCase();
  let type = document.getElementById("filter").value;

  let filtered = data.filter(t => {

    let matchSearch = t.desc.toLowerCase().includes(search);
    let matchType = (type === "all" || t.type === type);

    return matchSearch && matchType;
  });

  renderTable(filtered);
}


// EVENT LISTENERS
if (document.getElementById("search")) {
  document.getElementById("search").addEventListener("keyup", applyFilters);
}

if (document.getElementById("filter")) {
  document.getElementById("filter").addEventListener("change", applyFilters);
}


// INITIAL LOAD
if (document.getElementById("tableData")) {
  renderTable(data);
}

// ===== ANALYTICS FIX =====
function loadAnalytics() {

  let income = 0, expense = 0;

  data.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  let balance = income - expense;

  // Update cards
  if (document.getElementById("balance")) {
    document.getElementById("balance").innerText = "₹" + balance;
    document.getElementById("income").innerText = "₹" + income;
    document.getElementById("expense").innerText = "₹" + expense;
  }

  // PIE CHART (FIXED SIZE)
  if (document.getElementById("pieChart")) {
    new Chart(document.getElementById("pieChart"), {
      type: 'doughnut',
      data: {
        labels: ["Income", "Expense"],
        datasets: [{
          data: [income, expense],
          backgroundColor: ["#4CAF50", "#F44336"]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom"
          }
        }
      }
    });
  }

  // BAR CHART (FIXED SIZE)
  if (document.getElementById("barChart")) {

    let months = Array(12).fill(0);

    data.forEach(t => {
      if (t.date) {
        let m = new Date(t.date).getMonth();
        months[m] += t.amount;
      }
    });

    new Chart(document.getElementById("barChart"), {
      type: 'bar',
      data: {
        labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
        datasets: [{
          label: "Monthly Data",
          data: months,
          backgroundColor: "#4CAF50"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

}

// CALL FUNCTION
loadAnalytics();



  let balance = income - expense;

  if (document.getElementById("balance")) {
    document.getElementById("balance").innerText = "₹" + balance;
    document.getElementById("income").innerText = "₹" + income;
    document.getElementById("expense").innerText = "₹" + expense;
  }
}

loadData();