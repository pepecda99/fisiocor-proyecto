import { pool } from '../db.js'
import jwt from 'jsonwebtoken'
import { SECRET_KEY} from '../config.js';
import {sendMail} from "../mailer.js";


export const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        const [result] = await pool.query("SELECT * FROM users WHERE username=?", [username])
        if (result.length === 0){
            return res.status(404).json({ message: "Usuario no encontrado" });
        }
        const user = result[0]
        if (user.password !== password) {
            return res.status(401).json({ message: "Contraseña incorrecta" });
        }
        // GENERAR EL TOKEN
        // Guardamos el id y el username dentro del token
        const token = jwt.sign(
            { id: user.id, username: user.username },
            SECRET_KEY,
            { expiresIn: '24h' } // El token expira en 1 día
        );

        // Enviamos el token y los datos del usuario (sin password)
        delete user.password;
        res.json({
            user,
            token
        });

    }catch(error){
        console.error("ERROR REAL EN EL BACKEND:", error)
        return res.status(500).json({ message: error.message})
    }
}

export const register = async (req, res) => {
    try {
        const { email, first_name, last_name, password, repeatPass, username } = req.body;
        if (password !== repeatPass) {
            return res.status(400).json({ message: "Las contraseñas no coinciden" });
        }
        const [existeEmail] = await pool.query("SELECT * FROM users WHERE email=?", [email]);
        if (existeEmail.length !== 0) {
            return res.status(400).json({ message: "Ya hay un usuario registrado con ese correo" });
        }
        const [existeUsuario] = await pool.query("SELECT * FROM users WHERE username=?", [username]);
        if (existeUsuario.length !== 0) {
            return res.status(400).json({ message: "Ya hay un usuario registrado con ese nombre" });
        }
        const [rows] = await pool.query(
            "INSERT INTO users (username, first_name, last_name, email, password, is_verified) VALUES (?, ?, ?, ?, ?, 0)",
            [username, first_name, last_name, email, password]
        );
        const [result] = await pool.query("SELECT * FROM users WHERE id = ?", [rows.insertId]);
        const userFound = result[0];
        const token = jwt.sign({ id: userFound.id, username: userFound.username },SECRET_KEY,{ expiresIn: '24h' });
        delete userFound.password;
        return res.status(201).json({message: "Usuario registrado con éxito",user: userFound,token});

    } catch (error) {
        console.error("ERROR REAL EN EL BACKEND:", error);
        return res.status(500).json({ message: error.message });
    }
};

export const verifyUser = async ( req, res)=>{
    const {id} = req.params;
    try {
        const [query] = await pool.query('UPDATE users SET is_verified = 1 WHERE id = ?', [id]);
        if (query.affectedRows === 0) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }
        return res.status(200).json({message: "Usuario verificado exitosamente!"})
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const sendVerifiyngMail = async (req, res)=>{
    const {id} = req.params;
    try {
        const [query] = await pool.query("SELECT * FROM users WHERE id = ?",[id]);
        if(query.length === 0){
            return res.status(404).json({ message: "Usuario no encontrado" });
        }else{
            const username = query[0].username
            const email = query[0].email;
            const mailBody = `
            <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 600px;">
                    <h2 style="color: #409EFF;">¡Hola, ${username}!</h2>
                    <p>Gracias por registrarte. Por favor, verifica tu cuenta haciendo clic en el siguiente botón:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="http://localhost:5173/verify/${id}"
                        style="background-color: #409EFF; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        Verificar mi dirección de email
                    </a>
                </div>
                <div style="display: flex; justify-content: space-between">
                    <div>
                        <p>Si no has creado esta cuenta, puedes ignorar este mensaje.</p>
                        <p>Atentamente,<br><strong>El equipo de FisioCor</strong></p>
                    </div>
                    <div style="text-align: end;">
                        <img src="cid:logoFisioCor" alt="Logo FisioCor" style="width: 150px; margin-left: 30px;">
                    </div>
                </div>
            </div>
            `;
            await sendMail(email,"Verficación de cuenta", mailBody);
            return res.status(200).json({message: "Se ha enviado el correo de verificación"})
        }
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}