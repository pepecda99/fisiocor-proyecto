<template>
    <div class="content">
        <div class="table-container">
            <div class="table-header">
                <h2 class="title">{{ $t('admin.appointments_title') }}</h2>
                <div class="add-container">
                    <el-button circle color="#4F7942" size="default" @click="handleCreate">+</el-button>
                    <h3>{{ $t('admin.create_appointment') }}</h3>
                </div>
            </div>
            <div class="toolbar">
                <h4>{{ $t('admin.filter.title') }}</h4>
                <div class="filter-container">
                    <el-switch v-model="showOnlyPending" :active-text="$t('admin.filter.pending')" :inactive-text="$t('admin.filter.all')" @change="currentPage = 1"
                    />
                </div>
            </div>

            <div class="table-body">
                <el-table class="miTabla" :data="paginatedData" stripe>
                    <el-table-column prop="id" :label="$t('admin.table.id')" width="80" header-align="center" align="center"/>
                    <el-table-column prop="patient_name" :label="$t('admin.table.patient')" header-align="center" align="center"/>
                    <el-table-column prop="physio_name" :label="$t('admin.table.physio')" header-align="center" align="center"/>
                    <el-table-column prop="admin_name" :label="$t('admin.table.staff')" header-align="center" align="center"/>

                    <el-table-column prop="state" :label="$t('admin.table.state')" header-align="center" align="center" >
                        <template #default="scope">
                            <el-tag :type="obtenerEstado(scope.row.state)" effect="dark">
                                {{ formatearPorEstado(scope.row.state) }}
                            </el-tag>
                        </template>
                    </el-table-column>

                    <el-table-column :label="$t('admin.table.operations')" header-align="center" align="center">
                        <template #default="scope">
                            <div class="botones-operaciones">
                                <el-tooltip :content="$t('admin.tooltips.view')" placement="top" :show-after="300">
                                    <el-button class="btn-operacion" size="small" type="warning" @click="handleSessionProfile(scope.row)">
                                        <i class="fa-solid fa-user"></i>
                                    </el-button>
                                </el-tooltip>
                                <el-tooltip :content="$t('admin.tooltips.delete')" placement="top" :show-after="300">
                                    <el-button class="btn-operacion" size="small" type="danger" @click="handleDelete(scope.row.id)">
                                        <i class="fa-solid fa-trash"></i>
                                    </el-button>
                                </el-tooltip>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="pagination-container">
                <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize" :page-sizes="[5, 10, 20, 50]" layout="total, sizes, prev, pager, next" :total="filteredSessions.length" @size-change="currentPage = 1"
                />
            </div>
        </div>
        <AppointmentModal v-model:visible="showModal" :is-admin="true" @saved="getAllSessions" />
        <ShowSessionProfile v-model="isProfileOpen" :session="sessionUser" @closed="sessionUser = null" @updated="getAllSessions"/>
    </div>
</template>

<script setup>
import axios from 'axios';
import { ref, onMounted, computed } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';
import AppointmentModal from './AppointmentModal.vue';
import ShowSessionProfile from './ShowSessionProfile.vue';

const { t } = useI18n();
const sessionList = ref([]);
const showModal = ref(false);
const showOnlyPending = ref(false);
const isProfileOpen = ref(false);
const sessionUser = ref({});
const currentPage = ref(1);
const pageSize = ref(10);

const getAllSessions = async () => {
    try {
        const response = await axios.get('https://fisiocor-proyecto.onrender.com/api/sessions/');
        sessionList.value = response.data;
    } catch (error) {
        console.error("Error al obtener las sesiones", error.message);
    }
}

const obtenerEstado = (estado) => {
    const tipos = { approved: 'success', pending: 'warning', rejected: 'danger' };
    return tipos[estado] || 'info';
};

const filteredSessions = computed(() => {
    return showOnlyPending.value ? sessionList.value.filter(s => s.state === 'pending') : sessionList.value;
});

const paginatedData = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value;
    return filteredSessions.value.slice(start, start + pageSize.value);
});

const handleDelete = async (id) => {
    try {
        await ElMessageBox.confirm(
            t('admin.messages.delete_confirm'),
            t('superAdmin.dialogs.delete_title'),
            {
                confirmButtonText: t('superAdmin.dialogs.confirm'),
                cancelButtonText: t('superAdmin.dialogs.cancel'),
                type: 'warning',
            }
        );

        await axios.delete(`https://fisiocor-proyecto.onrender.com/api/sessions/${id}`);
        ElMessage.success(t('admin.messages.delete_success'));
        getAllSessions();
    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error(t('admin.messages.delete_error'));
        }
    }
};

const formatearPorEstado = (estado) => {
    const titulos = {
        approved: t('admin.states.approved'),
        pending: t('admin.states.pending'),
        rejected: t('admin.states.rejected')
    };
    return titulos[estado] || estado;
};

const handleCreate = () => { showModal.value = true; };

const handleSessionProfile = (session) => {
    sessionUser.value = session;
    isProfileOpen.value = true;
}

onMounted(() => { getAllSessions(); });
</script>

<style lang="scss" scoped>
.content{
    margin: 20px;
    border: solid 1px #eee;
    border-radius: 10px;
}
    .table-header{
        display:flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px 60px;
    }
    .title{
        font-weight: 600;
    }
    .add-container{
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 7px;
        h3{
            font-weight: 600;
        }
        font-weight: 500;
    }
    .toolbar{
        padding: 0px 60px;
        display: flex;
        flex-direction: column;
        align-items: center;
        max-width: 300px;
        gap:7px;
        h4{
            font-size: 17px;
            font-weight: 400px;
        }
    }
    .table-body{
        display: flex;
        justify-content: center;
        padding: 20px 20px;
        min-height: 50vh;
        @media screen and (min-width: 768px){
            padding: 20px 60px;
        }
    }
    .miTabla{
        min-width: 600px;
    }
    .botones-operaciones{
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 100%;
        @media screen and (min-width: 768px){
            flex-direction: row;
            justify-content: center;
            align-items: center;
        }
    }
    .btn-operacion{
        margin: 0 !important;
        width: 50px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
    }
    .pagination-container {
        padding: 20px 60px;
    }
</style>