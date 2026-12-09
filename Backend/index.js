import dotenv from 'dotenv';
import connectDB from './server/config/db.js';
import { createApp } from './src/app.js';

dotenv.config();

//Conectar base de datos
connectDB();

const app = createApp();

const PORT = process.env.PORT || 4000;

app.listen(PORT, () =>{
    console.log(`Conección exitosa en el puerto ${PORT}`)
});
