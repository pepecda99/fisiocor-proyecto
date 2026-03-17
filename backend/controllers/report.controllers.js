
import { pool } from '../db.js';
import PDFDocument from 'pdfkit';
import path from 'path';
import {sendMail} from "../mailer.js";

export const getReportsByPatientId = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query("SELECT * FROM reports WHERE patient_id=? ORDER BY creation_date DESC", [id]);
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ message: "Error al obtener los reportes", error: error.message });
    }
};
export const getAntecedentes = async(req,res) =>{
    try{
        const {patientId} = req.params
        const [result] = await pool.query(`SELECT id, antecedentes FROM reports WHERE patient_id = ? ORDER BY id DESC LIMIT 1`,[patientId])
        if (result.length === 0 ){
            return res.status(200).json({ antecedentes: "" });
        }
        return res.status(200).json({antecedentes: result[0].antecedentes })
    }catch(error){
        return res.status(500).json({ message: "Error al obtener los antecedentes", error: error.message });
    }
};
export const getReport = async (req,res) =>{
    try{
        const {reportId} = req.params;
        const [result] = await pool.query(
            `SELECT r.*,
             CONCAT(p.first_name, ' ', p.last_name) AS patientName,
             CONCAT(f.first_name, ' ', f.last_name) AS physioName,
             physio.code as physioCode
             FROM reports r
             JOIN users p ON r.patient_id = p.id
             JOIN users f ON r.physio_id = f.id
             JOIN physios physio on r.physio_id = physio.physio_id
             WHERE r.id = ?`, [reportId]
        );
        if (result.length === 0) return res.status(404).send("Informe no encontrado");

        generatePDFStructure(res, result[0]);

    }catch(error){
        return res.status(500).json({ message: "Error al obtener los reportes", error: error.message });
    }
}

export const addReport = async (req, res) => {

    const {session_id, patient_id, physio_id, patientName, physioName, motivo, antecedentes, otros, valoracion, diagnostico, tratamiento, evolucion, physioCode} = req.body;

    try {
        const title = `Informe: ${patientName} ${diagnostico.substring(0,50)}`
        await pool.query(
            `INSERT INTO reports
            (session_id, patient_id, physio_id, title, motivo, antecedentes, otros, valoracion, diagnostico, tratamiento, evolucion)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                session_id,
                patient_id,
                physio_id,
                title,
                motivo,
                antecedentes,
                otros,
                valoracion,
                diagnostico,
                tratamiento,
                evolucion
            ])
        generatePDFStructure(res, req.body);
        const [patientResult] = await pool.query('SELECT * FROM users WHERE id = ?', [patient_id]);
        const patient_email = patientResult[0].email;
        const patient_username= patientResult[0].username
        const mailBody = `
            <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px; color: #333;">
                <h2 style="color: #409EFF;">¡Hola, ${patient_username}!</h2>
                <p>Le informamos que su fisioterapeuta ha publicado un <strong>nuevo informe de sesión</strong> en su historial clínico.</p>

                <p>Puede consultar los detalles, recomendaciones y la evolución de su tratamiento accediendo a su área privada en nuestra plataforma.</p>

                <div style="text-align: center; margin: 30px 0;">
                    <a href="http://localhost:5173/home"
                    style="background-color: #409EFF; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                    Ver mi informe de sesión
                    </a>
                </div>

                <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                        <td>
                            <p style="margin-bottom: 5px;">Gracias por confiar en nosotros para su recuperación.</p>
                            <p style="margin: 0;">Atentamente,<br><strong>El equipo de FisioCor</strong></p>
                        </td>
                        <td style="text-align: right; vertical-align: bottom; width: 150px;">
                            <img src="cid:logoFisioCor" alt="Logo FisioCor" style="width: 150px; display: block;">
                        </td>
                    </tr>
                </table>
            </div>
            `;

        await sendMail(patient_email, 'Nuevo informe de sesión',mailBody);

    } catch (error) {
        console.error("Error PDFKit:", error);
        if (!res.headersSent) {
            res.status(500).json({ message: "Error generando PDF", error: error.message});
        }
    }
};

const generatePDFStructure = (res, data) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Informe_${data.patientName.replace(/\s+/g, '_')}.pdf`);
    doc.pipe(res);

    const logoPath = path.join(process.cwd(), 'public/images/logo.png');

    try {
        doc.image(logoPath, 50, 45, { width: 60 }); 
    } catch (error) {
        console.error("No se pudo cargar el logo en el PDF:", error);
    }


    doc.fillColor('#094293').fontSize(22).font('Helvetica-Bold').text('FISIOCOR', 120, 55);

    doc.fillColor('#666666').fontSize(10).font('Helvetica')
       .text(`Fecha de emisión: ${new Date().toLocaleDateString('es-ES')}`, 50, 50, { align: 'right' });
    doc.text('Clínica de Fisioterapia Avanzada', { align: 'right' });

    doc.moveDown(1.5);

    doc.rect(50, 110, 500, 1.5).fill('#094293');
    doc.moveDown(3);

    doc.fillColor('#094293').fontSize(18).text('INFORME CLÍNICO DE FISIOTERAPIA', { align: 'center', charSpacing: 1 });
    doc.moveDown(2);

    const drawSection = (label, content, isInline = false) => {
        if (!content || String(content).trim() === '') return;

        doc.fillColor('#094293').fontSize(11).font('Helvetica-Bold').text(label, { continued: isInline });
        if (!isInline) doc.moveDown(0.2);

        doc.fillColor('#333333').fontSize(11).font('Helvetica').text(content);
        doc.moveDown(1.2);
    };

    drawSection('PACIENTE: ', data.patientName, true);
    drawSection('FISIOTERAPEUTA: ', data.physioName, true);

    doc.rect(50, doc.y, 500, 0.5).fill('#eeeeee');
    doc.moveDown(1.5);

    drawSection('MOTIVO DE CONSULTA', data.motivo);
    drawSection('ANTECEDENTES PERSONALES', data.antecedentes);
    drawSection('OTROS DATOS DE INTERÉS', data.otros);

    if (data.valoracion || data.diagnostico) {
        doc.moveDown(0.5);
        doc.fillColor('#094293').fontSize(13).text('VALORACIÓN Y DIAGNÓSTICO', { underline: true });
        doc.moveDown(0.8);
    }

    drawSection('VALORACIÓN CLÍNICA', data.valoracion);
    drawSection('DIAGNÓSTICO', data.diagnostico);
    drawSection('TRATAMIENTO REALIZADO', data.tratamiento);
    drawSection('EVOLUCIÓN', data.evolucion);

    if (doc.y > 650) doc.addPage();
    doc.moveDown(4);
    const signatureY = doc.y;
    doc.strokeColor('#cccccc').lineWidth(0.5).moveTo(150, signatureY).lineTo(450, signatureY).stroke();

    doc.moveDown(0.5);
    doc.fillColor('#333333').fontSize(10).text(`Fdo: ${data.physioName}`, { align: 'center' });

    const colegiadoTexto = data.physioCode
        ? `Fisioterapeuta Colegiado Nº: ${data.physioCode}`
        : 'Fisioterapeuta Colegiado';

    doc.text(colegiadoTexto, { align: 'center' });

    doc.end();
};