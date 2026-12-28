const API_URL = "/api/employees";
const form = document.getElementById("employeeForm");
const tableBody = document.getElementById("employeeTable");
const formMessage = document.getElementById("formMessage");
const listMessage = document.getElementById("listMessage");
let employees = [];

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("error", isError);
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}

async function checkApi() {
  const status = document.getElementById("apiStatus");
  try {
    await request("/api/health");
    status.textContent = "API connected";
  } catch {
    status.textContent = "API unavailable";
  }
}

function renderEmployees(filter = "") {
  const query = filter.trim().toLowerCase();
  const visible = employees.filter(employee =>
    [employee.name, employee.email, employee.department, employee.job_title]
      .some(value => String(value).toLowerCase().includes(query))
  );
  document.getElementById("employeeCount").textContent = employees.length;
  if (!visible.length) {
    tableBody.innerHTML = '<tr><td colspan="5" class="empty">No employees found.</td></tr>';
    return;
  }
  tableBody.innerHTML = visible.map(employee => `
    <tr>
      <td>${escapeHtml(employee.name)}</td>
      <td>${escapeHtml(employee.email)}</td>
      <td>${escapeHtml(employee.department)}</td>
      <td>${escapeHtml(employee.job_title)}</td>
      <td><div class="actions">
        <button class="edit" data-action="edit" data-id="${employee.id}">Edit</button>
        <button class="danger" data-action="delete" data-id="${employee.id}">Delete</button>
      </div></td>
    </tr>`).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

async function loadEmployees() {
  try {
    employees = await request(API_URL);
    renderEmployees(document.getElementById("searchInput").value);
    showMessage(listMessage, "");
  } catch (error) {
    showMessage(listMessage, error.message, true);
    tableBody.innerHTML = '<tr><td colspan="5" class="empty">Could not load employees.</td></tr>';
  }
}

function resetForm() {
  form.reset();
  document.getElementById("employeeId").value = "";
  document.getElementById("formTitle").textContent = "Add employee";
  document.getElementById("saveButton").textContent = "Add employee";
  document.getElementById("cancelButton").classList.add("hidden");
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const id = document.getElementById("employeeId").value;
  const employee = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    department: document.getElementById("department").value.trim(),
    jobTitle: document.getElementById("jobTitle").value.trim()
  };
  try {
    await request(id ? `${API_URL}/${id}` : API_URL, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(employee)
    });
    showMessage(formMessage, id ? "Employee updated." : "Employee added.");
    resetForm();
    await loadEmployees();
  } catch (error) {
    showMessage(formMessage, error.message, true);
  }
});

tableBody.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const employee = employees.find(item => item.id === Number(button.dataset.id));
  if (!employee) return;
  if (button.dataset.action === "edit") {
    document.getElementById("employeeId").value = employee.id;
    document.getElementById("name").value = employee.name;
    document.getElementById("email").value = employee.email;
    document.getElementById("department").value = employee.department;
    document.getElementById("jobTitle").value = employee.job_title;
    document.getElementById("formTitle").textContent = "Edit employee";
    document.getElementById("saveButton").textContent = "Save changes";
    document.getElementById("cancelButton").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (button.dataset.action === "delete" && confirm(`Delete ${employee.name}?`)) {
    try {
      await request(`${API_URL}/${employee.id}`, { method: "DELETE" });
      await loadEmployees();
      showMessage(listMessage, "Employee deleted.");
    } catch (error) {
      showMessage(listMessage, error.message, true);
    }
  }
});

document.getElementById("cancelButton").addEventListener("click", resetForm);
document.getElementById("searchInput").addEventListener("input", event => renderEmployees(event.target.value));
checkApi();
loadEmployees();
