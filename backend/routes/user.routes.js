import {Router} from 'express';
import {getAllUsers, getUser, deleteUser, updateUser, updatePass, getFilteredUsers, getUserByRole,updateAvatar, getPhysioCode, updatePhysioCode, deletePhysio} from '../controllers/users.controllers.js'

const router = Router();

router.get('/', getAllUsers);
router.get('/search', getFilteredUsers);
router.get('/:role', getUserByRole);
router.get('/:id', getUser);
router.get('/physios/:id', getPhysioCode);
router.delete('/:id', deleteUser);
router.put('/:id', updateUser);
router.put('/physios/:id',updatePhysioCode);
router.delete('/physios/:id',deletePhysio);
router.put('/update-password/:id', updatePass);
router.post('/upload-avatar/:id', updateAvatar);

export {router as routesUsers}