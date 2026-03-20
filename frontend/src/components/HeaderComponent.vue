<template>
    <div class="container">
        <div class="top-bar">
            <ul class="top-bar-contact">
                <li><i class="fa-solid fa-envelope"><a href="mailto:#"></a></i></li>
                <li><i class="fa-solid fa-phone"><a href="tel:+34678990044"></a></i></li>
            </ul>
        </div>
        <div class="header">
            <div class="logo-wrapper">
                <el-image class="main-logo " ref="logoImage" src="./images/logo.svg"/>
                <h1 id="logo">FisioCor</h1>
            </div>
            <div class="burger-menu">
                <button id="burger-icon" @click="toggleMenu"><i class="fa-solid fa-bars"></i></button>
            </div>
            <div class="menu">
                <ul class="menu-items">
                    <li><router-link to="/">{{ $t('nav.inicio') }}</router-link></li>
                    <li><a href="#">{{ $t('nav.sobre_nosotros') }}</a></li>
                    <li><a href="#">{{ $t('nav.tratamientos') }}</a></li>
                    <li class="user-menu-container">
                        <button @click="toggleExtraMenu" class="extra-btn">
                            {{ $t('nav.extra') }}
                            <i class="fa-solid fa-caret-down"></i>
                        </button>
                        <ul v-if="extraMenuOpen" class="user-dropdown">
                            <li><router-link to="/help">{{ $t('nav.help') }}</router-link></li>
                            <li><router-link to="/credits">{{ $t('nav.about_author') }}.</router-link></li>
                        </ul>
                    </li>
                    <li><el-divider content-position="center" direction="vertical" /></li>

                    <li v-if="!auth.isLoggedIn">
                        <div class="button-row">
                        <router-link to="/home">
                            <button id="area-privada">{{ $t('nav.area_privada') }}</button>
                        </router-link>
                        <div class="language-toggle" @click="toggleLanguage" :title="$i18n.locale === 'es' ? 'Switch to English' : 'Cambiar a Español'">
                            <div class="toggle-track">
                                <span class="flag-placeholder es">
                                    <el-avatar :size="20" src="./images/flags/spain.svg" />
                                </span>
                                <span class="flag-placeholder en">
                                    <el-avatar :size="20" src="./images/flags/uk.svg" />
                                </span>

                                <div class="toggle-handle" :class="{ 'is-en': $i18n.locale === 'en' }">
                                    <el-avatar :size="24" :src="$i18n.locale === 'es' ? './images/flags/spain.svg' : './images/flags/uk.svg'" />
                                </div>
                            </div>
                        </div>
                        </div>
                    </li>
                    <li v-else class="user-menu-container">
                        <button @click="toggleUserMenu" class="user-name-btn">
                            <el-avatar shape="circle" :size="40" :src="auth.user.image ? `https://fisiocor-proyecto.onrender.com/api/uploads/profile-pic/${auth.user.image}?t=${Date.now()}` : '/profile-pic/default-icon.png'" /> 
                            <i class="fa-solid fa-caret-down"></i>
                        </button>
                        <ul v-if="userMenuOpen" class="user-dropdown">
                            <li id="username-title"><h3>{{ auth.user.username }}</h3></li>
                            <li><router-link to="/home">{{ $t('nav.area_privada') }}</router-link></li>
                            <li><router-link to="/profile">{{ $t('nav.consultar_perfil') }}</router-link></li>
                            <li><button @click="handleLogout" class="btn-logout-inline">{{ $t('nav.cerrar_sesion') }}</button></li>
                            <div class="language-toggle" style="padding-left: 15px;" @click="toggleLanguage" :title="$i18n.locale === 'es' ? 'Switch to English' : 'Cambiar a Español'">
                            <div class="toggle-track">
                                <span class="flag-placeholder es">
                                    <el-avatar :size="20" src="/images/flags/spain.svg" />
                                </span>
                                <span class="flag-placeholder en">
                                    <el-avatar :size="20" src="/images/flags/uk.svg" />
                                </span>

                                <div class="toggle-handle" :class="{ 'is-en': $i18n.locale === 'en' }">
                                    <el-avatar :size="24" :src="$i18n.locale === 'es' ? '/images/flags/spain.svg' : '/images/flags/uk.svg'" />
                                </div>
                            </div>
                            </div>
                        </ul>
                    </li>
                </ul>
            </div>
        </div>
        <div class="desplegable" v-show="isOpen">
            <ul class="desplegable-list">
                <li><a href="#">{{ $t('nav.inicio') }}</a></li>
                <li><a href="#">{{ $t('nav.sobre_nosotros') }}</a></li>
                <li><a href="#">{{ $t('nav.tratamientos') }}</a></li>
                <li><router-link to="/help">{{ $t('nav.help') }}</router-link></li>
                <li><router-link to="/credits">{{ $t('nav.about_author') }}</router-link></li>
                <li id="desplegable-area-privada">
                    <router-link to="/home">{{ $t('nav.area_privada') }}</router-link>
                </li>
                <div class="button-row">
                    <button v-if="auth.isLoggedIn" @click="handleLogout" class="btn-logout">{{ $t('nav.cerrar_sesion') }}</button>
                    <div class="language-toggle" @click="toggleLanguage" :title="$i18n.locale === 'es' ? 'Switch to English' : 'Cambiar a Español'">
                            <div class="toggle-track">
                                <span class="flag-placeholder es">
                                    <el-avatar :size="20" src="/images/flags/spain.svg" />
                                </span>
                                <span class="flag-placeholder en">
                                    <el-avatar :size="20" src="/images/flags/uk.svg" />
                                </span>

                                <div class="toggle-handle" :class="{ 'is-en': $i18n.locale === 'en' }">
                                    <el-avatar :size="24" :src="$i18n.locale === 'es' ? '/images/flags/spain.svg' : '/images/flags/uk.svg'" />
                                </div>
                            </div>
                        </div>
                </div>

            </ul>
        </div>
    </div>
