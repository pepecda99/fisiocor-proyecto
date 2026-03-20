import BodyComponent from '@/components/BodyComponent.vue'
import HomeComponent from '@/components/HomeComponent.vue'
import LoginComponent from '@/components/LoginComponent.vue'
import RegisterComponent from '@/components/RegisterComponent.vue'
import UserProfile from '@/components/UserProfile.vue'
import SessionProfile from '@/components/SessionProfile.vue'
import VerifyAccount from '@/components/VerifyAccount.vue'
import SendVerifyingMail from '@/components/SendVerifyingMail.vue'
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import CreditosComponent from '@/components/CreditosComponent.vue'
import NotFound from '@/components/NotFound.vue'
import SobreNosotros from '@/components/SobreNosotros.vue'

const router = createRouter({
    history: createWebHistory('/alumnado/curso2425/DAW/daw2425a04/'),
    routes: [
        {
            path: '/',
            name: 'landing',
            component: BodyComponent
        },
        {
            path: '/login',
            name: 'login',
            component: LoginComponent
        },
        {
            path: '/register',
            name: 'register',
            component: RegisterComponent
        },
        {
            path: '/credits',
            name: 'credits',
            component: CreditosComponent
        },
        {
            path: '/help',
            name: 'tutorial',
            component: SobreNosotros
        },
        {
            path: '/home',
            name: 'homePage',
            component: HomeComponent,
            meta: { requiresAuth:true }
        },
        {
            path: '/profile',
            name: 'myProfile',
            component: UserProfile,
            meta: { requiresAuth:true}
        },
        {
            path: `/users/:id`,
            name: 'userProfile',
            component: UserProfile,
            meta: {requiresAuth:true}
        },
        {
            path: `/sessions/:id`,
            name: 'sessionProfile',
            component: SessionProfile,
            meta: {requiresAuth:true}
        },
        {
            path: '/verify/:id',
            name: 'verify-account',
            component: VerifyAccount,
            meta: {requiresAuth: true}
        },
        {
            path: '/needVerify/:id',
            name: 'verify-mail',
            component: SendVerifyingMail,
            meta: {requiresAuth: true}
        },
        {
            path: '/:pathMatch(.*)*',
            name: 'NotFound',
            component: NotFound
        }


    ]
})
router.beforeEach((to, from, next) => {
    const auth = useAuthStore()

    if (to.meta.requiresAuth) {

        if (!auth.isLoggedIn) {
            return next({ name: 'login' })
        }

        if (auth.user.is_verified == 0 && to.name !== 'verify-mail' && to.name !== 'verify-account') {
            return next({
                name: 'verify-mail',
                params: { id: auth.user.id }
            })
        }
        next()
    } else {

        if (auth.isLoggedIn && auth.user.is_verified != 1 && (to.name === 'login' || to.name === 'register')) {
        return next({ name: 'verify-mail', params: { id: auth.user.id } });
        }

        if (auth.isLoggedIn && auth.user.is_verified == 1 && (to.name === 'login' || to.name === 'register')) {
            return next({ name: 'homePage' });
        }
        next();
        }
})
export default router