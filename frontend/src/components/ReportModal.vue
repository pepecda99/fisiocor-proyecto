<template>
    <el-dialog :model-value="visible" @update:model-value="$emit('update:visible', $event)" :title="$t('report.title')" width="650px" top="5vh" destroy-on-close >
        <el-form class="report-form-content" :model="reportForm" ref="reportFormRef" :rules="reportRules" label-position="top">
            <el-form-item :label="$t('report.patient_data')">
                <el-input :model-value="props.patientName" type="text" readonly />
            </el-form-item>

            <el-divider/>

            <el-form-item :label="$t('report.reason')" prop="motivo">
                <el-input v-model="reportForm.motivo" type="textarea" :placeholder="$t('report.reason_placeholder')"/>
            </el-form-item>

            <el-form-item :label="$t('report.background')">
                <el-input v-model="reportForm.antecedentes" type="textarea" :placeholder="$t('report.background_placeholder')"/>
            </el-form-item>

            <el-form-item :label="$t('report.other_info')">
                <el-input v-model="reportForm.otros" type="textarea" :placeholder="$t('report.other_info_placeholder')"/>
            </el-form-item>

            <el-divider/>

            <el-form-item :label="$t('report.assessment')">
                <el-input v-model="reportForm.valoracion" type="textarea" :placeholder="$t('report.assessment_placeholder')"/>
            </el-form-item>

            <el-form-item :label="$t('report.diagnosis')" prop="diagnostico">
                <el-input v-model="reportForm.diagnostico" type="text" :placeholder="$t('report.diagnosis_placeholder')"/>
            </el-form-item>

            <el-form-item :label="$t('report.treatment')" prop="tratamiento">
                <el-input v-model="reportForm.tratamiento" type="text" :placeholder="$t('report.treatment_placeholder')"/>
            </el-form-item>

            <el-form-item :label="$t('report.evolution')">
                <el-input v-model="reportForm.evolucion" type="textarea" :placeholder="$t('report.evolution_placeholder')"/>
            </el-form-item>

            <el-divider/>

            <el-form-item :label="$t('report.written_by')">
                <el-input :model-value="physioName + ' - ' + physioCode" type="text" readonly />
            </el-form-item>
        </el-form>

        <template #footer>
            <el-button @click="$emit('update:visible', false)">{{ $t('report.cancel_btn') }}</el-button>
            <el-button type="primary" @click="submitForm(reportFormRef)" :loading="exporting">
                <i class="fa-solid fa-file-pdf" style="margin-right: 5px;"></i> {{ $t('report.generate_btn') }}
            </el-button>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue';
import { useAuthStore } from '@/store/auth';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';
import axios from 'axios';

const props = defineProps({
    visible: Boolean,
    patientId: Number,
    sessionId: Number,
    patientName: String
});
const emit = defineEmits(['update:visible']);

const { t } = useI18n();
const auth = useAuthStore();
const exporting = ref(false);
const reportFormRef = ref();
const physioCode = ref('');

const physioName = computed(() => {
    return auth.user ? `${auth.user.first_name} ${auth.user.last_name}` : t('report.loading');
});

const reportForm = ref({
    motivo: '',
    antecedentes: '',
    otros: '',
    valoracion: '',
    diagnostico: '',
    treatment: '',
    evolucion: ''
});


const reportRules = computed(() => ({
    motivo: [
        { required: true, message: t('report.rules.reason_req'), trigger: 'blur' },
        { min: 5, message: t('report.rules.reason_min'), trigger: 'blur' }
    ],
    diagnostico: [
        { required: true, message: t('report.rules.diagnosis_req'), trigger: 'blur' }
    ],
    tratamiento: [
        { required: true, message: t('report.rules.treatment_req'), trigger: 'blur' }
    ]
}));

const limpiarForm = () => {
    reportForm.value = {
        motivo: '',
        antecedentes: '',
        otros: '',
        valoracion: '',
        diagnostico: '',
        tratamiento: '',
        evolucion: ''
    };
    if (reportFormRef.value) {
        reportFormRef.value.resetFields();
    }
};

const submitForm = async (formEl) => {
    if (!formEl) return;
    await formEl.validate((valid) => {
        if (valid) {
            downloadPdf();
        } else {
            ElMessage.error(t('report.rules.valid_error'));
        }
    });
};

const downloadPdf = async () => {
    exporting.value = true;
    try {
        await axios.post('https://fisiocor-proyecto.onrender.com/api/reports/generate-pdf', {
            patientName: props.patientName,
            patient_id: props.patientId,
            session_id: props.sessionId,
            physio_id: auth.user.id,
            physioName: physioName.value,
            physioCode: physioCode.value,
            ...reportForm.value
        });

        ElMessage.success(t('report.messages.success'));
        limpiarForm();
        emit('update:visible', false);
    } catch (error) {
        ElMessage.error(t('report.messages.error'));
        console.log(error.message)
    } finally {
        exporting.value = false;
    }
};

onMounted(async () => {
    try {
        const responsePhysio = await axios.get(`https://fisiocor-proyecto.onrender.com/api/users/physios/${auth.user.id}`);
        physioCode.value = responsePhysio.data.code || '';
        if (props.patientId) {
            const response = await axios.get(`https://fisiocor-proyecto.onrender.com/api/reports/antecedentes/${props.patientId}`);
            reportForm.value.antecedentes = response.data.antecedentes || '';
        }
    } catch (e) {
        console.error("Error inicializando reporte:", e);
    }
});

watch(() => props.visible, (isOpen) => {
    if (isOpen) limpiarForm();
});
</script>

<style lang="scss" scoped>
.report-form-content {
    max-height: 60vh;
    overflow-y: auto;
    padding-right: 15px;
    overflow-x: hidden;
}
</style>