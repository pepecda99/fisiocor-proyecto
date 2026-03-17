import {Router} from 'express'
import {getReportsByPatientId, addReport, getReport, getAntecedentes} from '../controllers/report.controllers.js';
const router=Router();

router.post('/generate-pdf', addReport)
router.get('/:id', getReportsByPatientId);
router.get('/download/:reportId', getReport);
router.get('/antecedentes/:patientId', getAntecedentes)


export {router as routesReport}