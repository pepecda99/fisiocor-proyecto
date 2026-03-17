import { pool } from '../db.js'
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './uploads/profile-pic/';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const { id } = req.params;
        const ext = path.extname(file.originalname);
        cb(null, `user-${id}-${Date.now()}${ext}`);
    }
});

export const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp/;
        const mimetype = filetypes.test(file.mimetype);
        if (mimetype) return cb(null, true);
        cb(new Error("Solo se permiten imágenes (jpeg, jpg, png, webp)"));
    }
}).single('image');

export const getAllUsers = async(req, res) => {
    try {
        const [result] = await pool.query("SELECT * FROM users");
        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({ message: "Error al obtener los usuarios", error: error.message})
    }
};

export const getUser = async(req, res) => {
    try {
        const {id} = req.params;
        const [result] = await pool.query("SELECT * FROM users WHERE id=?", [id]);
        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({ message: "Error al obtener el usuario", error: error.message})
    }
};

export const getFilteredUsers = async (req,res) => {
    const {texto} = req.query;
    try {
        const query = `SELECT * FROM users WHERE role != 'physio' AND (first_name LIKE ? OR last_name LIKE ? ) LIMIT 10`;
        const [rows] = await pool.query(query, [`%${texto}%`, `%${texto}%`]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({message: "Error al obtener los usuarios"})
    }
}

export const getUserByRole = async (req, res) => {
    try {
        const { role } = req.params
        const [ result ] = await pool.query("SELECT * FROM users WHERE role = ?", [role])
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener el usuario", error: error.message})
    }
}

export const deleteUser = async (req, res) => {
    try{
        const {id} =req.params
        const [result]=await pool.query("DELETE FROM users WHERE id=?", [id]);
        if (result.affectedRows==0){
            return res.status(400).json({
                message:'Este usuario no existe'
            })
        }else{
            return res.status(200).json({
                message:'Usuario eliminado correctamente'
            })
        }

    }catch (error) {
        res.status(500).json({message: "Error en el servidor", error: error.message})
    }
}

export const updateUser = async (req, res) =>{
  try {
    const {first_name, last_name, phone, role}=req.body;
    const {id}=req.params;

    const [result]=await pool.query("UPDATE `users` SET `first_name`= ?,`last_name`= ?,`phone`= ?,`role`= ? WHERE id=?", [first_name, last_name, phone, role, id]);

     console.log(result);
     if (result.affectedRows==0){
        return res.status(400).json({
            message:'Este usuario no existe'
        })
     }else{
        return res.status(200).json({
            message:'Usuario actualizado'
        })
     }
     } catch (error) {
    res.status(500).json({
        message:"Error en el servidor"
    })
}

}

export const updatePass = async (req, res) =>{
  try {
    const {currentPassword, newPassword}=req.body;
    const {id}=req.params;

    const [result]=await pool.query("UPDATE `users` SET `password`= ? WHERE id=? AND password = ?", [newPassword, id, currentPassword]);

     console.log(result);
     if (result.affectedRows==0){
        return res.status(400).json({
            message:'Error al introducir la contraseña'
        })
     }else{
        return res.status(200).json({
            message:'Contraseña actualizada'
        })
     }
     } catch (error) {
    res.status(500).json({
        message:"Error en el servidor"
    })
}

}
export const getPhysioCode = async(req, res)=>{
    const {id} = req.params
    try {
        const [query] = await pool.query("SELECT code FROM physios WHERE physio_id = ?", [id])
        if (query.length === 0 ){
            return res.status(404).json({message: "No se encuentra fisioterapeuta"})
        }
        return res.status(200).json(query[0]);
    } catch (error) {
        return res.status(500).json({message: "Error al cargar los fisios", error: error.message})
    }
}

export const updatePhysioCode = async(req,res)=>{
    const {id} = req.params;
    const {code} = req.body;
    try {
        const [query] = await pool.query("INSERT INTO physios (physio_id, code) VALUES(?,?) ON DUPLICATE KEY UPDATE code = ?",[id,code,code]);
        if (query.affectedRows === 0 ){
            return res.status(404).json({message: "No se pudieron realizar los cambios"})
        }
        return res.status(200).json("Se ha actualizado el número de colegiado")
    } catch (error) {
        return res.status(500).json({message: "Error al cargar los fisios", error: error.message})
    }
};

export const deletePhysio = async(req,res) =>{
    const {id} = req.params;
    try {
        const [query] = await pool.query("DELETE FROM physios WHERE physio_id = ?",[id]);
        if (query.affectedRows === 0 ){
            return res.status(404).json({message: "No se encuentra fisioterapeuta"})
        }
        return res.status(200).json("Se han eliminado los persmisos de fisioterapeuta del usuario")
    } catch (error) {
        return res.status(500).json({message: "Error al cargar los fisios", error: error.message})
    }
};

export const updateAvatar = async (req, res) => {
    const { id } = req.params;
    upload(req, res, async (err) => {
        if (err) {
            return res.status(400).json({ message: err.message });
        }

        if (!req.file) {
            return res.status(400).json({ message: "No se ha seleccionado ninguna imagen" });
        }

        try {
            const [oldUser] = await pool.query("SELECT image FROM users WHERE id = ?", [id]);
            if (oldUser.length > 0 && oldUser[0].image) {
                const oldPath = path.resolve(`./uploads/profile-pic/${oldUser[0].image}`);
                if (fs.existsSync(oldPath) && !oldUser[0].image.includes('default-icon')) {
                    fs.unlinkSync(oldPath);
                }
            }

            const newImageName = req.file.filename;
            const [result] = await pool.query("UPDATE users SET image = ? WHERE id = ?", [newImageName, id]);

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Usuario no encontrado" });
            }

            res.status(200).json({
                message: "Foto de perfil actualizada",
                image: newImageName
            });

        } catch (error) {
            res.status(500).json({ message: "Error en el servidor", error: error.message });
        }
    });
};

