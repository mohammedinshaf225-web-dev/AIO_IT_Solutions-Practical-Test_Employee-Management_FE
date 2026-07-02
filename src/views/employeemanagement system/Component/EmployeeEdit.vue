<template>
  <div class="container">
    <!-- Back navigation -->
    <router-link to="/employees" class="back-link">← Back to Employees</router-link>

    <h1 class="page-title">Edit Employee</h1>

    <!-- Loading state -->
    <p v-if="loading" class="status-text">Loading employee…</p>

    <template v-else>
      <!-- Success message -->
      <p v-if="success" class="alert alert-success">
        Employee updated successfully! Redirecting…
      </p>

      <!-- Error message -->
      <p v-if="error" class="alert alert-error">{{ error }}</p>

      <!-- Read-only info card -->
      <div class="card readonly-card">
        <h2>Employee Details</h2>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Name</span>
            <span class="detail-value">{{ employee.name }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Email</span>
            <span class="detail-value">{{ employee.email }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Designation</span>
            <span class="detail-value">{{ employee.designation }}</span>
          </div>
        </div>
      </div>

      <!-- Edit form (phone + salary only) -->
      <div class="card">
        <h2>Editable Fields</h2>
        <p class="hint">Only phone and monthly salary can be changed.</p>

        <div class="form-grid">
          <!-- Phone -->
          <div class="field">
            <label class="label" for="phone">Phone Number</label>
            <input
              id="phone"
              v-model="form.phone"
              type="text"
              class="input"
              :class="{ 'input-error': fieldErrors.phone }"
            />
            <span v-if="fieldErrors.phone" class="field-error">
              {{ fieldErrors.phone[0] }}
            </span>
          </div>

          <!-- Monthly salary -->
          <div class="field">
            <label class="label" for="salary">Monthly Salary Package (LKR)</label>
            <input
              id="salary"
              v-model.number="form.monthly_salary_package"
              type="number"
              min="0"
              step="500"
              class="input"
              :class="{ 'input-error': fieldErrors.monthly_salary_package }"
            />
            <span v-if="fieldErrors.monthly_salary_package" class="field-error">
              {{ fieldErrors.monthly_salary_package[0] }}
            </span>
          </div>
        </div>

        <!-- Salary preview -->
        <div v-if="form.monthly_salary_package > 0" class="preview-panel">
          <h3>Updated Computed Values (Preview)</h3>
          <div class="preview-grid">
            <div class="preview-item">
              <span class="preview-label">Monthly Tax</span>
              <span class="preview-value">{{ formatCurrency(preview.tax) }}</span>
            </div>
            <div class="preview-item">
              <span class="preview-label">Monthly Net Salary</span>
              <span class="preview-value">{{ formatCurrency(preview.netMonthly) }}</span>
            </div>
            <div class="preview-item">
              <span class="preview-label">Yearly Bonus</span>
              <span class="preview-value">{{ formatCurrency(preview.bonus) }}</span>
            </div>
          </div>
        </div>

        <!-- Submit -->
        <div class="form-actions">
          <router-link to="/employees" class="btn btn-secondary">Cancel</router-link>
          <button class="btn btn-primary" :disabled="submitting" @click="submitForm">
            {{ submitting ? 'Saving…' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
/**
 * EmployeeEdit.vue
 *
 * Allows editing phone number and monthly salary package.
 * Name, email, and designation are shown read-only.
 * Live salary preview re-computes whenever salary changes.
 */

import { fetchEmployee, updateEmployee } from '@/plugins/employeeStore'

export default {
  props: {
    id: { type: [String, Number], required: true },
  },

  data() {
    return {
      employee:    {},
      loading:     false,
      submitting:  false,
      success:     false,
      error:       null,
      fieldErrors: {},
      form: {
        phone:                  '',
        monthly_salary_package: 0,
      },
    }
  },

  computed: {
    // Live preview
    preview() {
      const salary = this.form.monthly_salary_package || 0

      // Tax (mirrors backend logic)
      let tax = 0

      if (salary >= 150000) {
        tax = 150000 * 0.05
      } else if (salary >= 100000) {
        tax = 150000 * 0.03
      }

      // Bonus uses the employee's existing designation (not editable)
      const bonusRates = { Manager: 0.05, Senior: 0.03, Associate: 0.01, Intern: 0 }
      const rate  = bonusRates[this.employee.designation] ?? 0
      const bonus = salary * rate

      return {
        tax,
        netMonthly: salary - tax,
        bonus,
      }
    },
  },

  async mounted() {
    // Lifecycle
    this.loading = true

    try {
      this.employee = await fetchEmployee(Number(this.id))

      // Pre-fill editable fields with current values
      this.form.phone                  = this.employee.phone
      this.form.monthly_salary_package = this.employee.monthly_salary_package
    } catch {
      this.error = 'Could not load employee. They may have been deleted.'
    } finally {
      this.loading = false
    }
  },

  methods: {
    // Submit
    async submitForm() {
      this.submitting  = true
      this.error       = null
      this.fieldErrors = {}

      try {
        await updateEmployee(Number(this.id), this.form)

        this.success = true
        setTimeout(() => this.$router.push('/employees'), 1200)
      } catch (err) {
        if (err.response?.status === 422) {
          this.fieldErrors = err.response.data.errors || {}
        } else {
          this.error = err.response?.data?.message || 'Update failed. Please try again.'
        }
      } finally {
        this.submitting = false
      }
    },

    // Formatting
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
.container {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.back-link {
  display: inline-block;
  margin-bottom: 1.25rem;
  color: #6366f1;
  text-decoration: none;
  font-size: 0.9rem;
}

.back-link:hover {
  text-decoration: underline;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1.5rem;
}

.card {
  background: #fff;
  border-radius: 10px;
  padding: 2rem;
  box-shadow: 0 1px 8px rgb(0 0 0 / 0.08);
  margin-bottom: 1.25rem;
}

.card h2 {
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1rem;
}

/* Read-only details */
.readonly-card {
  background: #f8fafc;
}

.detail-grid {
  display: flex;
  gap: 2.5rem;
  flex-wrap: wrap;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.detail-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.detail-value {
  font-size: 0.95rem;
  color: #1e293b;
  font-weight: 500;
}

/* Form */
.hint {
  font-size: 0.85rem;
  color: #94a3b8;
  margin-bottom: 1.25rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
}

.input {
  padding: 0.55rem 0.9rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.15s;
}

.input:focus { border-color: #6366f1; }
.input-error { border-color: #ef4444; }

.field-error {
  font-size: 0.8rem;
  color: #ef4444;
}

/* Preview */
.preview-panel {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.25rem;
  margin-bottom: 1.5rem;
}

.preview-panel h3 {
  font-size: 0.85rem;
  font-weight: 700;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 1rem;
}

.preview-grid {
  display: flex;
  gap: 2rem;
  flex-wrap: wrap;
}

.preview-item { display: flex; flex-direction: column; gap: 0.2rem; }
.preview-label { font-size: 0.78rem; color: #94a3b8; font-weight: 500; }
.preview-value { font-size: 1.05rem; font-weight: 700; color: #1e293b; }

/* Actions */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

/* Alerts */
.alert {
  padding: 0.75rem 1rem;
  border-radius: 6px;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.alert-success { background: #dcfce7; color: #166534; }
.alert-error   { background: #fee2e2; color: #991b1b; }

.status-text {
  text-align: center;
  color: #64748b;
  padding: 2rem 0;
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

.btn:disabled    { opacity: 0.6; cursor: not-allowed; }
.btn-primary     { background: #6366f1; color: #fff; }
.btn-secondary   { background: #e2e8f0; color: #1e293b; }
.btn-primary:hover   { opacity: 0.88; }
.btn-secondary:hover { opacity: 0.80; }
</style>
