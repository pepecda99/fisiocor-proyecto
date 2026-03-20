<template>
    <div class="content">
        <div class="header-content">
            <h2 class="title">{{ $t('physio.title') }}</h2>
            <div class="button-container">
                <el-button circle color="#094293" size="default" @click="searchPatientMethod">
                    <i class="fa-solid fa-magnifying-glass"></i>
                </el-button>
                <h3>{{ $t('physio.search_patient') }}</h3>
            </div>
        </div>

        <div class="agenda-container">
            <div class="calendar-nav">
                <el-button @click="adjustDate(-1)" circle size="small">
                    <i class="fa-solid fa-chevron-left"></i>
                </el-button>
                <span class="date-label">{{ formattedDate }}</span>
                <el-button @click="adjustDate(1)" circle size="small">
                    <i class="fa-solid fa-chevron-right"></i>
                </el-button>
            </div>

            <div :class="sessionList.length !== 0 ? 'contentAgenda' : ''" class="agenda">
                <el-empty v-if="sessionList.length === 0" :description="$t('physio.agenda_empty')" />

                <el-card v-for="session in sessionList" :key="session.id" :class="isEconomy(session) ? 'item-economica': 'item-completa'" shadow="hover" class="session">
                    <div class="card-content">
                        <el-tooltip :content="$t('physio.tooltips.view_history')" placement="top" :show-after="300">
                            <div class="info-block">
                                <div class="info-row info-row-title">
                                    <i :class="isEconomy(session) ? 'fa-solid fa-bolt': 'fa-solid fa-star'"></i>
                                    <span class="session-type">{{ durationLabel(session.start_date, session.end_date) }}</span>
                                </div>
                                <div class="info-row">
                                    <i class="fa-solid fa-clock"></i>
                                    <span>{{ formatTime(session.start_date) }}</span>
                                </div>
                                <div class="info-row">
                                    <i class="fa-solid fa-user"></i>
                                    <span>{{ session.patient_name }}</span>
                                </div>
                            </div>
                        </el-tooltip>

                        <div class="action-block">
                            <el-tooltip placement="top" :content="isFutureDate ? $t('physio.tooltips.future_session') : $t('physio.tooltips.write_report')" :show-after="300">
                                <span style="margin-right: 10px;"> <el-button :disabled="isFutureDate" link class="action-button" @click="openReport(session)">
                                        <i class="fa-solid fa-pen-to-square myIcon"></i>
                                    </el-button>
                                </span>
                            </el-tooltip>

                            <el-tooltip placement="top" :content="$t('physio.tooltips.view_history')" :show-after="300">
                                <el-button link class="action-button" @click="showHistory(session)">
                                    <i class="fa-solid fa-eye myIcon"></i>
                                </el-button>
                            </el-tooltip>
                        </div>
                    </div>
                </el-card>
            </div>
        </div>

        <HistoryModal :visible="showModal" @update:visible="handleCloseHistory" :patientName="selectedPatient" :patientId="patientId" :searchPatient="searchPatient"/>

        <ReportModal v-if="showReportModal" v-model:visible="showReportModal" @update:visible="handleCloseReport" :session-id="sessionId" :patientName="selectedPatient" :patientId="patientId"/>
    </div>
</template>

<script setup>
import { useAuthStore } from '@/store/auth';
import { computed, ref, watch, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import HistoryModal from './HistoryModal.vue';
import ReportModal from './ReportModal.vue';

const { t, locale } = useI18n();
const auth = useAuthStore();
const physioId = auth.user.id;

const sessionDate = ref(new Date());
const sessionList = ref([]);
const showModal = ref(false);
const showReportModal = ref(false);
const selectedPatient = ref('');
const patientId = ref(null);
const sessionId = ref(null);
const searchPatient = ref(false);


const formattedDate = computed(() => {
    return sessionDate.value.toLocaleDateString(locale.value === 'es' ? 'es-ES' : 'en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
});

const formatTime = (date) => {
    return new Date(date).toLocaleTimeString(locale.value === 'es' ? 'es-ES' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
};

const adjustDate = (days) => {
    const d = new Date(sessionDate.value);
    d.setDate(d.getDate() + days);
    sessionDate.value = d;
};

const getAgenda = async () => {
    try {

        const dateStr = sessionDate.value.toLocaleDateString('en-CA');
        const response = await axios.get(`https://fisiocor-proyecto.onrender.com/api/sessions/getAgenda/${physioId}`, { params: { date: dateStr } });
        sessionList.value = response.data;
    } catch (error) {
        console.error("Error agenda:", error);
    }
};

const isEconomy = (session) => {
    const diff = Math.round((new Date(session.end_date) - new Date(session.start_date)) / 60000);
    return diff <= 30;
};

const durationLabel = (start, end) => {
    const diff = Math.round((new Date(end) - new Date(start)) / 60000);
    return diff <= 30 ? t('appointments.types.eco') : t('appointments.types.full');
};

const isFutureDate = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(sessionDate.value);
    selected.setHours(0, 0, 0, 0);
    return selected > today;
});


const showHistory = (session) => {
    selectedPatient.value = session.patient_name;
    patientId.value = session.patient_id;
    searchPatient.value = false;
    showModal.value = true;
};

const openReport = (session) => {
    selectedPatient.value = session.patient_name;
    patientId.value = session.patient_id;
    sessionId.value = session.session_id || session.id;
    showReportModal.value = true;
};

const searchPatientMethod = () => {
    searchPatient.value = true;
    showModal.value = true;
};

const handleCloseHistory = (val) => {
    showModal.value = val;
    if (!val) searchPatient.value = false;
};

const handleCloseReport = (val) => {
    showReportModal.value = val;
};

onMounted(getAgenda);
watch(sessionDate, getAgenda);
</script>
<style lang="scss" scoped>
    .content{
        margin: 20px;
        border: solid 1px #eee;
        padding: 30px;
        border-radius: 10px;
    }
    .title{
        font-weight: 500;
    }
    .calendar-nav{
        display: flex;
        flex-direction: row;
        align-items: center;
        gap:20px;
        padding: 20px 10px;
    }
    .date-label{
        width:300px;
        font-weight: 500;
        font-size: 17px;
        text-align: center;
    }
    .session{
        margin-top: 10px;
        margin-bottom: 10px;
    }
    .item-economica{

        border: 3px solid #ff4040;
        border-radius: 10px;
    }
    .item-completa{
        border: 3px solid #409eff;
        border-radius: 10px;
    }
    .info-block{
        display:flex;
        flex-direction: column;
        gap: 10px;
    }
    .info-row{
        font-size: 17px;
    }
    .info-row-title span{
        font-weight: 700;
    }
    .item-completa .info-row-title span{
        color:#409eff
    }

    .item-economica .info-row span{
        color:#ff4040
    }
    .contentAgenda{
        margin: 10px;
        border: solid 1px #eee;
        padding: 15px;
        border-radius: 10px;
    }
    .card-content{
        display: flex;
        justify-content: space-between;
    }
        .myIcon{
            font-size: 1.2em !important;
        }
    .header-content{
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
    }
    .button-container{
        display: flex;
        flex-direction: row;
        gap: 7px;
        h3 {
            font-weight: 600;
        }
    }
</style>