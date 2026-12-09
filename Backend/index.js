import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './server/config/db.js';
import userRoutes from './server/routes/userRoutes.js';
import urlRoutes from './server/routes/urlRoutes.js';
import publicRoutes from './server/routes/publicRoutes.js';
import { redirect } from './controllers/urlController.js';

dotenv.config();

const app = express();

// Render pone un proxy delante: sin esto, el límite de peticiones vería la IP del proxy y no la del usuario
app.set('trust proxy', 1);

app.use(express.json());

//Conectar base de datos
connectDB();

const dominiosPermitidos = [process.env.URL_FRONTEND];

const corsOptions = {
    origin: function(origin, callback){
        if(!origin || dominiosPermitidos.indexOf(origin) !== -1){
            //El origen del request esta permitido
            callback(null, true)
        }else{
            callback(new Error('No permitido por CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use('/api/user', userRoutes);
app.use('/api/urls', urlRoutes);

//Rutas públicas para las url generadas sin login
app.use('/api/public', publicRoutes);

app.get('/:shortUrlId', redirect);   

const PORT = process.env.PORT || 4000;

app.listen(PORT, () =>{
    console.log(`Conección exitosa en el puerto ${PORT}`)
});

//Para preflights
app.options('*', cors());