import {Router} from 'express';
import {getByUser, getAllSessions, getAgenda, getSessionById, deleteSession, getAvailability, addSession, updateSessionState, cancelSession} from '../controllers/session.controllers.js';

const router=Router();
router.get('/availability', getAvailability);
router.get('/getByUser/:patient_id', getByUser);
router.get('/getAgenda/:physioId', getAgenda);
router.post('/',addSession);
router.get('/',getAllSessions);
router.get('/:id', getSessionById);
router.put('/change-state/:id', updateSessionState);
router.put('/cancel-session/:id', cancelSession);
router.delete('/:id', deleteSession);

export {router as routesSession}