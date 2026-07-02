<template>
  <div class="container">

    <h1 class="page-title">Add Employee</h1>

    <!-- Success message -->
    <p v-if="success" class="alert alert-success">
      Employee added successfully! Redirecting…
    </p>

    <!-- Error message -->
    <p v-if="error" class="alert alert-error">{{ error }}</p>

    <!-- Form -->
    <div class="card">
      <div class="form-grid">

        <!-- Name -->
        <div class="field">
          <label class="label" for="name">Full Name</label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            class="input"
            :class="{ 'input-error': fieldErrors.name }"
            placeholder="Kasun Perera"
          />
          <span v-if="fieldErrors.name" class="field-error">
            {{ fieldErrors.name[0] }}
          </span>
        </div>

        <!-- Email -->
        <div class="field">
          <label class="label" for="email">Email Address</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            class="input"
            :class="{ 'input-error': fieldErrors.email }"
            placeholder="kasun@example.com"
          />
          <span v-if="fieldErrors.email" class="field-error">
            {{ fieldErrors.email[0] }}
          </span>
        </div>

        <!-- Phone -->
        <div class="field">
          <label class="label" for="phone">Phone Number</label>
          <input
            id="phone"
            v-model="form.phone"
            type="text"
            class="input"
            :class="{ 'input-error': fieldErrors.phone }"
            placeholder="0712345678"
          />
          <span v-if="fieldErrors.phone" class="field-error">
            {{ fieldErrors.phone[0] }}
          </span>
        </div>

        <!-- Designation -->
        <div class="field">
          <label class="label" for="designation">Designation</label>
          <select
            id="designation"
            v-model="form.designation"
            class="input"
            :class="{ 'input-error': fieldErrors.designation }"
          >
            <option value="" disabled>Select designation</option>
            <option v-for="d in designations" :key="d" :value="d">{{ d }}</option>
          </select>
          <span v-if="fieldErrors.designation" class="field-error">
            {{ fieldErrors.designation[0] }}
          </span>
        </div>

        <!-- Monthly Salary -->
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
            placeholder="120000"
          />
          <span v-if="fieldErrors.monthly_salary_package" class="field-error">
            {{ fieldErrors.monthly_salary_package[0] }}
          </span>
        </div>

      </div>

      <!-- Salary preview -->
      <div v-if="form.monthly_salary_package > 0" class="preview-panel">
        <h3>Computed Values (Preview)</h3>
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
          {{ submitting ? 'Saving…' : 'Add Employee' }}
        </button>
      </div>
    </div>
    <br>
    <div class="form-actions">
    <!-- Back navigation -->
    <router-link to="/employees" class="back-link" >← Back to Employees</router-link>
    </div>

  </div>
</template>

<script>
/**
 * EmployeeCreate.vue
 *
 * Form for creating a new employee.
 * Shows a live preview of computed tax / net salary / bonus
 * so the user can verify values before submitting.
 */

import { createEmployee } from '@/plugins/employeeStore'

export default {
  data() {
    return {
      // Available designations
      designations: ['Intern', 'Associate', 'Senior', 'Manager'],

      // Form state
      form: {
        name:                   '',
        email:                  '',
        phone:                  '',
        designation:            '',
        monthly_salary_package: null,
      },

      submitting:  false,
      success:     false,
      error:       null,
      fieldErrors: {},
    }
  },

  computed: {
    // Live preview of computed salary values
    preview() {
      const salary = this.form.monthly_salary_package || 0

      // Tax (mirrors backend logic)
      let tax = 0

      if (salary >= 150000) {
        tax = 150000 * 0.05
      } else if (salary >= 100000) {
        tax = 150000 * 0.03
      }

      // Bonus (mirrors backend logic)
      const bonusRates = { Manager: 0.05, Senior: 0.03, Associate: 0.01, Intern: 0 }
      const rate  = bonusRates[this.form.designation] ?? 0
      const bonus = salary * rate

      return {
        tax,
        netMonthly: salary - tax,
        bonus,
      }
    },
  },

  methods: {
    // Submit
    async submitForm() {
      this.submitting  = true
      this.error       = null
      this.fieldErrors = {}

      try {
        await createEmployee(this.form)

        this.success = true

        // Redirect to list after a brief pause so the user sees the success message
        setTimeout(() => this.$router.push('/employees'), 1200)
      } catch (err) {
        if (err.response?.status === 422) {
          // Laravel validation errors
          this.fieldErrors = err.response.data.errors || {}
        } else {
          this.error = err.response?.data?.message || 'Failed to create employee.'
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
}

/* Form grid – 2 cols on wider screens, 1 col on mobile */
.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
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

.input:focus {
  border-color: #6366f1;
}

.input-error {
  border-color: #ef4444;
}

.field-error {
  font-size: 0.8rem;
  color: #ef4444;
}

/* Preview panel */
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

.preview-item {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.preview-label {
  font-size: 0.78rem;
  color: #94a3b8;
  font-weight: 500;
}

.preview-value {
  font-size: 1.05rem;
  font-weight: 700;
  color: #1e293b;
}

/* Form actions */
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
