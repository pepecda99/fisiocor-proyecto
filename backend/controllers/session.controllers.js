import { pool } from '../db.js'
import {sendMail} from "../mailer.js";

export const getByUser = async(req, res)=>{
    try{
        const {patient_id} = req.params
        const query = `SELECT
                        s.*,
                        CONCAT(u_patient.first_name, ' ', u_patient.last_name) AS patient_name,
                        CONCAT(u_physio.first_name, ' ', u_physio.last_name) AS physio_name,
                        CONCAT(u_admin.first_name, ' ', u_admin.last_name) AS admin_name
                    FROM sessions s
                    INNER JOIN users u_patient ON s.patient_id = u_patient.id
                    INNER JOIN users u_physio ON s.physio_id = u_physio.id
                    LEFT JOIN users u_admin ON s.admin_id = u_admin.id
                    WHERE s.patient_id = ?
                    AND s.state != 'rejected'
                    AND s.start_date > NOW()
                    ORDER BY s.start_date ASC`
        const [result] = await pool.query(query, [patient_id])
        res.status(200).json(result)

    }catch(error){
        console.log(error)
        return res.status(500).json({message: "Error al obtener las citas"})
    }
}

export const getAgenda = async(req,res) =>{
    try{
        const {physioId} = req.params
        const {date} = req.query
        const query = `SELECT
                        s.*,
                        CONCAT(u_patient.first_name, ' ', u_patient.last_name) AS patient_name
                    FROM sessions s
                    INNER JOIN users u_patient ON s.patient_id = u_patient.id
                    INNER JOIN users u_physio ON s.physio_id = u_physio.id
                    LEFT JOIN users u_admin ON s.admin_id = u_admin.id
                    WHERE s.physio_id = ?
                    AND s.state = 'approved'
                    AND DATE(s.start_date) = ?
                    ORDER BY s.start_date ASC`
        const [result] = await pool.query(query,[physioId, date])
        res.status(200).json(result)

    }catch(error) {
        console.log(error)
        return res.status(500).json({message: "Error al obtener la agenda", error: error.message})
    }
};

export const getAllSessions = async(req,res) => {
    try{
        const query =
            `SELECT
                s.*,
                CONCAT(u_patient.first_name, ' ', u_patient.last_name) AS patient_name,
                CONCAT(u_physio.first_name, ' ', u_physio.last_name) AS physio_name,
                CONCAT(u_admin.first_name, ' ', u_admin.last_name) AS admin_name
            FROM sessions s
            INNER JOIN users u_patient ON s.patient_id = u_patient.id
            INNER JOIN users u_physio ON s.physio_id = u_physio.id
            LEFT JOIN users u_admin ON s.admin_id = u_admin.id
            ORDER BY s.start_date ASC
        `;
        const [result] = await pool.query(query)
        res.status(200).json(result)
    } catch (error) {
        console.log(error)
        return res.status(500).json({message: "Error al obtener las citas"})
    }
}

export const getSessionById= async(req,res) => {
    const {id} =req.params
    try{
        const query =
            `SELECT
                s.*,
                CONCAT(u_patient.first_name, ' ', u_patient.last_name) AS patient_name,
                CONCAT(u_physio.first_name, ' ', u_physio.last_name) AS physio_name,
                CONCAT(u_admin.first_name, ' ', u_admin.last_name) AS admin_name
            FROM sessions s
            INNER JOIN users u_patient ON s.patient_id = u_patient.id
            INNER JOIN users u_physio ON s.physio_id = u_physio.id
            LEFT JOIN users u_admin ON s.admin_id = u_admin.id
            WHERE s.id = ?
        `;
        const [result] = await pool.query(query, [id])
        if (result.length === 0) {
            return res.status(404).json({ message: "Sesión no encontrada" });
        }
        res.status(200).json(result[0])
    } catch (error) {
        console.log(error)
        return res.status(500).json({message: "Error al obtener las citas"})
    }
}

