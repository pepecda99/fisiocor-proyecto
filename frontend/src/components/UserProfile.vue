<template>
  <el-card v-if="auth.user" class="user-data">
    <template #header>
      <div class="card-header">
        <h1>{{ $t('profile.title') }}</h1>

        <p class="perfil-verificado" v-if="auth.user.is_verified">
          <i class="fa-solid fa-check-circle myIcon"></i>
          <span class="bold">{{ $t('profile.verified') }}</span>
        </p>

        <p class="perfil-verificado" v-else>
          <i class="fa-solid fa-circle-xmark myIconNot"></i>
          <span class="bold">{{ $t('profile.not_verified') }}</span>
        </p>
      </div>
    </template>

    <div class="data-container">
      <div class="profile-pic" @click="triggerFileInput" style="cursor: pointer;">
        <el-tooltip :content="$t('profile.change_pic')" placement="top">
          <el-avatar shape="circle" :size="200" :src="auth.user.image ? `https://fisiocor-proyecto.onrender.com/api/uploads/profile-pic/${auth.user.image}?t=${imageTimestamp}` : '/profile-pic/default-icon.png'" />
        </el-tooltip>
        <input type="file" ref="fileInput" style="display: none" accept="image/*" @change="onFileSelected">
      </div>

      <div class="data">
        <div class="label">
          <h2>{{ $t('profile.labels.username') }}</h2>
          <h3>{{ auth.user.username }}</h3>
        </div>
        <div class="label">
          <h2>{{ $t('profile.labels.email') }}</h2>
          <h3>{{ auth.user.email }}</h3>
        </div>
        <div class="label">
          <h2>{{ $t('profile.labels.first_name') }}</h2>
          <h3>{{ auth.user.first_name }}</h3>
        </div>
        <div class="label">
          <h2>{{ $t('profile.labels.last_name') }}</h2>
          <h3>{{ auth.user.last_name }}</h3>
        </div>
        <div class="label">
          <h2>{{ $t('profile.labels.phone') }}</h2>
          <h3>{{ auth.user.phone || $t('profile.labels.phone_empty') }}</h3>
        </div>
        <div class="label">
          <h2>{{ $t('profile.labels.member_since') }}</h2>
          <h3>{{ formatDate(auth.user.creation_date) }}</h3>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="button-row">
        <el-button type="primary" @click="isEditModalOpen = true">
           <i class="fa-solid fa-pen-to-square" style="margin-right: 5px;"></i>{{ $t('profile.buttons.edit') }}
        </el-button>
        <el-button type="danger" @click="isChangePass = true">
          <i class="fa-solid fa-key" style="margin-right: 5px;"></i>{{ $t('profile.buttons.change_pass') }}
        </el-button>
      </div>
    </template>

    <EditUserModal v-model="isEditModalOpen" :user="auth.user" @updated="refreshData" />
    <ChangePass v-model="isChangePass" :userId="auth.user.id" @updated="refreshData" />
  </el-card>

  <div v-else class="loading-state">
    <el-skeleton animated :rows="10" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/store/auth';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';
import axios from 'axios';

import EditUserModal from './EditUserModal.vue';
import ChangePass from './ChangePass.vue';

const { t, locale } = useI18n();
const auth = useAuthStore();
const fileInput = ref(null);
const imageTimestamp = ref(Date.now());
const isEditModalOpen = ref(false);
const isChangePass = ref(false);

const triggerFileInput = () => fileInput.value.click();

const onFileSelected = async (event) => {
  const file = event.target.files[0];
  if (!file || !file.type.startsWith('image/')) {
    ElMessage.error(t('profile.messages.img_error'));
    return;
  }

  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await axios.post(
      `https://fisiocor-proyecto.onrender.com/api/users/upload-avatar/${auth.user.id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );

    ElMessage.success(t('profile.messages.img_success'));
    auth.updateUserImage(response.data.image);
    imageTimestamp.value = Date.now();
  } catch (error) {
    ElMessage.error(t('profile.messages.upload_error') + error.message);
  }
};

const refreshData = async (updatedData) => {
  if (updatedData) {
    auth.updateUserData(updatedData);
  }

  try {
    const response = await axios.get(`https://fisiocor-proyecto.onrender.com/api/users/${auth.user.id}`);
    const serverUser = Array.isArray(response.data) ? response.data[0] : response.data;
    auth.updateUserData(serverUser);
    imageTimestamp.value = Date.now();
  } catch (error) {
    console.error("Error refresh:", error);
  }
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString(locale.value === 'es' ? 'es-ES' : 'en-US');
};
</script>
<style lang="scss" scoped>
.user-data{
    background-color: #eee;
}
    .user-data{
        border: solid 2px #eee;
        margin: 50px;
        padding: 20px;
        border-radius: 15px;
    }
    .img-container{
        width:200px;
        height: 200px;
        border: solid 1px #eee;
        border-radius: 50%;
        overflow: hidden;
        img{
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center;
        }
    }
    .data-container{
        margin: 30px;
        display: flex;
        flex-direction: row;
        justify-content: space-around;
        align-items: center;
    }
    .data{
        width:70%;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap:10px;
        .label h2{
            font-weight: bold;
        }
        .label h3{
            font-size: 1.5em;
        }
    }
    .button-row{
        display:flex;
        gap: 20px;
    }
    .perfil-verificado{
        font-size: 20px;
        margin-top: 5px;
    }
    .myIcon{
        color: #409EFF;
    }
    .myIconNot{
        color: #F56C6C
    }
    .card-header{
        display:flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
    }
</style>