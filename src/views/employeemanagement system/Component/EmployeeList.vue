<template>
  <div > <!-- class="container" -->
    <!-- Page header  -->
    <div class="page-header">
      <h1>Employees</h1>
      <div class="header-actions">
        <router-link to="/employees/report" class="btn btn-secondary mr-2">
          <v-icon icon="mdi-file-chart" class="mr-1"></v-icon> View Report
        </router-link>
        <router-link to="/employees/create" class="btn btn-primary">
          + Add Employee
        </router-link>
      </div>
    </div>

    <!-- Search bar -->
    <div class="search-bar">
      <input
        v-model="searchPhone"
        type="text"
        placeholder="Search by phone number…"
        class="input"
        @input="onSearchInput"
      />
      <button class="btn btn-secondary" @click="clearSearch">Clear</button>
    </div>

    <!-- Error message -->
    <p v-if="error" class="alert alert-error">{{ error }}</p>

    <!-- Loading state -->
    <p v-if="loading" class="status-text">Loading employees…</p>

    <!-- Empty state -->
    <p v-else-if="!employees.length" class="status-text">
      No employees found.
    </p>

    <!-- Employee table -->
    <div v-else class="table-wrapper">
      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Designation</th>
            <th class="num">Monthly Package</th>
            <th class="num">Monthly Tax</th>
            <th class="num">Monthly Net</th>
            <th class="num">Yearly Bonus</th>
            <th class="num">Yearly Net</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="emp in employees" :key="emp.id">
            <td>{{ emp.name }}</td>
            <td>{{ emp.email }}</td>
            <td>{{ emp.phone }}</td>
            <td>
              <span :class="['badge', `badge-${emp.designation.toLowerCase()}`]">
                {{ emp.designation }}
              </span>
            </td>
            <td class="num">{{ formatCurrency(emp.monthly_salary_package) }}</td>
            <td class="num">{{ formatCurrency(emp.monthly_tax_value) }}</td>
            <td class="num">{{ formatCurrency(emp.monthly_net_salary) }}</td>
            <td class="num">{{ formatCurrency(emp.yearly_increasing_bonus) }}</td>
            <td class="num">{{ formatCurrency(emp.yearly_net_salary) }}</td>
            <td class="actions">
              <router-link
                :to="`/employees/${emp.id}/edit`"
                class="btn btn-sm btn-secondary"
              >
                Edit
              </router-link>
              <button
                class="btn btn-sm btn-danger"
                @click="confirmDelete(emp)"
              >
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Delete confirmation modal -->
    <div v-if="deleteTarget" class="modal-overlay" @click.self="cancelDelete">
      <div class="modal">
        <h2>Delete Employee</h2>
        <p>
          Are you sure you want to delete
          <strong>{{ deleteTarget.name }}</strong>? This cannot be undone.
        </p>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="cancelDelete">Cancel</button>
          <button class="btn btn-danger" :disabled="deleting" @click="doDelete">
            {{ deleting ? 'Deleting…' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * EmployeeList.vue
 *
 * Displays all employees in a table with search-by-phone,
 * inline delete confirmation, and navigation to the edit view.
 */

import { fetchEmployees, searchByPhone, deleteEmployee } from '@/plugins/employeeStore'

export default {
  data() {
    return {
      // Reactive state
      employees:    [],
      loading:      false,
      error:        null,
      searchPhone:  '',
      deleteTarget: null,
      deleting:     false,
      searchTimer:  null,
    }
  },

  mounted() {
    // Lifecycle
    this.loadAll()
  },

  methods: {
    // Data loading
    async loadAll() {
      this.loading = true
      this.error   = null

      try {
        this.employees = await fetchEmployees()
      } catch (err) {
        this.error = 'Failed to load employees. Is the API running?'
        console.error(err)
      } finally {
        this.loading = false
      }
    },

    // Search

    /** Debounce search so we don't fire on every keystroke */
    onSearchInput() {
      clearTimeout(this.searchTimer)

      if (!this.searchPhone.trim()) {
        this.loadAll()
        return
      }

      this.searchTimer = setTimeout(async () => {
        this.loading = true
        this.error   = null

        try {
          this.employees = await searchByPhone(this.searchPhone.trim())
        } catch (err) {
          this.error = 'Search failed. Please try again.'
        } finally {
          this.loading = false
        }
      }, 400) // 400 ms debounce
    },

    clearSearch() {
      this.searchPhone = ''
      this.loadAll()
    },

    // Delete
    confirmDelete(employee) {
      this.deleteTarget = employee
    },

    cancelDelete() {
      this.deleteTarget = null
    },

    async doDelete() {
      if (!this.deleteTarget) return

      this.deleting = true

      try {
        await deleteEmployee(this.deleteTarget.id)
        this.employees    = this.employees.filter(e => e.id !== this.deleteTarget.id)
        this.deleteTarget = null
      } catch (err) {
        this.error = 'Delete failed. Please try again.'
      } finally {
        this.deleting = false
      }
    },

    // Formatting

    /**
     * Format a number as Sri Lankan Rupees (LKR).
     *
     * @param {number} value
     * @returns {string}
     */
    formatCurrency(value) {
      return new Intl.NumberFormat('en-LK', {
        style:           'currency',
        currency:        'LKR',
        maximumFractionDigits: 0,
      }).format(value ?? 0)
    },
  },
}
</script>

<style scoped>
/* Container */
.container {
  max-width: 1300px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

/* Page header */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.page-header h1 {
  font-size: 1.6rem;
  font-weight: 700;
  color: #1e293b;
}

/* Search bar */
.search-bar {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.input {
  flex: 1;
  padding: 0.55rem 0.9rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.15s;
}

.input:focus {
  border-color: #6366f1;
}

/* Table */
.table-wrapper {
  overflow-x: auto;
  border-radius: 8px;
  box-shadow: 0 1px 6px rgb(0 0 0 / 0.08);
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  background: #fff;
}

.table th,
.table td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
  white-space: nowrap;
}

.table th {
  background: #f8fafc;
  font-weight: 600;
  color: #475569;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.table tbody tr:hover {
  background: #f8fafc;
}

.num {
  text-align: right;
}

/* Designation badges */
.badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge-intern    { background: #e0f2fe; color: #0369a1; }
.badge-associate { background: #fef9c3; color: #854d0e; }
.badge-senior    { background: #dcfce7; color: #166534; }
.badge-manager   { background: #ede9fe; color: #5b21b6; }

/* Action buttons */
.actions {
  display: flex;
  gap: 0.4rem;
  align-items: center;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  text-decoration: none;
  transition: opacity 0.15s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-sm { padding: 0.3rem 0.7rem; font-size: 0.8rem; }

.btn-primary   { background: #6366f1; color: #fff; }
.btn-secondary { background: #e2e8f0; color: #1e293b; }
.btn-danger    { background: #ef4444; color: #fff; }

.btn-primary:hover   { opacity: 0.88; }
.btn-secondary:hover { opacity: 0.80; }
.btn-danger:hover    { opacity: 0.88; }

/* Alerts */
.alert {
  padding: 0.75rem 1rem;
  border-radius: 6px;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.alert-error { background: #fee2e2; color: #991b1b; }

.status-text {
  text-align: center;
  color: #64748b;
  padding: 2rem 0;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: #fff;
  border-radius: 10px;
  padding: 2rem;
  width: 90%;
  max-width: 420px;
  box-shadow: 0 10px 40px rgb(0 0 0 / 0.2);
}

.modal h2 {
  margin-bottom: 0.75rem;
  font-size: 1.15rem;
  color: #1e293b;
}

.modal p {
  color: #475569;
  margin-bottom: 1.5rem;
  line-height: 1.6;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
</style>