export const deleteSession = async (req, res) => {
    try{
        const {id} =req.params
        const [result]=await pool.query("DELETE FROM sessions WHERE id=?", [id]);
        if (result.affectedRows==0){
            return res.status(400).json({
                message:'Esta sesion no existe'
            })
        }else{
            return res.status(200).json({
                message:'Sesion eliminada correctamente'
            })
        }

    }catch (error) {
        res.status(500).json({message: "Error en el servidor", error: error.message})
    }
}

export const getAvailability = async (req, res) => {
    const { date, duration } = req.query;
    try {
        const [physios] = await pool.query("SELECT id, first_name, last_name FROM users WHERE role = 'physio'");

        const querySessions = `
            SELECT physio_id, start_date, end_date
            FROM sessions
            WHERE DATE(start_date) = ? AND state != 'rejected'
        `;
        const [existingSessions] = await pool.query(querySessions, [date]);

        const startHour = 9;
        const endHour = 17;
        const interval = parseInt(duration);

        const result = physios.map(physio => {
            const slots = [];
            const physioSessions = existingSessions.filter(s => s.physio_id === physio.id);

            for (let hour = startHour; hour < endHour; hour++) {
                for (let min = 0; min < 60; min += interval) {
                    const timeString = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
                    const isOccupied = physioSessions.some(session => {
                        const sStart = new Date(session.start_date);
                        const sEnd = new Date(session.end_date);

                        const [slotH, slotM] = timeString.split(':').map(Number);
                        const slotTotalMinutes = (slotH * 60) + slotM;

                        const startTotalMinutes = (sStart.getHours() * 60) + sStart.getMinutes();
                        const endTotalMinutes = (sEnd.getHours() * 60) + sEnd.getMinutes();
                        return slotTotalMinutes >= startTotalMinutes && slotTotalMinutes < endTotalMinutes;
                    });

                    slots.push({
                        time: timeString,
                        occupied: isOccupied
                    });
                }
            }

            return {
                id: physio.id,
                name: physio.name,
                slots: slots
            };
        });

        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al calcular disponibilidad de citas" + error.message });
    }
};

export const addSession = async (req,res) => {
    try{
        const {physio_id,patient_id,admin_id,description,state,start_date,end_date} = req.body;
        const [result] = await pool.query("INSERT INTO `sessions`(`id`,`physio_id`,`patient_id`,`admin_id`,`description`,`state`,`start_date`,`end_date`) VALUES (null,?,?,?,?,?,?,?) "
            ,[physio_id,patient_id,admin_id,description,state,start_date,end_date]
        )

        const userQuery = "SELECT u.username, u.email FROM users u  where u.id = ?";
        const [rows] = await pool.query(userQuery, [patient_id]);
        if (rows.length > 0) {
            const userResult = rows[0];
            console.log(userResult);
            const userName = userResult.username;
            const userEmail = userResult.email;
            const userStartDate = formatSessionDate(start_date);

            let mail = ``;
            const logoSection = `
            <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                    <td style="vertical-align: bottom;">
                        <p style="margin-bottom: 5px;">Ante cualquier duda o incidencia, póngase en contacto con nosotros.</p>
                        <p style="margin: 0;">Atentamente,<br><strong>El equipo de FisioCor</strong></p>
                    </td>
                    <td style="text-align: right; vertical-align: bottom; width: 150px;">
                        <img src="cid:logoFisioCor" alt="Logo FisioCor" style="width: 150px; display: block;">
                    </td>
                </tr>
            </table>`;

            if (state === 'approved') {
                mail = `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px; color: #333;">
                    <h2 style="color: #409EFF;">¡Cita Confirmada!</h2>
                    <p>Buenos días, <strong>${userName}</strong>.</p>
                    <p>Nos ponemos en contacto con usted para informarle que se ha creado y confirmado una cita de manera manual para el día:</p>

                    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; text-align: center; margin: 20px 0; border: 1px dashed #409EFF;">
                        <span style="font-size: 18px; color: #409EFF; font-weight: bold;">${userStartDate}</span>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:5173/home"
                        style="background-color: #409EFF; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                        Ver mis citas
                        </a>
                    </div>
                    ${logoSection}
                </div>`;
            } else {
                mail = `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px; color: #333;">
                    <h2 style="color: #E6A23C;">Solicitud Recibida</h2>
                    <p>Buenos días, <strong>${userName}</strong>.</p>
                    <p>Le informamos que su solicitud de cita para el día <strong>${userStartDate}</strong> ha sido recibida correctamente.</p>

                    <p style="background-color: #fdf6ec; color: #e6a23c; padding: 10px; border-radius: 5px; border-left: 5px solid #e6a23c;">
                        <strong>Estado:</strong> Pendiente de aprobación. Le enviaremos una notificación en cuanto sea confirmada por nuestro equipo.
                    </p>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:5173/home"
                        style="background-color: #E6A23C; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                        Gestionar mis solicitudes
                        </a>
                    </div>
                    ${logoSection}
                </div>`;
            }

            await sendMail(userEmail, 'Estado de solicitud de cita',mail);
        }
        res.status(200).json({message: "Solicitud creada con éxito"})
    } catch (error){
        console.error(error);
        res.status(500).json({ message: "Error al insertar la sesion" });
    }
}

