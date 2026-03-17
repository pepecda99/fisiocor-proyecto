import express from 'express';
import cors from 'cors';
import path from 'path';

import { routesAuth } from './routes/auth.routes.js';
import { routesUsers } from './routes/user.routes.js';
import { routesSession } from './routes/session.routes.js';
import { routesReport } from './routes/report.routes.js';
import { PORT } from './config.js';
// import { routerAuth } from './routes/auth.routes.js';



const app = express();
//Configurar puerto
//const PORT = 3000;

// Middleware para parsear JSON
app.use(express.json());
//Middleware para manejar las CORS
app.use (cors());

// ruta de autenticacion
app.use('/uploads', express.static('uploads'));
app.use('/users', routesUsers);
app.use('/sessions',routesSession);
app.use('/reports', routesReport);
app.use(routesAuth);

app.get('/debug-users', (req, res) => res.send("La ruta debug funciona"));
// Manejar rutas no encontradas (404)
app.use((req, res) => {
    res.status(404).json({ message: 'Página no encontrada' });
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});
