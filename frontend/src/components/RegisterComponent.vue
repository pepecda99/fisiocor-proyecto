<template>
  <div class="wrapper">
    <el-card class="register-card" shadow="always">
      <template #header>
        <h2 class="title">{{ $t('auth.register_title') }}</h2>
      </template>

      <el-form ref="registerFormRef" :model="registerForm" :rules="rules" label-position="top" @submit.prevent="handleRegister(registerFormRef)">
        <div class="grid-inputs">
          <el-form-item :label="$t('auth.first_name')" prop="first_name">
            <el-input v-model="registerForm.first_name" :placeholder="$t('auth.placeholders.first_name')" />
          </el-form-item>
          <el-form-item :label="$t('auth.last_name')" prop="last_name">
            <el-input v-model="registerForm.last_name" :placeholder="$t('auth.placeholders.last_name')" />
          </el-form-item>
          <el-form-item :label="$t('auth.email')" prop="email">
            <el-input v-model="registerForm.email" :placeholder="$t('auth.placeholders.email')" />
          </el-form-item>
          <el-form-item :label="$t('auth.username')" prop="username">
            <el-input v-model="registerForm.username" :placeholder="$t('auth.username_placeholder')" />
          </el-form-item>
          <el-form-item :label="$t('auth.password')" prop="password">
            <el-input v-model="registerForm.password" type="password" :placeholder="$t('auth.placeholders.pass_min')"/>
          </el-form-item>
          <el-form-item :label="$t('auth.repeat_pass')" prop="repeatPass">
            <el-input v-model="registerForm.repeatPass" type="password" :placeholder="$t('auth.placeholders.confirm')"/>
          </el-form-item>
        </div>

        <el-form-item prop="terms">
          <el-checkbox v-model="registerForm.terms">
            {{ $t('auth.terms') }}
          </el-checkbox>
        </el-form-item>

        <el-alert v-if="serverError" :title="serverError" type="error" show-icon :closable="false" style="margin-bottom: 20px"/>

        <el-button type="primary" native-type="submit" :loading="loading" class="submit-btn">
          {{ loading ? $t('auth.btn_loading') : $t('auth.register_title') }}
        </el-button>
      </el-form>

      <div class="link-container">
        <el-link type="info" @click="router.push('/login')">{{ $t('auth.already_account') }}</el-link>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/auth';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import { ElMessage } from 'element-plus';

const { t } = useI18n();
const auth = useAuthStore();
const router = useRouter();
const registerFormRef = ref(null);
const loading = ref(false);
const serverError = ref(null);

const registerForm = reactive({
  first_name: '',
  last_name: '',
  email: '',
  username: '',
  password: '',
  repeatPass: '',
  terms: false
});


const validatePass = (rule, value, callback) => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.,])[A-Za-z\d@$!%*?&.,s]{8,}$/;
  if (value === '') {
    callback(new Error(t('auth.errors.pass_required')));
  } else if (!passwordRegex.test(value)) {
    callback(new Error(t('auth.errors.pass_complex')));
  } else {
    callback();
  }
};

const validatePass2 = (rule, value, callback) => {
  if (value === '') {
    callback(new Error(t('auth.errors.pass_repeat')));
  } else if (value !== registerForm.password) {
    callback(new Error(t('auth.errors.pass_match')));
  } else {
    callback();
  }
};

const rules = computed(() => ({
  first_name: [
    { required: true, message: t('auth.errors.name_req'), trigger: 'blur' },
    { min: 3, message: t('auth.errors.min_3'), trigger: 'blur' }],
  last_name: [
    { required: true, message: t('auth.errors.lastname_req'), trigger: 'blur' },
    { min: 3, message: t('auth.errors.min_3'), trigger: 'blur' }
  ],
  email: [
    { required: true, message: t('auth.errors.email_req'), trigger: 'blur' },
    { type: 'email', message: t('auth.errors.email_inv'), trigger: 'blur' }
  ],
  username: [
    { required: true, message: t('auth.errors.user_req'), trigger: 'blur' },
    { min: 6, message: t('auth.errors.min_6'), trigger: 'blur' }
  ],
  password: [{ validator: validatePass, trigger: 'blur' }],
  repeatPass: [{ validator: validatePass2, trigger: 'blur' }],
  terms: [
    {
      validator: (rule, value, callback) => {
        if (!value) callback(new Error(t('auth.errors.terms_req')));
        else callback();
      },
      trigger: 'change'
    }
  ]
}));

const handleRegister = async (formEl) => {
  if (!formEl) return;
  await formEl.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      serverError.value = null;
      try {
        const response = await axios.post('https://fisiocor-proyecto.onrender.com/api/register', registerForm);
        auth.login(response.data.user, response.data.token);
        ElMessage.success(t('auth.messages.reg_success'));
        router.push('/home');
      } catch (err) {
        serverError.value = err.response?.data?.message || t('auth.errors.reg_error');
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
  min-height: 90vh;
  padding: 20px;
  background-color: #f5f7fa;
}

.register-card {
  width: 100%;
  max-width: 600px;
}

.title {
  margin: 0;
  text-align: center;
  font-size: 1.5rem;
}

.grid-inputs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 20px;
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
}

.submit-btn {
  width: 100%;
  height: 40px;
  font-weight: bold;
}

.link-container {
  margin-top: 20px;
  text-align: center;
  border-top: 1px solid #ebeef5;
  padding-top: 15px;
}
</style>