</template>
<script>
import { ref , watch} from 'vue'
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'vue-router';

import { useI18n } from 'vue-i18n';




export default {
  setup() {
    const auth = useAuthStore();
    const router = useRouter();
    const { locale } = useI18n();

    const isOpen = ref(false);
    const userMenuOpen = ref(false);
    const extraMenuOpen = ref(false)

    locale.value = auth.lang;

    const toggleExtraMenu = () => {
        extraMenuOpen.value = !extraMenuOpen.value;
        if (extraMenuOpen.value) userMenuOpen.value = false;
    };

    const toggleMenu = () => {
        isOpen.value = !isOpen.value;
    };

    const toggleUserMenu = () => {
        userMenuOpen.value = !userMenuOpen.value;
    };

    const handleLogout = () => {
        auth.logout();
        userMenuOpen.value = false;
        router.push('/');
    };
    const toggleLanguage = () => {
        const newLang = auth.lang === 'es' ? 'en' : 'es';
        auth.setLanguage(newLang);
        locale.value = newLang;
    };
    watch(() => auth.lang, (newVal) => {
        locale.value = newVal;
    });

    return {
        auth,
        isOpen,
        userMenuOpen,
        extraMenuOpen,
        toggleExtraMenu,
        toggleMenu,
        toggleUserMenu,
        handleLogout,
        toggleLanguage,
        locale
    };
  }
}
</script>
<style lang="scss" scoped>
    .top-bar{
        display:none;
        @media (min-width:768px){
            display: flex;
            padding: 7px 15px;
            height:50px;
            justify-content: end;
        }
    }
    .top-bar-contact{
        display:flex;
        align-items: center;
        justify-content: center;
        list-style: none;
        padding: 0px 10px;
        gap:10px;
    }
    .top-bar-contact li{
        padding:5px;
        border: solid 1px #333;
        border-radius: 100%;
        cursor:pointer
    }
    .top-bar-contact li:hover{
        background-color: #333;
        color: white;
    }
    .header{
        background-color: #21BCFF;
        display: flex;
        justify-content: space-around;
        padding: 10px;
        @media (min-width: 768px){
            justify-content: space-between;
        }
    }
    .burger-menu{
        display:flex;
        align-items: center;
        @media (min-width: 768px){
            display: none;
        }
    }
    .burger-menu button{
        background-color: transparent;
        border: none;
        font-size: 2em;
    }
    .menu {
        display: none;
         @media (min-width: 768px){
            display: flex;
            align-items: center;
        }
    }
    .menu-items{
        display: flex;
        gap: 30px;
    }
    .menu-items li{
        display: block;
        list-style: none;
    }
    .menu-items li a{
        text-decoration: none;
        background-color: transparent;
        color: #333;
        font-size: 1.2em;
    }
    .menu-items li:not(:has(#area-privada)) > a:hover {
        color: orangered;
        border-bottom: solid 2px orangered;
    }
    #area-privada {
        padding: 10px 20px;
        border: none;
        background-color: aliceblue;
        color: black;
        border-radius: 5px;
    }
    #area-privada:hover{
        background-color: #333;
        a{
            color: white;
        }
    }
    .desplegable{
        padding-top: 10px;
        @media (min-width: 768px) {
            display: none;
        }
    }
    .desplegable-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    }
    .desplegable-list li{
        padding: 10px 0px;
        border-top: solid 1px #eeeeee;
        display:flex;
        align-items: center;
        font-size: 1.2em;
        font-weight: bold;
    }
    .desplegable-list li:hover{
        background-color: #eeeeee;
    }
    .desplegable-list a{
        color:#333;
        text-decoration: none;

    }
    .btn-logout{
        padding: 10px 20px;
        border: none;
        background-color: white;
        color: black;
        border-radius: 5px;
    }
    .btn-logout:hover{
        background-color: #333;
        color:#eeeeee
    }
    .user-menu-container {
    position: relative;
}

