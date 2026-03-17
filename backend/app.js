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
app.use(cors({
  origin: [
    'http://www.iestrassierra.net',
    'https://www.iestrassierra.net',
    'http://iestrassierra.net'
  ],
  credentials: true
}));

// ruta de autenticacion
app.use('/api/uploads', express.static('uploads'));
app.use('/api/users', routesUsers);
app.use('/api/sessions', routesSession);
app.use('/api/reports', routesReport);
app.use('/api', routesAuth);

app.get('/debug-users', (req, res) => res.send("La ruta debug funciona"));
// Manejar rutas no encontradas (404)
app.use((req, res) => {
    res.status(404).json({ message: 'Página no encontrada' });
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});
