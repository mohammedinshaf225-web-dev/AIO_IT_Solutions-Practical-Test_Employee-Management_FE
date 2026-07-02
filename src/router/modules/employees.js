import EmployeeList from "@/views/employeemanagement system/Component/EmployeeList.vue";
import EmployeeCreate from "@/views/employeemanagement system/Component/EmployeeCreate.vue";
import EmployeeEdit from "@/views/employeemanagement system/Component/EmployeeEdit.vue";

export default [
  {
    path: "/",
    component: () => import("@/layouts/default.vue"),
    redirect: "/employees",
    children: [
      {
        path: "employees",
        name: "employees",
        component: EmployeeList,
        meta: {
          pageTitle: "Employee List"
        }
      },
      {
        path: "employees/report",
        name: "employee-report",
        component: () => import("@/views/employeemanagement system/Component/EmployeeReport.vue"),
        meta: {
          pageTitle: "Salary Report"
        }
      },
      {
        path: "employees/create",
        name: "employee-create",
        component: EmployeeCreate,
        meta: {
          pageTitle: "Add Employee"
        }
      },
      {
        path: "employees/:id/edit",
        name: "employee-edit",
        component: EmployeeEdit,
        props: true,
        meta: {
          pageTitle: "Edit Employee"
        }
      }
    ]
  }
];
