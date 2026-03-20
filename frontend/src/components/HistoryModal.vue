<template>
  <el-dialog 
    :model-value="visible" 
    @update:model-value="$emit('update:visible', $event)"
    :title="!searchPatient ? $t('history.title_patient', { name: patientName }) : $t('history.title_search')" 
    width="650px" 
    top="5vh" 
    destroy-on-close
  >
    <el-form-item v-if="searchPatient" :label="$t('history.patient_label')">
      <el-select v-model="selectedPatientId" filterable remote reserve-keyword :placeholder="$t('history.search_placeholder')" :remote-method="searchPatients" :loading="loadingPatients" style="width: 100%">
        <el-option v-for="patient in patients" :key="patient.id" :label="`${patient.first_name} ${patient.last_name}`" :value="patient.id" >
            <div class="option-content">
                <span class="option-name">{{ patient.first_name }} {{ patient.last_name }}</span>
                <span class="option-email">{{ patient.email }}</span>
            </div>
        </el-option>
      </el-select>
    </el-form-item>

    <div class="history-container">
      <el-empty v-if="reportList.length === 0" :description="$t('history.empty_state')" />

      <div v-for="report in reportList" :key="report.id" class="report-card-wrapper">
        <el-card shadow="hover" style="margin-bottom: 10px;">
          <div class="report-card-body" style="display: flex; justify-content: space-between; align-items: center;">
            <div class="report-info">
              <h3 class="report-item-title">{{ report.title }}</h3>
              <p class="report-item-date">{{ formatDate(report.creation_date) }}</p>
            </div>

            <div class="action-block">
                <el-tooltip placement="top" :content="$t('history.tooltips.download')" :show-after="300">
                    <el-button link @click="handleReportAction(report, 'download')">
                        <i class="fa-solid fa-download myIcon"></i>
                    </el-button>
                </el-tooltip>
                <el-tooltip placement="top" :content="$t('history.tooltips.view')" :show-after="300">
                    <el-button link @click="handleReportAction(report, 'view')">
                        <i class="fa-solid fa-eye myIcon"></i>
                    </el-button>
                </el-tooltip>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { watch, ref } from 'vue';
import axios from 'axios';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';

const props = defineProps({
    visible: Boolean,
    patientId: Number,
    patientName: String,
    searchPatient: Boolean
});
defineEmits(['update:visible']);

const { t, locale } = useI18n();
const reportList = ref([]);
const patients = ref([]);
const loadingPatients = ref(false);
const selectedPatientId = ref(null);

const getReportsByPatient = async (id = props.patientId) => {
    if (!id) return;
    try {
        const result = await axios.get(`https://fisiocor-proyecto.onrender.com/api/reports/${id}`);
        reportList.value = result.data;
    } catch (error) {
        console.error(error.message);
    }
};

watch(selectedPatientId, (newId) => {
    if (newId) getReportsByPatient(newId);
});

const formatDate = (date) => {
    return new Date(date).toLocaleDateString(locale.value === 'es' ? 'es-ES' : 'en-US', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
};

const searchPatients = async (texto) => {
    if (texto.length >= 2) {
        loadingPatients.value = true;
        try {
            const response = await axios.get(`https://fisiocor-proyecto.onrender.com/api/users/search`, { params: { texto } });
            patients.value = response.data;
        } catch (error) {
            console.error("Error buscando pacientes:", error);
        } finally {
            loadingPatients.value = false;
        }
    } else {
        patients.value = [];
    }
};

const handleReportAction = async (report, type) => {
    try {
        const response = await axios.get(`https://fisiocor-proyecto.onrender.com/api/reports/download/${report.id}`, {
            responseType: 'blob'
        });

        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);

        if (type === 'view') {
            window.open(url, '_blank');
        } else {
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${report.title}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        }
        setTimeout(() => window.URL.revokeObjectURL(url), 100);
    } catch (error) {
        ElMessage.error(t('history.error_download'));
        console.log(error.message)
    }
};

watch(() => props.visible, (isOpen) => {
    if (isOpen) {
        if (props.patientId && !props.searchPatient) {
            getReportsByPatient(props.patientId);
        } else {
            reportList.value = [];
            selectedPatientId.value = null;
            patients.value = [];
        }
    }
});
</script>
<style lang="scss" scoped>
    .history-container{
        max-height: 386px;
        overflow-y: auto;
        margin: 20px;
        border: solid 1px #eee;
        padding: 20px;
        border-radius: 5px;
    }
    .report-item-title{
        font-weight: 600;
    }
    .report-item-date{
        font-style: italic;
    }
    .option-content {
    display: flex;
    flex-direction: column;
    justify-content: center;
    line-height: 1;
    padding: 5px 0;
    }

    .option-name {
    font-weight: 500;
    font-size: 14px;
    display: block;
    }

    .option-email {
    font-size: 12px;
    color: #909399;
    display: block;
    }

    :deep(.el-select-dropdown__item) {
    height: auto !important;
    min-height: 60px;
    display: flex;
    align-items: center;
    padding-top: 12px;
    padding-bottom: 10px;
    }
</style>