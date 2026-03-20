<template>
  <div class="verify-container">
    <el-card class="verify-card">
      <div v-if="loading" class="status">
        <el-icon class="is-loading"><Loading /></el-icon>
        <h2>{{ $t('verify.loading') }}</h2>
      </div>

      <div v-else-if="success" class="status success">
        <el-icon color="#67C23A" size="50"><CircleCheck /></el-icon>
        <h2>{{ $t('verify.success_title') }}</h2>
        <p>{{ $t('verify.success_msg') }}</p>
        <el-button type="primary" @click="goToLogin">{{ $t('verify.btn_home') }}</el-button>
      </div>

      <div v-else class="status error">
        <el-icon color="#F56C6C" size="50"><CircleClose /></el-icon>
        <h2>{{ $t('verify.error_title') }}</h2>
        <p>{{ errorMessage || $t('verify.error_default') }}</p>
        <el-button @click="goToHome">{{ $t('verify.btn_home') }}</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/store/auth';
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import { Loading, CircleCheck, CircleClose } from '@element-plus/icons-vue';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const loading = ref(true);
const success = ref(false);
const errorMessage = ref('');

onMounted(async () => {
  const userId = route.params.id;

  try {
    await axios.put(`https://fisiocor-proyecto.onrender.com/api/verify/${userId}`);


    auth.confirmVerification();
    success.value = true;

    setTimeout(() => {
      router.replace('/home');
    }, 3000);

  } catch (error) {
    errorMessage.value = error.response?.data?.message || t('verify.error_server');
  } finally {
    loading.value = false;
  }
});

const goToLogin = () => router.push('/home');
const goToHome = () => router.push('/');
</script>

<style scoped>
.verify-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
}
.verify-card {
  width: 100%;
  max-width: 450px;
  text-align: center;
  padding: 30px;
  border-radius: 12px;
}
.status h2 { margin-top: 20px; font-weight: 600; }
.status p { color: #666; margin-bottom: 20px; line-height: 1.5; }
.is-loading { font-size: 40px; color: #409EFF; }
</style>