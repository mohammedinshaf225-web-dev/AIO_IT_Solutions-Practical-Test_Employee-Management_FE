<template>
  <v-navigation-drawer permanent style="height: 100%">
    <v-toolbar color="primary" dark class="px-4">
      <v-icon icon="mdi-account-cog" class="mr-2"></v-icon>
      <v-toolbar-title class="font-weight-bold">EMS Admin</v-toolbar-title>
    </v-toolbar>
    <v-divider></v-divider>
    <v-list density="compact" nav class="mt-4">
      
      <!-- Add Employee -->
      <!--
      <v-list-item
        active-class="ative_color"
        prepend-icon="mdi-account-plus"
        title="Add Employee"
        value="AddEmployee"
        @click="$router.push('/employees/create')"
      ></v-list-item>
      -->
      <!-- Employees List -->
      <v-list-item
        active-class="ative_color"
        prepend-icon="mdi-account-group"
        title="Employees List"
        value="Employees"
        @click="$router.push('/employees')"
      >
      </v-list-item>
      
      <!-- Salary Report -->
      <v-list-item
        active-class="ative_color"
        prepend-icon="mdi-file-chart"
        title="Salary Report"
        value="Report"
        @click="$router.push('/employees/report')"
      >
      </v-list-item>
      
    </v-list>
  </v-navigation-drawer>
</template>
<script>
export default {
  data() {
    return {
      drawer: true,
    };
  },
};
</script>
