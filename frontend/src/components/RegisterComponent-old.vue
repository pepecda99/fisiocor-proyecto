<template>
  <div class="wraper">
  <div class="login-container">
    <h2 class="title">Crear Cuenta</h2>
    <form @submit.prevent="handleRegister">
      <div class="inputs">

          <div class="input-container">
              <label>Nombre</label>
              <input  v-model="form.first_name" type="text" placeholder="Jose" required />
          </div>
          <div class="input-container">
              <label>Apellidos</label>
              <input v-model="form.last_name" type="text" placeholder="López Pérez" required />
          </div>
          <div class="input-container">
            <label>Correo electrónico:</label>
            <input v-model="form.email" type="text" placeholder="ejemplo@gmail.com" required />
          </div>
          <div class="input-container">
            <label>Usuario:</label>
            <input v-model="form.username" type="text" placeholder="Tu usuario" required />
          </div>

          <div class="input-container">
            <label>Contraseña:</label>
            <input v-model.trim="form.password" type="password" placeholder="********" required />
          </div>

          <div class="input-container">
            <label>Repita contraseña:</label>
            <input v-model.trim="form.repeatPass" type="password" placeholder="********" required />
          </div>
        </div>
        <div class="terms-cond">
          <div>
            <input type="checkbox"/> He leido y acepto los términos y condiciones
          </div>
        </div>

      <button class="submit" type="submit" :disabled="loading">
        {{ loading ? 'Cargando...' : 'Crear Cuenta' }}
      </button>
      <div class="link-container">
        <router-link to="/">Volver</router-link>
      </div>
    </form>

  </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/auth';
import axios from 'axios';

const auth = useAuthStore()
const router = useRouter();

const form = reactive({
  first_name: '',
  last_name: '',
  email: '',
  username: '',
  password: '',
  repeatPass: ''
});

const loading = ref(false);
const error = ref(null);

const handleRegister = async () => {
// 1. Limpiar errores previos
  error.value = null;

  // 2. LOG para ver qué tiene Vue en ese momento
  console.log("Password:", form.password);
  console.log("Repeat:", form.repeatPass);

  // 3. Validación local rápida
  if (form.password !== form.repeatPass) {
    error.value = "Las contraseñas no coinciden (Error en el Frontend)";
    return; // Detenemos la ejecución aquí
  }

  loading.value = true;
  // ... resto del código axios

  try {
    const response = await axios.post('https://fisiocor-proyecto.onrender.com/api/register', form)

    auth.login(response.data.user, response.data.token);
    alert("¡Cuenta creada con éxito!");
    console.log(response.data.user);
    router.push('/home')

  } catch (err) {
    error.value = err.response?.data?.message || 'Error al conectar con el servidor';
    console.error(err);

  } finally {
    loading.value = false;
  }
};

</script>

<style lang="scss" scoped>

  .wraper{
    display:flex;
    justify-content: center;
    align-items: center;
    min-height: 80vh;
    width: 100%;
  }

.login-container {
  min-width: 500px;
  margin: 50px auto;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;

}
.login-container form .inputs{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.terms-cond{
  display: flex;
  flex-direction: row;
  justify-content: flex-start; /* inicio horizontal */
  align-items: center;         /* centra checkbox y texto */
  gap: 0;                      /* sin separación */
  margin: 0;                   /* elimina margen */
  padding: 0;
}
.terms-cond div{
  display: flex;
  justify-content: start;
  align-items: center;
  gap: 0px
}
.title{
  margin-bottom:15px;
}
.error {
  color: red;
   margin-top: 10px;
  }
form div {
  margin-bottom: 15px;
}
.input-container{
  display:flex;
  flex-direction: column;
  gap:10px
}
input {
  width: 100%;
  padding: 8px;
  border: solid 1px #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}
.submit {
  padding: 10px 20px;
  background-color: #21BCFF;
  color: white;
  border: none;
  cursor: pointer;
  border-radius: 4px;
}
.submit:hover{
  background-color:#1884b3 ;
}

button:disabled {
  background-color: #ccc;
}

.link-container{
  display:flex;
  justify-content: start;
  width: 100%;
  margin-top: 20px;
  border-top: solid 1px #ccc;
  padding-top: 10px;
}
</style>