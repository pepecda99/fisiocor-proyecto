<template>
    <div class="component-container">
        <div class="patient-sessions">
            <div class="patient-sessions-header">
                <h2 class="title">{{ $t('patient.title') }}</h2>
                <div class="buttons-block">
                    <div class="button-container">
                        <el-button circle color="#4F7942" size="default" @click="handleCreate">+</el-button>
                        <h3>{{ $t('patient.request_btn') }}</h3>
                    </div>
                    <div class="button-container">
                        <el-button circle color="#094293" size="default" @click="showHistory">
                            <i class="fa-solid fa-eye"></i>
                        </el-button>
                        <h3>{{ $t('patient.reports_btn') }}</h3>
                    </div>
                </div>
            </div>

            <div class="sessions" v-if="approvedSessions.length > 0">
                <div class="next-sesion">
                    <h3>{{ $t('patient.next_appointment') }}</h3>
                    <div class="sessions-container">
                        <SessionItemComponent :session="approvedSessions[0]" @cancel-session="cancelSession"/>
                    </div>
                </div>

                <div class="future-sessions" v-if="nextThreeSessions.length > 0">
                    <h3>{{ $t('patient.other_appointments') }}</h3>
                    <div class="sessions-container">
                        <SessionItemComponent v-for="sesion in nextThreeSessions" :key="sesion.id" :session="sesion" @cancel-session="cancelSession(sesion.id)"/>
                    </div>
                </div>
            </div>

            <div v-else>
                <el-empty :description="$t('patient.empty_state')" />
            </div>

            <div v-if="pendingSessions.length > 0" class="pending-sessions">
                <h3>{{ $t('patient.pending_requests') }}</h3>
                <SessionItemComponent v-for="sesion in pendingSessions" :key="sesion.id" :session="sesion" @cancel-session="cancelSession(sesion.id)"/>
            </div>
        </div>

        <AppointmentModal v-model:visible="showModal" :initialPatientId="userId" :is-admin="false" @saved="loadSessionsByUser(userId)"/>

        <HistoryModal v-model:visible="showHistoryModal" :patientName="patient_name" :patientId="patient_id"/>
    </div>
</template>
<style lang="css" scoped>
    .component-container{
        margin: 20px;
        border: solid 1px #eee;
        padding: 30px;
        border-radius: 10px;
    }
    .title{
        font-weight: 500;
    }
    .button-container {
        display: flex;
        flex-direction: row;
        gap:7px;
        align-items: center;
    }
    .patient-sessions-header{
        display: flex;
        justify-content: space-between;
    }
    .sessions div h3{
        font-weight: 400;
    }
    .sessionItem{
        background-color: #eee;
    }
    #no-sessions{
        font-style: italic;
        font-weight: 300;
        font-size: 1.2em;
        color: #c3c3c3
    }
    .buttons-block{
        display: flex;
        flex-direction: column;
        gap:15px;
    }
</style>
<script setup>
import { useAuthStore } from '@/store/auth';
import { onMounted, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';
import AppointmentModal from './AppointmentModal.vue';
import axios from 'axios';
import SessionItemComponent from './SessionItemComponent.vue';
import HistoryModal from './HistoryModal.vue';

const { t } = useI18n();
const auth = useAuthStore();
const userId = auth.user.id;
const sessionList = ref([]);
const approvedSessions = ref([]);
const nextThreeSessions = ref([]);
const pendingSessions = ref([]);
const showModal = ref(false);
const showHistoryModal = ref(false);
const patient_name = auth.user.first_name + ' ' + auth.user.last_name;
const patient_id = auth.user.id;

const loadSessionsByUser = async (id) => {
    try {
        const response = await axios.get(`https://fisiocor-proyecto.onrender.com/api/sessions/getByUser/${id}`);
        sessionList.value = response.data;
    } catch (error) {
        console.error("Error al cargar las sesiones: ", error);
    }
};

const filterByState = (sessionArray, state) => {
    return sessionArray.filter(session => session.state === state);
};

const cancelSession = async (id) => {
    try {
        await axios.put(`https://fisiocor-proyecto.onrender.com/api/sessions/cancel-session/${id}`);
        ElMessage.success(t('patient.messages.cancel_success'));
        loadSessionsByUser(userId);
    } catch (error) {
        ElMessage.error(t('patient.messages.cancel_error'));
        console.log(error.message)
    }
};

watch(sessionList, (newList) => {
    approvedSessions.value = filterByState(newList, "approved");
    pendingSessions.value = filterByState(newList, "pending");
    nextThreeSessions.value = approvedSessions.value.slice(1, 4);
}, { deep: true });

const handleCreate = () => {
    showModal.value = true;
};

const showHistory = () => {
    showHistoryModal.value = true;
}

onMounted(() => {
    loadSessionsByUser(userId);
});
</script>