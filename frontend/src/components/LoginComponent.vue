<template>
  <div class="wrapper">
    <el-card class="login-card" shadow="always">
      <template #header>
        <h2 class="title">{{ $t('auth.login_title') }}</h2>
      </template>

      <el-form ref="loginFormRef" :model="loginForm" :rules="rules" label-position="top" @keyup.enter="handleLogin(loginFormRef)">
        <el-form-item :label="$t('auth.username')" prop="username">
          <el-input v-model="loginForm.username" :placeholder="$t('auth.username_placeholder')"/>
        </el-form-item>

        <el-form-item :label="$t('auth.password')" prop="password">
          <el-input v-model="loginForm.password" type="password" :placeholder="$t('auth.password_placeholder')" />
        </el-form-item>

        <el-alert v-if="serverError" :title="serverError" type="error" show-icon :closable="false" style="margin-bottom: 20px"/>

        <el-button type="primary" :loading="loading" class="submit-btn" @click="handleLogin(loginFormRef)">
          {{ loading ? $t('auth.btn_loading') : $t('auth.btn_login') }}
        </el-button>
      </el-form>

      <div class="link-container">
        <el-link type="info" @click="router.push('/')">{{ $t('auth.back') }}</el-link>
        <el-divider direction="vertical" />
        <el-link type="primary" @click="router.push('/register')">{{ $t('auth.create_account') }}</el-link>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import axios from 'axios';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const auth = useAuthStore();
const router = useRouter();
const loginFormRef = ref(null);
const loading = ref(false);
const serverError = ref(null);

const loginForm = reactive({
  username: '',
  password: '',
});

const rules = computed(() => ({
  username: [
    { required: true, message: t('auth.errors.user_required'), trigger: 'blur' },
    { min: 3, message: t('auth.errors.user_min'), trigger: 'blur' }
  ],
  password: [
    { required: true, message: t('auth.errors.pass_required'), trigger: 'blur' }
  ]
}));

const handleLogin = async (formEl) => {
  if (!formEl) return;

  await formEl.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      serverError.value = null;

      try {
        const response = await axios.post('https://fisiocor-proyecto.onrender.com/api/login', loginForm);
        auth.login(response.data.user, response.data.token);

        ElMessage.success(t('auth.messages.welcome', { name: response.data.user.username }));
        router.push('/home');
      } catch (err) {

        serverError.value = err.response?.data?.message || t('auth.errors.server_error');
        ElMessage.error(serverError.value);
      } finally {
        loading.value = false;
      }
    }
  });
};
</script>
<style lang="scss" scoped>
.wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
  background-color: #f5f7fa;
}

.login-card {
  width: 100%;
  max-width: 400px;
}

.title {
  margin: 0;
  font-size: 1.5rem;
  text-align: center;
  color: #303133;
}

.submit-btn {
  width: 100%;
  margin-top: 10px;
  height: 40px;
  font-weight: bold;
}

.link-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 25px;
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}
</style>