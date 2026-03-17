<template>
    <div class="container">
        <PatientComponent v-if="auth.userRole === 'patient'"></PatientComponent>
        <AdminComponent v-if="auth.userRole === 'admin'"></AdminComponent>
        <PhysioComponent v-if="auth.userRole === 'physio'"></PhysioComponent>
        <SuperAdminComponent v-if="auth.userRole === 'superAdmin'"></SuperAdminComponent>
    </div>
</template>
<script setup>
import { useAuthStore } from '@/store/auth';
import PatientComponent from './PatientComponent.vue';
import SuperAdminComponent from './SuperAdminComponent.vue';
import AdminComponent from './AdminComponent.vue';
import PhysioComponent from './PhysioComponent.vue';
const auth = useAuthStore();
console.log(auth.userRole);



</script>
<style lang="scss" scoped>

</style>