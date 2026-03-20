<template>
  <el-dialog v-model="visible" :title="$t('superAdmin.editModal.title')" @close="$emit('close')">
    <el-form ref="editFormRef" :model="form" :rules="rules" label-position="top">
      <el-form-item :label="$t('superAdmin.table.name')" prop="first_name">
        <el-input v-model="form.first_name" />
      </el-form-item>
      <el-form-item :label="$t('superAdmin.table.lastname')" prop="last_name">
        <el-input v-model="form.last_name" />
      </el-form-item>
      <el-form-item :label="$t('superAdmin.editModal.phone')" prop="phone">
        <el-input v-model="form.phone" />
      </el-form-item>

      <el-form-item v-if="auth.userRole === 'superAdmin'" :label="$t('superAdmin.table.role')" prop="role">
         <el-select v-model="form.role" :placeholder="$t('superAdmin.editModal.role_placeholder')" style="width: 100%">
            <el-option :label="$t('superAdmin.roles.patient')" value="patient"/>
            <el-option :label="$t('superAdmin.roles.physio')" value="physio"/>
            <el-option :label="$t('superAdmin.roles.admin')" value="admin"/>
            <el-option :label="$t('superAdmin.roles.superAdmin')" value="superAdmin"/>
         </el-select>
      </el-form-item>
      <el-collapse-transition>
        <el-form-item v-if="form.role === 'physio'" :label="$t('superAdmin.editModal.physio_code')" prop="physio_code">
          <el-input v-model="form.physio_code" :placeholder="$t('superAdmin.editModal.physio_code_placeholder')" maxlength="5" show-word-limit @input="form.physio_code = form.physio_code.replace(/[^0-9]/g,'')" />
        </el-form-item>
      </el-collapse-transition>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">{{ $t('superAdmin.editModal.btn_cancel') }}</el-button>
      <el-button type="primary" @click="handleSave(editFormRef)" :loading="loading">
        {{ $t('superAdmin.editModal.btn_save') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch, computed, nextTick } from 'vue';
import axios from 'axios';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '@/store/auth';
import { useI18n } from 'vue-i18n';

const props = defineProps(['modelValue', 'user']);
const emit = defineEmits(['update:modelValue', 'updated', 'close']);
const auth = useAuthStore();
const { t } = useI18n();

const editFormRef = ref(null);
const visible = ref(props.modelValue);
const loading = ref(false);


const form = ref({
  first_name: '',
  last_name: '',
  phone: '',
  role: '',
  physio_code: ''
});

const rules = computed(() => ({
  first_name: [
    { required: true, message: t('auth.errors.name_req'), trigger: 'blur' },
    { min: 2, message: t('superAdmin.errors.too_short'), trigger: 'blur' }
  ],
  last_name: [
    { required: true, message: t('auth.errors.lastname_req'), trigger: 'blur' }
  ],
  phone: [
    { pattern: /^[0-9]{9}$/, message: t('superAdmin.errors.phone_format'), trigger: 'blur' }
  ],
  role: [
    { required: true, message: t('superAdmin.errors.role_req'), trigger: 'change' }
  ],
  physio_code: [
    { required: form.value.role === 'physio', message: t('superAdmin.errors.physio_code_req'), trigger: 'blur' },
    { pattern: /^[0-9]{5}$/, message: t('superAdmin.errors.physio_code_format'), trigger: 'blur' }
  ]
}));

const resetToInitialState = async () => {
  if (editFormRef.value) {
    editFormRef.value.resetFields();
  }

  form.value = {
    ...props.user,
    physio_code: ''
  };

  if (props.user && props.user.role === 'physio') {
    try {
      const { data } = await axios.get(`https://fisiocor-proyecto.onrender.com/api/users/physios/${props.user.id}`);
      form.value.physio_code = data.code || '';
    } catch (error) {
      console.error("Error cargando código de fisio", error);
    }
  }
};

watch(() => props.modelValue, (val) => {
  visible.value = val;
  if (val) {
    resetToInitialState();
  }
});

watch(() => visible.value, (val) => {
  emit('update:modelValue', val);
  if (!val) {
    nextTick(() => {
      if (editFormRef.value) editFormRef.value.clearValidate();
    });
  }
});

watch(() => props.user, () => {
  if (visible.value) resetToInitialState();
}, { deep: true });

const handleSave = async (formEl) => {
  if (!formEl) return;

  await formEl.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        await axios.put(`https://fisiocor-proyecto.onrender.com/api/users/${form.value.id}`, form.value);

        if (form.value.role === 'physio') {
          await axios.put(`https://fisiocor-proyecto.onrender.com/api/users/physios/${form.value.id}`, {
            code: form.value.physio_code
          });
        } else if (props.user.role === 'physio' && form.value.role !== 'physio') {
          await axios.delete(`https://fisiocor-proyecto.onrender.com/api/users/physios/${form.value.id}`);
        }

        ElMessage.success(t('superAdmin.messages.update_success'));
        emit('updated', { ...form.value });
        visible.value = false;
      } catch (error) {
        console.error(error.message);
        ElMessage.error(t('superAdmin.messages.delete_error'));
      } finally {
        loading.value = false;
      }
    }
  });
};
</script>