.user-name-btn {
    background: none;
    border: none;
    font-size: 1.2em;
    cursor: pointer;
    color: #333;
    display: flex;
    align-items: center;
    gap: 5px;

    &:hover {
        color: orangered;
    }
}

.user-dropdown {
    position: absolute;
    top: 100%;
    right: 0;
    background-color: white;
    border: 1px solid #eee;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    list-style: none;
    padding: 10px 0;
    min-width: 150px;
    z-index: 100;

    li {
        padding: 0 !important;

        a, .btn-logout-inline {
            display: block;
            width: 100%;
            padding: 10px 15px;
            text-align: left;
            text-decoration: none;
            color: #333;
            font-size: 0.9em;
            background: none;
            border: none;
            cursor: pointer;

            &:hover {
                background-color: #f5f5f5;
                color: orangered;
            }
        }
    }
}

#username-title {
    margin-left: 12px;
    margin-bottom: 8px;
    padding: 8px 15px;
    display: flex;
    align-items: center;
    border-radius: 4px;
    width: fit-content;
}
#username-title h3 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 500;
}

.language-toggle {
    cursor: pointer;
    display: inline-block;
    padding: 5px;

    .toggle-track {
        position: relative;
        width: 60px;
        height: 30px;
        background-color: #ddd;
        border-radius: 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 5px;
        border: 1px solid #ddd;
        transition: background 0.3s;
    }

    .flag-placeholder {
        display: flex;
        align-items: center;
        opacity: 0.2;
    }

    .toggle-handle {
        position: absolute;
        left: 3px;
        top: 2px;
        width: 26px;
        height: 26px;
        transition: transform 0.3s ease;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;

        &.is-en {
            transform: translateX(28px);
        }

        .el-avatar {
            border: 1px solid #fff;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
    }
}
.button-row{
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
}
.logo-wrapper {
    display: flex;
    align-items: center;

}

.main-logo {
    width: 70px;
    height: auto;
    display: block;
    color:#2c3e50;
}

#logo {
    font-size: 1.5rem;
    margin: 0;
    display: flex;
    align-items: center;
    font-weight: 500;
}

.extra-btn {
    background: none;
    border: none;
    font-size: 1.2em;
    font-family: inherit; // Para que herede la fuente del resto
    cursor: pointer;
    color: #333;
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 0; // Para alinear con los links

    &:hover {
        color: orangered;
        border-bottom: solid 2px orangered;
    }
}


.extra-dropdown {
    position: absolute;
    top: 130%;
    right: 0;
    background-color: white;
    border: 1px solid #eee;
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    list-style: none;
    padding: 8px 0;
    min-width: 160px;
    z-index: 100;


    &::before {
        content: '';
        position: absolute;
        top: -6px;
        right: 15px;
        width: 10px;
        height: 10px;
        background: white;
        transform: rotate(45deg);
        border-left: 1px solid #eee;
        border-top: 1px solid #eee;
    }

    li {
        padding: 0 !important;
        border: none !important; // Quitamos bordes que puedan venir del desplegable móvil

        a, button, div {
            display: block;
            width: 100%;
            padding: 10px 20px;
            text-align: left;
            text-decoration: none;
            color: #333;
            font-size: 0.95em;
            background: none;
            border: none;
            cursor: pointer;
            transition: all 0.2s ease;

            &:hover {
                background-color: #fff5f0; // Un tono muy suave de naranja de fondo
                color: orangered;
                padding-left: 25px; // Efecto de desplazamiento suave
            }
        }
    }
}
</style>