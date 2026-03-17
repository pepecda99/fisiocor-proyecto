import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {

    const getSavedUser = () => {
        const saved = localStorage.getItem('user');
        if (!saved || saved === "undefined") return null;
        try {
            return JSON.parse(saved);
        } catch (e) {
            console.error("Error parseando el usuario del localStorage:", e);
            return null;
        }
    };
    const getSavedLang = () => {
        return localStorage.getItem('user-lang') || 'es';
    };

    const user = ref(getSavedUser());
    const token = ref(localStorage.getItem('token') || null);
    const lang = ref(getSavedLang());

    const isLoggedIn = computed(() => !!user.value);

    const userRole = computed(() => user.value ? user.value.role : null);

    function login(userData, tokenValue) {
        user.value = userData;
        token.value = tokenValue;
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', tokenValue);
    }
    function updateUserImage(newImageName) {
        if (user.value) {
            user.value.image = newImageName;
            localStorage.setItem('user', JSON.stringify(user.value));
        }
    }

    function logout() {
        user.value = null;
        token.value = null;
        localStorage.removeItem('user');
        localStorage.removeItem('token');
    }
    function confirmVerification() {
    if (user.value) {
        user.value.is_verified = 1;
        localStorage.setItem('user', JSON.stringify(user.value));
        }
    }
    function updateUserData(newData) {
    if (user.value) {
        user.value = { ...user.value, ...newData };
        localStorage.setItem('user', JSON.stringify(user.value));
    }
}
function setLanguage(newLang) {
        lang.value = newLang;
        localStorage.setItem('user-lang', newLang);
    }


    return { user, token, lang, isLoggedIn, userRole, login, logout , updateUserImage, confirmVerification, updateUserData, setLanguage,};
})