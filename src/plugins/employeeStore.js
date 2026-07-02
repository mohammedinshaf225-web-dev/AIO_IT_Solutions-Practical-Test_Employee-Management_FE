import {
  fetchEmployees as apiFetchEmployees,
  fetchEmployee as apiFetchEmployee,
  createEmployee as apiCreateEmployee,
  updateEmployee as apiUpdateEmployee,
  deleteEmployee as apiDeleteEmployee,
  searchByPhone as apiSearchByPhone
} from '@/Api/Modules/EmployeeManagement';

export function fetchEmployees() {
  return apiFetchEmployees();
}

export function fetchEmployee(id) {
  return apiFetchEmployee(id);
}

export function createEmployee(data) {
  return apiCreateEmployee(data);
}

export function updateEmployee(id, data) {
  return apiUpdateEmployee(id, data);
}

export function deleteEmployee(id) {
  return apiDeleteEmployee(id);
}

export function searchByPhone(phone) {
  return apiSearchByPhone(phone);
}

