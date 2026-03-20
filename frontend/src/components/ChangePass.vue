<template>
  <el-dialog v-model="visible" :title="$t('password.title')" width="450px" @close="handleClose">
    <el-form ref="passFormRef" :model="form" :rules="rules" label-position="top" status-icon >
      <el-form-item :label="$t('password.current_label')" prop="currentPassword">
        <el-input v-model="form.currentPassword" type="password" show-password/>
      </el-form-item>

      <el-form-item :label="$t('password.new_label')" prop="newPassword">
        <el-input v-model="form.newPassword" type="password" show-password/>
      </el-form-item>

      <el-form-item :label="$t('password.confirm_label')" prop="confirmPassword">
        <el-input v-model="form.confirmPassword" type="password" show-password/>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">{{ $t('password.cancel_btn') }}</el-button>
      <el-button type="primary" @click="handleSave(passFormRef)" :loading="loading">
        {{ $t('password.btn_update') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch, reactive, computed } from 'vue';
import axios from 'axios';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const props = defineProps(['modelValue', 'userId']);
const emit = defineEmits(['update:modelValue', 'close']);

const visible = ref(props.modelValue);
const loading = ref(false);
const passFormRef = ref(null);

const form = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const validateNewPass = (rule, value, callback) => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.])[A-Za-z\d@$!%*?&.]{8,}$/;
  if (value === '') {
    callback(new Error(t('password.errors.new_req')));
  } else if (!passwordRegex.test(value)) {
    callback(new Error(t('password.errors.format')));
  } else {
    if (form.confirmPassword !== '') {
      if (passFormRef.value) passFormRef.value.validateField('confirmPassword');
    }
    callback();
  }
};

const validateNewPass2 = (rule, value, callback) => {
  if (value === '') {
    callback(new Error(t('password.errors.confirm_req')));
  } else if (value !== form.newPassword) {
    callback(new Error(t('password.errors.mismatch')));
  } else {
    callback();
  }
};

const rules = computed(() => ({
  currentPassword: [
    { required: true, message: t('password.errors.current_req'), trigger: 'blur' }
  ],
  newPassword: [
    { validator: validateNewPass, trigger: 'blur' }
  ],
  confirmPassword: [
    { validator: validateNewPass2, trigger: 'blur' }
  ]
}));

watch(() => props.modelValue, (val) => visible.value = val);
watch(() => visible.value, (val) => {
  emit('update:modelValue', val);
  if (!val) handleClose();
});

const handleClose = () => {
  if (passFormRef.value) {
    passFormRef.value.resetFields();
  }
};

const handleSave = async (formEl) => {
  if (!formEl) return;

  await formEl.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        await axios.put(`https://fisiocor-proyecto.onrender.com/api/users/update-password/${props.userId}`, {
          currentPassword: form.currentPassword,
          newPassword: form.newPassword
        });

        ElMessage.success(t('password.success'));
        visible.value = false;
      } catch (error) {
        const errorKey = error.response?.data?.message;
        const msg = errorKey || t('password.errors.generic');
        ElMessage.error(msg);
      } finally {
        loading.value = false;
      }
    }
  });
};
</script>