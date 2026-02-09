const token = localStorage.getItem("adminToken");
if (!token) location.href = "adminlogin.html";

/* ---------- LOAD DASHBOARD ---------- */
async function loadDashboard() {
  try {
    const res = await axios.get("/api/admin/dashboard", {
      headers: { Authorization: token }
    });

    const d = res.data.dashboard;

    document.getElementById("totalUsers").innerText = d.totalUsers;
    document.getElementById("totalCharities").innerText = d.totalCharities;
    document.getElementById("totalDonations").innerText = d.totalDonations;
    document.getElementById("totalAmount").innerText = `₹ ${d.totalAmount}`;

  } catch (err) {
    console.error("Dashboard load failed");
  }
}

/* ---------- TAB SWITCH ---------- */
function showTab(tab) {
  document.querySelectorAll(".tab-section").forEach(s => s.classList.add("hidden"));
  document.getElementById(tab).classList.remove("hidden");

  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  event.target.classList.add("active");
}

/* ---------- CHARITIES ---------- */
async function loadCharities() {
  const res = await axios.get("/api/admin/charities/pending", {
    headers: { Authorization: token }
  });

  const list = document.getElementById("charityList");
  list.innerHTML = "";

  res.data.charities.forEach(c => {
    list.innerHTML += `
      <div class="admin-card">
        <h4>${c.name}</h4>
        <p>${c.description}</p>
        <div class="card-actions">
          <button class="approve-btn" onclick="approveCharity(${c.id})">Approve</button>
          <button class="reject-btn" onclick="rejectCharity(${c.id})">Reject</button>
        </div>
      </div>
    `;
  });
}

/* ---------- USERS ---------- */
async function loadUsers() {
  const res = await axios.get("/api/admin/users", {
    headers: { Authorization: token }
  });

  const list = document.getElementById("userList");
  list.innerHTML = "";

  res.data.users.forEach(u => {
    list.innerHTML += `
      <div class="admin-card">
        <h4>${u.name} (${u.email})</h4>
        <p>Role: ${u.role}</p>
      </div>
    `;
  });
}

/* ---------- ACTIONS ---------- */
/* ---------- ACTIONS ---------- */
async function approveCharity(id) {
  try {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      alert("You are not logged in!");
      return location.href = "adminlogin.html";
    }

    // API call to approve charity
    const res = await axios.put(`/api/admin/charities/${id}/approve`, {}, {
      headers: { Authorization: token }
    });

    if (res.data.success) {
      alert("Charity approved successfully! Email sent to the user.");
      // Reload charities and dashboard counts
      loadCharities();
      loadDashboard();
    } else {
      alert("Failed to approve charity.");
    }

  } catch (err) {
    console.error("Approval error:", err);
    alert("Something went wrong while approving the charity.");
  }
}

async function rejectCharity(id) {
  try {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      alert("You are not logged in!");
      return location.href = "adminlogin.html";
    }

    const reason = prompt("Reason for rejection?");
    if (!reason) return;

    // API call to reject charity
    const res = await axios.put(`/api/admin/charities/${id}/reject`, { reason }, {
      headers: { Authorization: token }
    });

    if (res.data.success) {
      alert("Charity rejected successfully! Email sent to the user.");
      loadCharities();
    } else {
      alert("Failed to reject charity.");
    }

  } catch (err) {
    console.error("Rejection error:", err);
    alert("Something went wrong while rejecting the charity.");
  }
}

function logout() {
  localStorage.removeItem("adminToken");
  location.href = "adminlogin.html";
}

/* ---------- INIT ---------- */
loadDashboard();
loadCharities();
loadUsers();