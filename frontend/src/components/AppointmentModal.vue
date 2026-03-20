<template>
  <el-dialog :model-value="visible" @closed="resetForm" @update:model-value="$emit('update:visible', $event)" :title="$t('appointments.title')" width="950px" top="5vh" destroy-on-close >
    <el-form label-position="top" class="appointment-form">
      <el-form-item v-if="isAdmin" :label="$t('appointments.patient')">
        <el-select v-model="selectedPatientId" filterable remote reserve-keyword :placeholder="$t('appointments.search_placeholder')" :remote-method="searchPatients" :loading="loadingPatients" style="width: 100%" >
          <el-option v-for="patient in patients" :key="patient.id" :label="`${patient.first_name} ${patient.last_name}`" :value="patient.id">
            <div class="option-content">
                <span class="option-name">{{ patient.first_name }} {{ patient.last_name }}</span>
                <span class="option-email">{{ patient.email }}</span>
            </div>
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item :label="$t('appointments.session_type')">
        <el-radio-group v-model="duration" >
          <el-radio-button :label="30">{{ $t('appointments.types.eco') }}</el-radio-button>
          <el-radio-button :label="60">{{ $t('appointments.types.full') }}</el-radio-button>
        </el-radio-group>

        <div class="sesion-desc">
          <p v-if="duration === 30">
            <i class="fa-solid fa-clock"></i> {{ $t('appointments.types.eco_desc') }}
          </p>
          <p v-else-if="duration === 60">
            <i class="fa-solid fa-bolt"></i> {{ $t('appointments.types.full_desc') }}
          </p>
        </div>
      </el-form-item>

      <el-form-item :label="$t('appointments.date_label')">
        <el-date-picker v-model="sessionDate" type="date" :placeholder="$t('appointments.date_placeholder')" :disabled-date="disabledDate" style="width: 100%"/>
      </el-form-item>

      <el-form-item v-if="!isAdmin" :label="$t('appointments.comment')">
        <el-input type="textarea" v-model="description" :placeholder="$t('appointments.comment_placeholder')"/>
      </el-form-item>

      <el-divider />

      <div v-if="isFormComplete" class="agenda-container">
        <div class="calendar-nav">
          <el-button @click="adjustDate(-1)" circle size="small" :disabled="isToday">
            <i class="fa-solid fa-chevron-left"></i>
          </el-button>
          <span class="date-label">{{ formattedDate }}</span>
          <el-button @click="adjustDate(1)" circle size="small">
            <i class="fa-solid fa-chevron-right"></i>
          </el-button>
        </div>

        <div class="physios-wrapper" v-loading="loadingSlots">
          <div v-for="physio in physiosAvailability" :key="physio.id" class="physio-row">
            <div class="physio-data">
              <p>{{ getPhysioFullName(physio.id) }}</p>
            </div>

            <div class="slots-grid" :class="duration === 30 ? 'grid-economica' : 'grid-completa'">
              <div v-for="slot in physio.slots" :key="slot.time" class="slot-card" 
                :class="{ 'occupied': slot.occupied, 'selected': selectedSlot?.time === slot.time && selectedSlot?.physioId === physio.id }"
                @click="!slot.occupied && selectSlot(slot.time, physio.id)">
                {{ slot.time }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <el-empty :image-size="60" :description="$t('appointments.empty_state')" />
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="$emit('update:visible', false)">{{ $t('superAdmin.editModal.btn_cancel') }}</el-button>
        <el-button type="primary" :disabled="!selectedSlot" @click="handleSave">
          {{ $t('appointments.confirm_btn') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import axios from 'axios';
import { ref, computed, watch, onMounted } from 'vue';
import { useAuthStore } from '@/store/auth';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';

const { t, locale } = useI18n();
const props = defineProps({
    visible: Boolean,
    isAdmin: Boolean,
    initialPatientId: Number
});

const auth = useAuthStore();
const emit = defineEmits(['update:visible', 'saved']);
const patients = ref([]);
const loadingPatients = ref(false);
const selectedPatientId = ref(null);
const duration = ref(30);
const sessionDate = ref(null);
const loadingSlots = ref(false);
const physiosAvailability = ref([]);
const selectedSlot = ref(null);
const physioName = ref([]);
const description = ref(null)
const sessionData = ref({
  patient_id: null,
  physioId: null,
  admin_id: null,
  description: null,
  state: null,
  start_date: null,
  end_date: null
})

watch(() => props.visible, (val) => {
    if (val && !props.isAdmin) {
        selectedPatientId.value = props.initialPatientId;
    }
});

const isFormComplete = computed(() => {
    const hasPatient = props.isAdmin ? selectedPatientId.value : true;
    return hasPatient && duration.value && sessionDate.value;
});

const formattedDate = computed(() => {
    if (!sessionDate.value) return '';
    return new Date(sessionDate.value).toLocaleDateString(locale.value === 'es' ? 'es-ES' : 'en-US', {
        weekday: 'long', day: 'numeric', month: 'long'
    });
});

const searchPatients = async (texto) => {
    if (texto.length >= 2) {
        loadingPatients.value = true;
        try {
            const response = await axios.get(`https://fisiocor-proyecto.onrender.com/api/users/search`, { params: { texto } });
            patients.value = response.data;
        } catch (error) {
            console.error("Error buscando pacientes:", error);
        } finally {
            loadingPatients.value = false;
        }
    } else {
        patients.value = [];
    }
};

const getPhysioFullName = (id) => {
    const physio = physioName.value.find(u => u.id === id);
    return physio ? `${physio.first_name} ${physio.last_name}` : 'Physiotherapist';
};

const getPhysios = async () =>{
  try {
    const response = await axios.get(`https://fisiocor-proyecto.onrender.com/api/users/physio`);
    physioName.value = response.data
  } catch (error){
    console.log('error al cargar los fisios', error.message)
  }
}

const disabledDate = (time) => {
    return time.getTime() < Date.now() - 8.64e7;
};

const adjustDate = (days) => {
    if (!sessionDate.value) return;
    const d = new Date(sessionDate.value);
    d.setDate(d.getDate() + days);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    if (d < hoy) {
        ElMessage.warning(t('appointments.errors.past_date'));
        return;
    }
    sessionDate.value = d;
};

const isToday = computed(() => {
    if (!sessionDate.value) return false;
    const d = new Date(sessionDate.value);
    const hoy = new Date();
    return d.getDate() === hoy.getDate() &&
           d.getMonth() === hoy.getMonth() &&
           d.getFullYear() === hoy.getFullYear();
});

const fetchAvailability = async () => {
    if (!sessionDate.value) return;
    loadingSlots.value = true;
    try {
        const d = new Date(sessionDate.value);
        const dateStr = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
        const response = await axios.get('https://fisiocor-proyecto.onrender.com/api/sessions/availability', {
            params: { date: dateStr, duration: duration.value }
        });
        physiosAvailability.value = response.data;
        selectedSlot.value = null;
    } catch (error) {
        console.error("Error al cargar disponibilidad:", error);
    } finally {
        loadingSlots.value = false;
    }
};

const selectSlot = (time, physioId) => {
    selectedSlot.value = { time, physioId };
};

const resetForm = () => {
    selectedPatientId.value = null;
    sessionDate.value = null;
    selectedSlot.value = null;
    duration.value = 30;
    patients.value = [];
    physiosAvailability.value = [];
    description.value = null;
};
const formatToLocalSQL = (date) => {
    const pad = (n) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};
const handleSave = async () => {
    if (!selectedSlot.value || !sessionDate.value) return;
    // ... (lógica de construcción de fechas startDateTime / endDateTime igual)
    const d = new Date(sessionDate.value);
    const datePart = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
    const startDateTime = new Date(`${datePart}T${selectedSlot.value.time}:00`);
    const endDateTime = new Date(startDateTime.getTime() + duration.value * 60000);
    
    let state = "pending";
    let adminId = null;
    if(props.isAdmin){
      state= 'approved';
      adminId = auth.user.id;
    }

    const payload = {
        physio_id: selectedSlot.value.physioId,
        patient_id: props.isAdmin ? selectedPatientId.value : props.initialPatientId,
        admin_id: adminId,
        description: props.isAdmin ? null : description.value,
        state: state,
        start_date: formatToLocalSQL(startDateTime),
        end_date: formatToLocalSQL(endDateTime),
    };

    try {
        await axios.post('https://fisiocor-proyecto.onrender.com/api/sessions', payload);
        ElMessage.success(t('appointments.success'));
        emit('saved');
        emit('update:visible', false);
        resetForm();
    } catch (error) {
        ElMessage.error(t('appointments.errors.save_error'));
    }
};

watch([sessionDate, duration], () => {
    if (isFormComplete.value) fetchAvailability();
});

onMounted(() =>{
    getPhysios();
})
</script>

<style lang="scss" scoped>

.sesion-desc {
  margin-top: 8px;
  min-height: 20px;
  p {
    margin-left: 30px;
    font-size: 13px;
    color:#9fa3ac;
}
}
.calendar-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background-color:  #f5f7fa;;
  padding: 10px;
  border-radius: 8px;
  .date-label {
    font-weight: bold;
    text-transform: capitalize;
    color: #4F7942;
}
}
.slots-grid {
  display: grid;
  gap: 12px;
  max-height: 250px;
  overflow-y: auto;
  padding: 5px;
}
.physios-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
  padding-bottom: 15px;
}

.physio-row {
  flex: 1;
  min-width: 250px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 10px;
  background: white;
}

.physio-data p{
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
  font-weight: 500;
  font-size: 14px;
  color:  #4F7942

}

.grid-economica {
  grid-template-columns: repeat(16, 1fr);
}
.grid-completa {
  grid-template-columns: repeat(8, 1fr);

}
.slot-card {
  padding: 15px 3px;
  text-align: center;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
    &:hover:not(.occupied) {
        border-color:  #4F7942;
        color:   #4F7942;
    }
    &.occupied {
        background: #f5f7fa;
        color: #c0c4cc;
        cursor: not-allowed;
        text-decoration: line-through;
    }
    &.selected {
        background:  #4F7942;
        color: white;
        border-color:  #4F7942;
    }
    &.selected:hover {
        color: white;
    }
}
.empty-state {
    padding: 20px 0;
}
  .option-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  line-height: 1;
  padding: 5px 0;
  }

  .option-name {
  font-weight: 500;
  font-size: 14px;
  display: block;
  }

  .option-email {
  font-size: 12px;
  color: #909399;
  display: block;
  }

  :deep(.el-select-dropdown__item) {
  height: auto !important;
  min-height: 60px;
  display: flex;
  align-items: center;
  padding-top: 12px;
  padding-bottom: 10px;
  }
</style>