<template>
    <el-dialog :model-value="visible" @update:model-value="$emit('update:visible', $event)" :title="`Informe de fisioterapia`" width="650px" top="5vh" destroy-on-close >
        <el-form>
            <el-form-item label="Nombre del paciente">
                <el-input v-model="patient_name" disabled></el-input>
            </el-form-item>
            <el-form-item label="Motivo de consulta">
                <el-input type="textarea"  placeholder="Cualquier observación, peticion, etc."/>
            </el-form-item>
            <el-form-item label="Antecedentes personales:">
                <el-input type="textarea"  placeholder="Cualquier observación, peticion, etc."/>
            </el-form-item>
            <el-form-item label="Firmado por:">
                <el-input v-model="physio_name" disabled></el-input>
            </el-form-item>
        </el-form>
    </el-dialog>
</template>
<script setup>
import {ref, watch} from 'vue';
import { useAuthStore } from '@/store/auth';
const auth = useAuthStore();
const patient_name= ref('');
const physio_name = ref('')
const props = defineProps({
    visible: Boolean,
    patientId: Number,
    patientName: String
});
watch(() => props.visible, (isOpen) => {
    if (isOpen) {
        patient_name.value = props.patientName
        physio_name.value = auth.user.first_name + ' ' + auth.user.last_name
    }
});
defineEmits(['update:visible']);
</script>