import mongoose from "mongoose";

// Conecta con MongoDB. Lanza el error en vez de terminar el proceso:
// quien arranca el servidor (index.js) decide qué hacer.
const connectDB = async () => {
    // Sin respuesta en 10 s, falla en vez de dejar las peticiones esperando
    const db = await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    // Solo el host: la URI completa lleva usuario y contraseña
    console.log(`MongoDB conectado en: ${db.connection.host}`);
};

export default connectDB;
