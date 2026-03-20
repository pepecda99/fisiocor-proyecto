<template>
    <div class="content">
        <div class="table-container">
            <div class="table-header">
                <h2 class="title">{{ $t('superAdmin.user_list') }}</h2>
            </div>

            <div class="table-body">
                <el-table class="miTabla" :data="pagedUserList" stripe>
                    <el-table-column :label="$t('superAdmin.table.profile')" header-align="center" align="center">
                        <template #default="scope">
                            <el-avatar shape="circle" :size="35" :src="scope.row.image ? `https://fisiocor-proyecto.onrender.com/api/uploads/profile-pic/${scope.row.image}?t=${Date.now()}` : '/profile-pic/default-icon.png'" />
                        </template>
                    </el-table-column>

                    <el-table-column prop="id" :label="$t('superAdmin.table.id')" width="80" header-align="center" align="center"/>
                    <el-table-column prop="first_name" :label="$t('superAdmin.table.name')" header-align="center" align="center"/>
                    <el-table-column prop="last_name" :label="$t('superAdmin.table.lastname')" header-align="center" align="center"/>
                    <el-table-column prop="username" :label="$t('superAdmin.table.username')" header-align="center" align="center"/>
                    <el-table-column prop="email" :label="$t('superAdmin.table.email')" header-align="center" align="center"/>
                    <el-table-column :label="$t('superAdmin.table.role')" header-align="center" align="center">
                        <template #default="scope">
                            <span class="role-text">{{ getRole(scope.row.role) }}</span>
                        </template>
                    </el-table-column>

                    <el-table-column :label="$t('superAdmin.table.operations')" header-align="center" align="center">
                        <template #default="scope">
                            <div class="botones-operaciones">
                                <el-tooltip :content="$t('superAdmin.tooltips.view')" placement="top" :show-after="300">
                                    <el-button class="btn-operacion" size="small" type="warning" @click="handleUserProfile(scope.row)">
                                        <i class="fa-solid fa-user"></i>
                                    </el-button>
                                </el-tooltip>

                                <el-tooltip :content="$t('superAdmin.tooltips.edit')" placement="top" :show-after="300">
                                    <el-button class="btn-operacion" size="small" type="success" @click="handleEdit(scope.row)">
                                        <i class="fa-solid fa-pen-to-square"></i>
                                    </el-button>
                                </el-tooltip>

                                <el-tooltip :content="$t('superAdmin.tooltips.delete')" placement="top" :show-after="300">
                                    <el-button class="btn-operacion" size="small" type="danger" @click="handleDelete(scope.row.id)">
                                        <i class="fa-solid fa-trash"></i>
                                    </el-button>
                                </el-tooltip>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <div class="pagination-container" v-if="userList.length > 10" style="margin-top: 20px; display: flex; justify-content: start;">
                <el-pagination v-model:current-page="currentPage" :page-size="pageSize" layout="prev, pager, next" :total="userList.length"/>
            </div>
        </div>

        <EditUserModal v-model="isEditModalOpen" :user="selectedUser" @updated="getAllUsers" />
        <ShowUserProfile v-model="isProfileOpen" :user="profileUser" @closed="profileUser = null" @open-edit="handleEditFromProfile"/>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { ElMessageBox, ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';
import EditUserModal from './EditUserModal.vue';
import ShowUserProfile from './ShowUserProfile.vue';

const { t } = useI18n();
const userList = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const profileUser = ref({});
const isEditModalOpen = ref(false);
const isProfileOpen = ref(false);
const selectedUser = ref({});

const getAllUsers = async () => {
    try {
        const response = await axios.get('https://fisiocor-proyecto.onrender.com/api/users/');
        userList.value = response.data;
    } catch (error) {
        console.error("Error al obtener usuarios:", error);
    }
}

const handleDelete = async (id) => {
    try {
        await ElMessageBox.confirm(
            t('superAdmin.dialogs.delete_msg'),
            t('superAdmin.dialogs.delete_title'),
            {
                confirmButtonText: t('superAdmin.dialogs.confirm'),
                cancelButtonText: t('superAdmin.dialogs.cancel'),
                type: 'warning',
            }
        );

        await axios.delete(`https://fisiocor-proyecto.onrender.com/api/users/${id}`);
        ElMessage.success(t('superAdmin.messages.delete_success'));
        getAllUsers();

    } catch (error) {
        if (error !== 'cancel') {
            ElMessage.error(t('superAdmin.messages.delete_error'));
        }
    }
};

const pagedUserList = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value;
    const end = start + pageSize.value;
    return userList.value.slice(start, end);
});

const getRole = (role) => {
    const roleMap = {
        'admin': t('superAdmin.roles.admin'),
        'physio': t('superAdmin.roles.physio'),
        'superAdmin': t('superAdmin.roles.superAdmin'),
        'patient': t('superAdmin.roles.patient')
    };
    return roleMap[role] || t('superAdmin.roles.patient');
};

const handleEdit = (row) => {
    selectedUser.value = row;
    isEditModalOpen.value = true;
}

const handleEditFromProfile = (userToEdit) => {
    selectedUser.value = userToEdit;
    isEditModalOpen.value = true;
};

const handleUserProfile = (user) => {
    profileUser.value = user;
    isProfileOpen.value = true;
}

onMounted(() => {
    getAllUsers();
});
</script>

<style lang="scss" scoped>
.content {
    margin: 20px;
    border: solid 1px #eee;
    border-radius: 10px;
    background-color: white;
}
.table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 60px;
}
.title {
    font-weight: 600;
}
.table-body {
    display: flex;
    justify-content: center;
    padding: 20px 20px;
    min-height: 50vh;
    @media screen and (min-width: 768px) {
        padding: 20px 60px;
    }
}
.miTabla {
    min-width: 600px;
}

.role-text {
    text-transform: capitalize;
    color: #606266;
    font-size: 0.9rem;
}

.botones-operaciones {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    @media screen and (min-width: 768px) {
        flex-direction: row;
        justify-content: center;
    }
}
.btn-operacion {
    margin: 0 !important;
    width: 40px;
    height: 30px;
}
.pagination-container {
    padding: 20px 60px;
}
</style>