<template>
    <div v-if="session" class="session-data">
            <h1>Ver datos de la solicitud</h1>
        <div class="data">
            <div class="label">
                <h2>Nombre del solicitante:</h2>
                <h3>{{ session.patient_name }}</h3>
            </div>
            <div class="label">
                <h2>Nombre del Fisioterapeuta:</h2>
                <h3>{{ session.physio_name }}</h3>
            </div>
            <div class="label">
                <h2>Fecha de sesión:</h2>
                <h3>{{ formatDate(session.start_date) }}</h3>
            </div>
            <div class="label">
                <h2>Tipo de sesion:</h2>
                <h3>{{ getSessionType(session.start_date, session.end_date) }}</h3>
            </div>
            <div v-if="session.description" class="label">
                <h2>Comentarios</h2>
                <h3>{{ session.description }}</h3>
            </div>
            <div class="label">
                <h2>Estado de la solicitud:</h2>
                <h3 v-if="session.state != 'pending'">{{ getSessionState(session.state) }} por {{ session.admin_name }}</h3>
                <div v-else>
                    <h3>{{getSessionState(session.state)}}</h3>
                    <div class="btn-row">
                        <el-button type="success" @click="handleApprove(session.id,'approved')">Aprobar</el-button>
                        <el-button type="danger" @click="handleApprove(session.id,'rejected')">Rechazar</el-button>
                    </div>

                </div>
            </div>
        </div>
    </div>
    <el-button type="warning" @click="goBack()">Volver</el-button>
</template>
<script setup>
    import axios from 'axios';
    import { onMounted, ref } from 'vue';
    import {useRoute, useRouter} from 'vue-router';
    import { ElMessage, ElMessageBox } from 'element-plus';
    const ruta = useRoute();
    const router = useRouter()

    const session = ref(null);
    const start_date = ref(null)
    const sessionId = ruta.params.id

    const getSession = async (id) =>{
        try {
            const response = await axios.get(`https://fisiocor-proyecto.onrender.com/api/sessions/${id}`);
            session.value = response.data;
            start_date.value = session.value.start_date
            console.log(response.data)

        } catch (error){
            console.log("Error al obtener la sesion: ", error.message)
        }
    }
    const formatDate= (date)=>{
        return new Date(date).toLocaleString('es-ES',{ day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    }
    const getSessionType = (start_date, end_date) =>{
        const start = new Date(start_date);
        const end = new Date(end_date);
        const diffMinutes = Math.round((end - start) / (1000 * 60));

        if (diffMinutes <= 30) {
            return "Económica (30min)";
        } else if (diffMinutes <= 60) {
            return "Completa (60min)";
        } else {
            return `Especial (${diffMinutes} min)`;
        }
    }
    const getSessionState = (state) =>{
        if (state === 'pending'){
            return 'Pendiente de aprobación'
        } else if( state === 'approved'){
            return 'Aceptada'
        }else if( state === 'rejected'){
            return 'Rechazada'
        }
    }
    const goBack =()=>{
        router.push('/home');
    }

    const handleApprove= async(sessionId, state)=>{
        const id = sessionId
        try{
            const isApproving = state === 'approved';
            await ElMessageBox.confirm(
                isApproving ? '¿Desea aprobar esta solicitud?' : '¿Desea rechazar esta solicitud?',
                'Advertencia',
                {
                    confirmButtonText: isApproving ? 'Aprobar solicitud' : 'Rechazar solicitud',
                    cancelButtonText: 'Cancelar',
                    type: isApproving ? 'success' : 'error',
                }
            );
            await axios.put(`https://fisiocor-proyecto.onrender.com/api/sessions/change-state/${id}`, { state: state })
            isApproving ? ElMessage.success('Sesion aprobada correctamente') : ElMessage.success('Sesion rechazada correctamente')
            getSession(id)
        }catch (error){
            console.log(error)
        }
    }

onMounted(() => {
    getSession(sessionId)

});

</script>
<style lang="css" scoped>

    .session-data{
        border: solid 2px #eee;
        margin: 50px;
        padding: 20px;
        border-radius: 15px;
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
</style>