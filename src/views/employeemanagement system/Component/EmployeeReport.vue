<template>
  <div class="container">
    <!-- Page header -->
    <div class="page-header">
      <div class="header-left">
        <router-link to="/employees" class="back-link">← Back to Employees</router-link>
        <h1>Salary & Compensation Report</h1>
      </div>
      <button class="btn btn-primary btn-print" @click="printReport">
        <v-icon icon="mdi-printer" class="mr-1"></v-icon> Print Report
      </button>
    </div>

    <!-- Stats Overview -->
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">Total Monthly Payroll</span>
        <span class="stat-value">{{ formatCurrency(totals.monthlyPayroll) }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Total Monthly Tax</span>
        <span class="stat-value tax-color">{{ formatCurrency(totals.monthlyTax) }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Total Yearly Net Paid</span>
        <span class="stat-value net-color">{{ formatCurrency(totals.yearlyNet) }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Total Employees</span>
        <span class="stat-value count-color">{{ employees.length }}</span>
      </div>
    </div>

    <!-- Search & Filter -->
    <div class="search-bar no-print">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Filter by name, designation, or phone…"
        class="input"
      />
      <button class="btn btn-secondary" @click="searchQuery = ''">Clear</button>
    </div>

    <!-- Loading state -->
    <p v-if="loading" class="status-text">Loading report data…</p>

    <!-- Empty state -->
    <p v-else-if="!filteredEmployees.length" class="status-text">
      No matching employee records found.
    </p>

    <!-- Report Table -->
    <div v-else class="table-wrapper print-area">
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
          </tr>
        </thead>
        <tbody>
          <tr v-for="emp in filteredEmployees" :key="emp.id">
            <td class="font-weight-bold">{{ emp.name }}</td>
            <td>{{ emp.email }}</td>
            <td>{{ emp.phone }}</td>
            <td>
              <span :class="['badge', `badge-${emp.designation.toLowerCase()}`]">
                {{ emp.designation }}
              </span>
            </td>
            <td class="num">{{ formatCurrency(emp.monthly_salary_package) }}</td>
            <td class="num tax-text">{{ formatCurrency(emp.monthly_tax_value) }}</td>
            <td class="num net-text font-weight-bold">{{ formatCurrency(emp.monthly_net_salary) }}</td>
            <td class="num bonus-text">{{ formatCurrency(emp.yearly_increasing_bonus) }}</td>
            <td class="num yearly-net-text font-weight-bold">{{ formatCurrency(emp.yearly_net_salary) }}</td>
          </tr>
          <!-- Totals Row -->
          <tr class="totals-row">
            <td colspan="4" class="text-right font-weight-bold">Report Totals:</td>
            <td class="num font-weight-bold">{{ formatCurrency(totals.monthlyPayroll) }}</td>
            <td class="num font-weight-bold tax-text">{{ formatCurrency(totals.monthlyTax) }}</td>
            <td class="num font-weight-bold net-text">{{ formatCurrency(totals.monthlyNet) }}</td>
            <td class="num font-weight-bold bonus-text">{{ formatCurrency(totals.yearlyBonus) }}</td>
            <td class="num font-weight-bold yearly-net-text">{{ formatCurrency(totals.yearlyNet) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { fetchEmployees } from '@/plugins/employeeStore'

export default {
  data() {
    return {
      employees:   [],
      loading:     false,
      searchQuery: '',
    }
  },

  computed: {
    filteredEmployees() {
      const query = this.searchQuery.toLowerCase().trim()
      if (!query) return this.employees

      return this.employees.filter(emp =>
        emp.name.toLowerCase().includes(query) ||
        emp.designation.toLowerCase().includes(query) ||
        emp.phone.includes(query) ||
        emp.email.toLowerCase().includes(query)
      )
    },

    totals() {
      let monthlyPayroll = 0
      let monthlyTax     = 0
      let monthlyNet     = 0
      let yearlyBonus    = 0
      let yearlyNet      = 0

      this.filteredEmployees.forEach(emp => {
        monthlyPayroll += Number(emp.monthly_salary_package) || 0
        monthlyTax     += Number(emp.monthly_tax_value)      || 0
        monthlyNet     += Number(emp.monthly_net_salary)     || 0
        yearlyBonus    += Number(emp.yearly_increasing_bonus) || 0
        yearlyNet      += Number(emp.yearly_net_salary)       || 0
      })

      return {
        monthlyPayroll,
        monthlyTax,
        monthlyNet,
        yearlyBonus,
        yearlyNet,
      }
    },
  },

  mounted() {
    this.loadReportData()
  },

  methods: {
    async loadReportData() {
      this.loading = true
      try {
        this.employees = await fetchEmployees()
      } catch (err) {
        console.error('Failed to load report data', err)
      } finally {
        this.loading = false
      }
    },

    formatCurrency(value) {
      return new Intl.NumberFormat('en-LK', {
        style:           'currency',
        currency:        'LKR',
        maximumFractionDigits: 0,
      }).format(value ?? 0)
    },

    printReport() {
      window.print()
    },
  },
}
</script>

<style scoped>
.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.back-link {
  color: #6366f1;
  text-decoration: none;
  font-size: 0.9rem;
}

.back-link:hover {
  text-decoration: underline;
}

.page-header h1 {
  font-size: 1.8rem;
  font-weight: 700;
  color: #1e293b;
}

/* Stats Overview */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: #ffffff;
  border-radius: 10px;
  padding: 1.5rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  border-left: 4px solid #6366f1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stat-card:nth-child(2) {
  border-left-color: #ef4444;
}

.stat-card:nth-child(3) {
  border-left-color: #10b981;
}

.stat-card:nth-child(4) {
  border-left-color: #f59e0b;
}

.stat-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-value {
  font-size: 1.6rem;
  font-weight: 700;
  color: #1e293b;
}

.tax-color { color: #ef4444; }
.net-color { color: #10b981; }
.count-color { color: #f59e0b; }

/* Search Bar */
.search-bar {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.input {
  flex: 1;
  padding: 0.6rem 1rem;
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
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  background: #ffffff;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.table th,
.table td {
  padding: 0.85rem 1.25rem;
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

.font-weight-bold {
  font-weight: 700;
}

.text-right {
  text-align: right;
}

/* Badges */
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

/* Numeric Highlights */
.tax-text { color: #b91c1c; }
.net-text { color: #15803d; }
.bonus-text { color: #6366f1; }
.yearly-net-text { color: #0f766e; }

.totals-row {
  background: #f8fafc;
  border-top: 2px solid #e2e8f0;
}

.totals-row td {
  font-size: 0.95rem;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.55rem 1.1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  text-decoration: none;
  transition: opacity 0.15s;
}

.btn-primary   { background: #6366f1; color: #fff; }
.btn-secondary { background: #e2e8f0; color: #1e293b; }
.btn-primary:hover   { opacity: 0.88; }
.btn-secondary:hover { opacity: 0.80; }

.status-text {
  text-align: center;
  color: #64748b;
  padding: 3rem 0;
}

/* Print Styles */
@media print {
  body {
    background: white;
    color: black;
  }
  .no-print, .back-link, .btn-print, .search-bar {
    display: none !important;
  }
  .container {
    padding: 0;
    max-width: 100%;
  }
  .table-wrapper {
    box-shadow: none;
    border-radius: 0;
  }
  .table th {
    background: #f1f5f9 !important;
    color: black !important;
    border-bottom: 2px solid #cbd5e1;
  }
}
</style>
