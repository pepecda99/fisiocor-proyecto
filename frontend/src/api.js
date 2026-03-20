import axios from 'axios';
const api = axios.create({
  baseURL: 'https://fisiocor-proyecto.onrender.com/api',
  withCredentials: true
});
export default api;