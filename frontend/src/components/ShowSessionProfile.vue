<template>
    <el-dialog :model-value="modelValue" :title="$t('admin.sessionProfile.title')" @close="closeModal">
        <div v-if="session">
            <div class="info-block">
                <h2>{{ $t('admin.sessionProfile.user_data') }}</h2>
                <p><span class="bold"><i class="fa-solid fa-user"></i> {{ $t('admin.sessionProfile.applicant') }}: </span>{{ session.patient_name }}</p>
                <p><span class="bold"><i class="fa-solid fa-user-doctor"></i> {{ $t('admin.sessionProfile.physio') }}: </span>{{ session.physio_name }}</p>
            </div>
            <el-divider/>
            <div class="info-block">
                <h2>{{ $t('admin.sessionProfile.session_data') }}</h2>
                <p><span class="bold"><i class="fa-solid fa-calendar"></i> {{ $t('admin.sessionProfile.date') }}: </span>{{ formatDate(session.start_date) }}</p>
                <p><span class="bold"><i class="fa-solid fa-clock"></i> {{ $t('admin.sessionProfile.type') }}: </span>{{ getSessionType(session.start_date, session.end_date) }}</p>
            </div>
            <el-divider/>
            <div v-if="session.description" class="info-block">
                <h2>{{ $t('admin.sessionProfile.observations') }}</h2>
                <p><i class="fa-solid fa-check"></i> {{ session.description }}</p>
                <el-divider/>
            </div>

            <div v-if="session.state === 'pending'" class="info-block">
                <p><span class="bold">{{ $t('admin.sessionProfile.pending_msg') }}</span></p>
                <div class="button-row" style="margin-top: 15px; display: flex; gap: 10px;">
                    <el-button type="success" size="small" @click="handleApprove(session.id, 'approved')">
                        <i class="fa-solid fa-thumbs-up"></i> {{ $t('admin.sessionProfile.btn_confirm') }}
                    </el-button>
                    <el-button type="danger" size="small" @click="handleApprove(session.id, 'rejected')">
                        <i class="fa-solid fa-thumbs-down"></i> {{ $t('admin.sessionProfile.btn_reject') }}
                    </el-button>
                </div>
            </div>
            <div v-else class="info-block">
                <p v-if="session.state === 'approved'">
                    <span class="bold">{{ $t('admin.sessionProfile.approved_by', { admin: session.admin_name }) }}</span>
                </p>
                <p v-if="session.state === 'rejected'">
                    <span class="bold">{{ $t('admin.sessionProfile.rejected_by', { admin: session.admin_name }) }}</span>
                </p>
            </div>
            <el-divider/>
            <el-button type="primary" @click="closeModal">
                <i class="fa-solid fa-arrow-left"></i> {{ $t('admin.sessionProfile.btn_back', $t('superAdmin.profile.btn_back')) }}
            </el-button>
        </div>
    </el-dialog>
</template>
<script setup>
import axios from 'axios';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useAuthStore } from '@/store/auth';
import { useI18n } from 'vue-i18n';

    const props = defineProps({
        modelValue: Boolean,
        session: Object,
    });
    const emit = defineEmits(['update:modelValue', 'closed']);
    const auth = useAuthStore();
    const { t, locale } = useI18n();


    const closeModal = () => {
    emit('update:modelValue', false);
    emit('closed');
    };
    const formatDate = (date) => {
        return new Date(date).toLocaleString(locale.value === 'es' ? 'es-ES' : 'en-US', { 
            day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' 
        });
    };

    const getSessionType = (start_date, end_date) => {
        const start = new Date(start_date);
        const end = new Date(end_date);
        const diffMinutes = Math.round((end - start) / (1000 * 60));

        if (diffMinutes <= 30) {
            return `${t('appointments.types.eco')} (30min)`;
        } else if (diffMinutes <= 60) {
            return `${t('appointments.types.full')} (60min)`;
        }
        return `Special (${diffMinutes} min)`;
    };
    const handleApprove = async (sessionId, state) => {
    try {
        const isApproving = state === 'approved';
        await ElMessageBox.confirm(
            isApproving ? t('admin.sessionProfile.dialogs.approve_title') : t('admin.sessionProfile.dialogs.reject_title'),
            t('superAdmin.dialogs.delete_title'),
            {
                confirmButtonText: isApproving ? t('admin.sessionProfile.dialogs.approve_btn') : t('admin.sessionProfile.dialogs.reject_btn'),
                cancelButtonText: t('superAdmin.dialogs.cancel'),
                type: isApproving ? 'success' : 'error',
            }
        );

        await axios.put(`https://fisiocor-proyecto.onrender.com/api/sessions/change-state/${sessionId}`, {
            state: state,
            admin_id: Number(auth.user.id)
        });
        ElMessage.success(isApproving ? t('admin.sessionProfile.dialogs.success_approve') : t('admin.sessionProfile.dialogs.success_reject'));
        emit('updated');
        closeModal();
    } catch (error) {
        if (error !== 'cancel') console.error(error);
    }
};


</script>
<style lang="scss" scoped>
    .perfil-verificado{
        font-size: 15px;
        margin-top: 5px;
    }
    .myIcon{
        color: #409EFF;
    }
    .myIconNot{
        color: #F56C6C
    }
    .bold{
        font-weight: 600;
    }
    .main-block{
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .avatar{
        margin-right: 40px;
        display: flex;
        justify-content: center;
    }
</style>
