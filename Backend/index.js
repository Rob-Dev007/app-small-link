import dotenv from 'dotenv';
import connectDB from './src/shared/db/connect.js';
import { createApp } from './src/app.js';

dotenv.config();

//Conectar base de datos
connectDB();

const app = createApp();

const PORT = process.env.PORT || 4000;

app.listen(PORT, () =>{
    console.log(`Conección exitosa en el puerto ${PORT}`)
});
