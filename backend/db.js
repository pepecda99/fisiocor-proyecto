import mysql from 'mysql2/promise'; // Importamos el módulo `mysql2` con soporte para promesas
import { DB_DATABASE, DB_HOST, DB_PASSWORD, DB_USER } from './config.js';


// Configuramos un pool de conexiones con MySQL
export const pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Verificamos si la conexión al pool de MySQL es exitosa
(async () => {
    try {
        // Intentamos obtener una conexión del pool
        const connection = await pool.getConnection();
        console.log('Conexión con MySQL establecida correctamente.'); // Si es exitoso, mostramos un mensaje en la consola

        // Liberamos la conexión para que pueda ser reutilizada
        connection.release();
    } catch (error) {
        // En caso de error, mostramos el mensaje correspondiente en la consola
        console.error('Error al conectar con MySQL:', error.message);
    }
})();
