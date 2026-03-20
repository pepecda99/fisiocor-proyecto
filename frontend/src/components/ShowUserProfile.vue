<template>
    <el-dialog :model-value="modelValue" :title="$t('superAdmin.profile.title')" @update:model-value="$emit('update:modelValue', $event)">
        <div v-if="user">
            <div class="info-block main-block">
                <div class="block">
                    <h2>{{ $t('superAdmin.profile.user_data') }}</h2>
                    <p><span class="bold"><i class="fa-solid fa-user-circle"></i> {{ $t('superAdmin.profile.username') }}: </span>{{ user.username }}</p>
                    <p><span class="bold"><i class="fa-solid fa-user"></i> {{ $t('superAdmin.profile.full_name') }}: </span>{{ user.first_name + " " + user.last_name }}</p>
                </div>
                <div class="block avatar">
                    <el-avatar shape="circle" :size="100" :src="user.image ? `https://fisiocor-proyecto.onrender.com/api/uploads/profile-pic/${user.image}` : '/profile-pic/default-icon.png'" />
                </div>
            </div>
            <el-divider/>
            <div class="info-block">
                <h2>{{ $t('superAdmin.profile.contact_data') }}</h2>
                <p><span class="bold"><i class="fa-solid fa-envelope"></i> {{ $t('superAdmin.profile.email') }}: </span> {{ user.email }}</p>
                <p v-if="user.phone"><span class="bold"><i class="fa-solid fa-phone"></i> {{ $t('superAdmin.profile.phone') }}: </span> {{ user.phone }}</p>
            </div>
            <el-divider/>
            <div class="info-block">
                <h2>{{ $t('superAdmin.profile.account_data') }}</h2>
                <p><span class="bold"><i class="fa-solid fa-calendar"></i> {{ $t('superAdmin.profile.created_at') }}: </span>{{ formattedDate(user) }}</p>
                <p><span class="bold"><i class="fa-solid fa-gear"></i> {{ $t('superAdmin.table.role') }}: </span>{{ getRole(user.role) }}</p>

                <p class="perfil-verificado" v-if="user.is_verified">
                    <i class="fa-solid fa-check-circle myIcon"></i>
                    <span class="bold">{{ $t('superAdmin.profile.verified') }}</span>
                </p>
                <p class="perfil-verificado" v-else>
                    <i class="fa-solid fa-circle-xmark myIconNot"></i>
                    <span class="bold">{{ $t('superAdmin.profile.not_verified') }}</span>
                </p>
            </div>
            <el-divider/>
            <el-button type="primary" @click="$emit('update:modelValue', false)">
                <i class="fa-solid fa-arrow-left"></i> {{ $t('superAdmin.profile.btn_back') }}
            </el-button>
            <el-button type="success" @click="openEditModal">
                <i class="fa-solid fa-pen-to-square"></i> {{ $t('superAdmin.profile.btn_edit') }}
            </el-button>
        </div>
    </el-dialog>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

const props = defineProps({
    modelValue: Boolean,
    user: Object,
});

const emit = defineEmits(['update:modelValue', 'open-edit']);
const { t, locale } = useI18n();

const openEditModal = () => {
    emit('open-edit', props.user);
    emit('update:modelValue', false);
};

const formattedDate = (user) => {
    if (!user || !user.creation_date) return '';
    const date = new Date(user.creation_date);
    if (isNaN(date.getTime())) return user.creation_date;

    return date.toLocaleDateString(locale.value === 'es' ? 'es-ES' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
};

const getRole = (role) => {
    const roleMap = {
        'admin': t('superAdmin.roles.admin'),
        'physio': t('superAdmin.roles.physio'),
        'superAdmin': t('superAdmin.roles.superAdmin'),
        'patient': t('superAdmin.roles.patient')
    };
    return roleMap[role] || t('superAdmin.roles.patient');
};
</script>

<style lang="scss" scoped>

.perfil-verificado {
    font-size: 15px;
    margin-top: 5px;
}
.myIcon { color: #409EFF; }
.myIconNot { color: #F56C6C; }
.bold { font-weight: 600; }
.main-block {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.avatar {
    margin-right: 40px;
    display: flex;
    justify-content: center;
}
</style>