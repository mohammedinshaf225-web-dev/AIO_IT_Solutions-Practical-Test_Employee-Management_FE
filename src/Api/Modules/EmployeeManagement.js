import { api } from "../index";

export const fetchEmployees = async () => {
    try {
        const response = await api.get("/employees");
        return response.data;
    } catch (error) {
        console.error("Error fetching employees:", error);
        throw error;
    }
};

export const fetchEmployee = async (id) => {
    try {
        const response = await api.get(`/employees/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching employee with ID ${id}:`, error);
        throw error;
    }
};

export const createEmployee = async (data) => {
    try {
        const response = await api.post("/employees", data);
        return response.data;
    } catch (error) {
        console.error("Error creating employee:", error);
        throw error;
    }
};

export const updateEmployee = async (id, data) => {
    try {
        const response = await api.put(`/employees/${id}`, data);
        return response.data;
    } catch (error) {
        console.error(`Error updating employee with ID ${id}:`, error);
        throw error;
    }
};

export const deleteEmployee = async (id) => {
    try {
        const response = await api.delete(`/employees/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error deleting employee with ID ${id}:`, error);
        throw error;
    }
};

export const searchByPhone = async (phone) => {
    try {
        const response = await api.get("/employees/search", {
            params: { phone }
        });
        return response.data;
    } catch (error) {
        console.error(`Error searching employee by phone ${phone}:`, error);
        throw error;
    }
};
