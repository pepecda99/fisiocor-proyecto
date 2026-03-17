<template>
  <el-card class="session-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span class="date-title">
          <i class="fa-solid fa-calendar-check"></i>
          {{ formatDate(session.start_date) }}
        </span>
        <el-tag :type="session.state === 'approved' ? 'success' : 'warning'" effect="dark" round>
          {{ stateLabel }}
        </el-tag>
      </div>
    </template>

    <div class="session-body">
      <div class="info-row">
        <i class="fa-solid fa-user-doctor"></i>
        <span><strong>{{ $t('patient.sessionCard.physio') }}</strong> {{ session.physio_name }}</span>
      </div>
      <div class="info-row">
        <i :class="isEconomy ? 'fa-solid fa-bolt': 'fa-solid fa-star'"></i>
        <span><strong>{{ $t('patient.sessionCard.type') }} </strong>{{ durationLabel }}</span>
      </div>

      <div class="info-row">
        <i class="fa-solid fa-clock"></i>
        <span><strong>{{ $t('patient.sessionCard.schedule') }}</strong> {{ formatTime(session.start_date) }} - {{ formatTime(session.end_date) }}</span>
      </div>
    </div>

    <template #footer>
      <div class="card-footer">
        <el-button round type="danger" plain size="small" @click="handleCancel">
          <i class="fa-solid fa-calendar-xmark" style="margin-right: 5px;"></i>
          {{ $t('patient.sessionCard.cancel_btn') }}
        </el-button>
      </div>
    </template>
  </el-card>
</template>

<script setup>
import { computed } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  session: {
    type: Object,
    required: true
  }
});

const { t, locale } = useI18n();
const emit = defineEmits(['cancel-session']);


const isCancelDisabled = computed(() => {
  if (props.session.state !== 'approved') return false;

  const now = new Date();
  const sessionStart = new Date(props.session.start_date);
  const diffInHours = (sessionStart - now) / (1000 * 60 * 60);

  return diffInHours < 24;
});

const handleCancel = async () => {
  if (isCancelDisabled.value) {
    ElMessage.error(t('patient.sessionCard.dialog.error_24h'));
    return;
  }
  try {
    await ElMessageBox.confirm(
      t('patient.sessionCard.dialog.message'),
      t('patient.sessionCard.dialog.title'),
      {
        confirmButtonText: t('patient.sessionCard.dialog.confirm'),
        cancelButtonText: t('patient.sessionCard.dialog.back'),
        type: 'warning',
        buttonSize: 'default',
        confirmButtonClass: 'el-button--danger',
      }
    );
    emit('cancel-session', props.session.id);
  } catch (error) {
    console.log(error.message)
  }
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString(locale.value === 'es' ? 'es-ES' : 'en-US', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
};

const formatTime = (date) => {
  return new Date(date).toLocaleTimeString(locale.value === 'es' ? 'es-ES' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

const isEconomy = computed(() => {
  const start = new Date(props.session.start_date);
  const end = new Date(props.session.end_date);
  const diff = Math.round((end - start) / (1000 * 60));
  return diff <= 30;
});

const durationLabel = computed(() => {
  return isEconomy.value ? t('appointments.types.eco') : t('appointments.types.full');
});

const stateLabel = computed(() => {
  return props.session.state === "pending"
    ? t('admin.states.pending')
    : t('admin.states.approved');
});
</script>

<style scoped>
.session-card {
    margin-top: 20px;
    margin-bottom: 20px;
    border-radius: 12px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.date-title {
  font-weight: bold;
  color: #4F7942;
  text-transform: capitalize;
}

.date-title i {
    margin-right: 8px;
}

.session-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #606266;
}

.info-row i {
    color: #4F7942;
    width: 16px;
}

.description-box {
  margin-top: 10px;
  padding: 10px;
  background-color: #f9fafb;
  border-left: 4px solid #e5e7eb;
  border-radius: 4px;
}

.desc-label {
  font-size: 12px;
  font-weight: bold;
  color: #909399;
  margin-bottom: 4px;
}
strong{
    font-weight: bold;
}
.card-footer{
  display: flex;
  justify-content: end;
}
.fa-solid {
  width: 16px;
}


</style>