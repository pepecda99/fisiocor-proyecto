import { Router } from 'express';
import { login, register, verifyUser, sendVerifiyngMail } from '../controllers/auth.controllers.js';

const router=Router();

router.post('/login', login);
router.post('/register', register);
router.put('/verify/:id',verifyUser);
router.get('/verify-mail/:id',sendVerifiyngMail);

export {router as routesAuth}