<template>
  <div class="wraper">
  <div class="login-container">
    <h2 class="title">Iniciar Sesión</h2>
    <form @submit.prevent="handleLogin">
      <div class="input-container">
        <label>Usuario:</label>
        <input v-model="form.username" type="text" placeholder="Tu usuario" required />
      </div>

      <div class="input-container">
        <label>Contraseña:</label>
        <input v-model="form.password" type="password" placeholder="********" required />
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Cargando...' : 'Entrar' }}
      </button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import axios from 'axios';

const auth = useAuthStore();
const router = useRouter();

const form = reactive({
  username: '',
  password: ''
});

const loading = ref(false);
const error = ref(null);

const handleLogin = async () => {
  console.log("¿Qué es useAuthStore?", useAuthStore);
  console.log("¿Qué hay en auth?", auth);

  // Si esto sale undefined, la tienda no está cargando las acciones
  console.log("Función login:", auth.login);

  if (typeof auth.login !== 'function') {
      error.value = "Error crítico: La tienda no reconoce la función login";
      return;
  }
  try {
    const response = await axios.post('https://fisiocor-proyecto.onrender.com/api/login', form)

    auth.login(response.data.user, response.data.token)
    router.push('/home')

  } catch (err) {
    console.error(err);
    error.value = err.response?.data?.message || 'Error al conectar con el servidor';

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
  width: 300px;
  margin: 50px auto;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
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
button {
  width: 100%;
  padding: 10px;
  background-color: #21BCFF;
  color: white;
  border: none;
  cursor: pointer;
  border-radius: 4px;
}
button:hover{
  background-color:#1884b3 ;
}

button:disabled {
  background-color: #ccc;
}

.link-container{
  display:flex;
  justify-content: space-around;
  width: 100%;
  margin-top: 20px;
  border-top: solid 1px #ccc;
  padding-top: 10px;
}
</style>