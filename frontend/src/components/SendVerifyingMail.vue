<template>
  <div class="verify-container">
    <el-card class="verify-card">
      <div class="status success">
        <el-icon class="is-loading"><Loading /></el-icon>
        <h2>{{ $t('verify_sent.title') }}</h2>
        <p>{{ $t('verify_sent.description') }}</p>
        <el-button type="primary" @click="sendMail" :loading="resending">
          {{ $t('verify_sent.btn_resend') }}
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import { Loading } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '@/store/auth';

const { t } = useI18n();
const route = useRoute();

const auth = useAuthStore();
const loading = ref(true);
const resending = ref(false);
const errorMessage = ref('');

onMounted(async () => {
  const userId = route.params.id;
  if (!userId) return;

  try {
    console.log(auth.user);
    await axios.get(`https://fisiocor-proyecto.onrender.com/api/verify-mail/${userId}`);
  } catch (error) {
    errorMessage.value = error.response?.data?.message || t('verify.error_server');
    console.error("Error inicial de envío:", error.message);
  } finally {
    loading.value = false;
  }
});

const sendMail = async () => {
  const userId = route.params.id;
  resending.value = true;
  try {
    await axios.get(`https://fisiocor-proyecto.onrender.com/api/verify-mail/${userId}`);
    ElMessage.success(t('verify_sent.resend_success'));
  } catch (error) {
    ElMessage.error(t('verify_sent.resend_error'));
    console.error(error.message);
  } finally {
    resending.value = false;
  }
};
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
  padding: 40px 30px;
  border-radius: 15px;
}
.status h2 {
  margin-top: 25px;
  font-weight: 600;
  color: #303133;
}
.status p {
  color: #606266;
  margin-bottom: 25px;
  line-height: 1.6;
}
.is-loading {
  font-size: 50px;
  color: #409EFF;
  animation: rotating 2s linear infinite;
}

@keyframes rotating {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>