export const updateSessionState = async (req, res) => {
    const { id } = req.params;
    const { admin_id,state } = req.body;

    try {
        const query = "UPDATE sessions SET state = ?, admin_id = ?  WHERE id = ?";
        const [result] = await pool.query(query, [state,admin_id, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Sesión no encontrada" });
        }

        const userQuery = "SELECT u.username, u.email, s.start_date FROM sessions s join users u on (u.id = s.patient_id) where s.id = ?";
        const [rows] = await pool.query(userQuery, [id]);
        if (rows.length > 0) {
            const userResult = rows[0];
            console.log(userResult);
            const userName = userResult.username;
            const userEmail = userResult.email;
            const userStartDate = formatSessionDate(userResult.start_date);

            let mail = ``;
            const logoSection = `
                                <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                    <tr>
                                        <td style="vertical-align: bottom;">
                                            <p style="margin-bottom: 5px;">Ante cualquier incidencia, póngase en contacto con nosotros.</p>
                                            <p style="margin: 0;">Atentamente,<br><strong>El equipo de FisioCor</strong></p>
                                        </td>
                                        <td style="text-align: right; vertical-align: bottom; width: 150px;">
                                            <img src="cid:logoFisioCor" alt="Logo FisioCor" style="width: 150px; display: block;">
                                        </td>
                                    </tr>
                                </table>`;

            if (state === 'approved') {
                mail = `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px; color: #333;">
                    <h2 style="color: #67C23A;">¡Solicitud Aprobada!</h2>
                    <p>Buenos días, <strong>${userName}</strong>.</p>
                    <p>Nos ponemos en contacto con usted para informarle que su solicitud de cita ha sido <strong>aprobada</strong> correctamente para la siguiente fecha:</p>

                    <div style="background-color: #f0f9eb; padding: 15px; border-radius: 5px; text-align: center; margin: 20px 0; border: 1px solid #c2e7b0;">
                        <span style="font-size: 18px; color: #67C23A; font-weight: bold;">${userStartDate}</span>
                    </div>

                    <p>¡Le esperamos la fecha acordada!</p>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:5173/home"
                        style="background-color: #67C23A; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                        Ver detalles de mi cita
                        </a>
                    </div>
                    ${logoSection}
                </div>`;
            } else {
                mail = `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px; color: #333;">
                    <h2 style="color: #F56C6C;">Solicitud no aprobada</h2>
                    <p>Buenos días, <strong>${userName}</strong>.</p>
                    <p>Sentimos ponernos en contacto con usted para informarle que su solicitud de cita para el día <strong>${userStartDate}</strong> ha sido rechazada.</p>
                    <div style="background-color: #fef0f0; color: #f56c6c; padding: 15px; border-radius: 5px; border: 1px solid #fbc4c4; margin: 20px 0;">
                        <p style="margin: 0;">Lamentamos los inconvenientes. Le invitamos a solicitar una nueva fecha.</p>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:5173/home"
                        style="background-color: #F56C6C; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                        Solicitar otra fecha
                        </a>
                    </div>
                    ${logoSection}
                </div>`;
            }

            await sendMail(userEmail, 'Estado de solicitud de cita',mail);
        }
        res.status(200).json({ message: `Estado actualizado a ${state}` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al cargar las sesiones" });
    }
};

export const formatSessionDate = (dateInput) => {
    const date = new Date(dateInput);
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${day}-${month}-${year} ${hours}:${minutes}`;
};

export const cancelSession = async (req, res)=>{
const { id } = req.params;
    try {
        const [sessionResult] = await pool.query(
            `SELECT s.*, u.username, u.first_name, u.last_name
             FROM sessions s
             JOIN users u ON s.patient_id = u.id
             WHERE s.id = ?`,
            [id]
        );

        if (sessionResult.length === 0) {
            return res.status(404).json({ message: "Sesión no encontrada" });
        }

        const session = sessionResult[0];

        if(session.state === 'pending'){
            await pool.query("DELETE FROM sessions WHERE id = ?", [session.id]);
            return res.status(200).json({ message: `Sesión cancelada exitosamente` });
        }

        const [adminResult] = await pool.query(
            `SELECT email FROM users WHERE id = ?`,
            [session.admin_id]
        );

        if (adminResult.length === 0) {
            return res.status(404).json({ message: "Administrador de la sesión no encontrado" });
        }

        const admin_email = adminResult[0].email;
        const now = new Date();
        const sessionStart = new Date(session.start_date);
        const diffInHours = (sessionStart - now) / (1000 * 60 * 60);

        if (session.state === 'approved' && diffInHours < 24) {
            return res.status(400).json({ message: "No se puede cancelar con menos de 24h de antelación" });
        }

        await pool.query("DELETE FROM sessions WHERE id = ?", [id]);

        const patient_username = session.username;
        const patient_name = `${session.first_name} ${session.last_name}`;
        const sessionDate = formatSessionDate(session.start_date);

        const mailBody = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px; color: #333;">
            <h2 style="color: #909399;">Notificación de Cancelación</h2>

            <p>Buenos días, <strong>equipo administrativo</strong>.</p>

            <p>Se ha registrado una acción en el sistema: la sesión programada ha sido <strong>cancelada manualmente</strong>.</p>

            <div style="background-color: #f4f4f5; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 5px solid #909399;">
                <p style="margin: 5px 0;"><strong>Paciente:</strong> ${patient_name} (${patient_username})</p>
                <p style="margin: 5px 0;"><strong>Fecha de sesión:</strong> ${sessionDate}</p>
            </div>

            <p>Por favor, revisen la agenda para gestionar el hueco disponible o contactar con el paciente si fuera necesario.</p>

            <div style="text-align: center; margin: 30px 0;">
                <a href="http://localhost:5173/home"
                style="background-color: #909399; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                Acceder al Panel de Gestión
                </a>
            </div>

            <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                    <td style="vertical-align: bottom;">
                        <p style="margin: 0;">Sistema de Notificaciones Automáticas<br><strong>FisioCor</strong></p>
                    </td>
                    <td style="text-align: right; vertical-align: bottom; width: 150px;">
                        <img src="cid:logoFisioCor" alt="Logo FisioCor" style="width: 150px; display: block;">
                    </td>
                </tr>
            </table>
        </div>
        `;
        await sendMail(admin_email, 'Cancelación manual de cita',mailBody);
        res.status(200).json({ message: `Sesión cancelada exitosamente` });
    }catch (error){
        res.status(500).json({ message: "Error al cargar las sesiones", error: error.message });
    }
}