import mongoose from "mongoose";
import { hashear, comparar } from "./password.js";

const userSchema = new mongoose.Schema({
    nombres:{
        type : String,
        required : true,
        trim: true
    },
    apellidos:{
        type : String,
        required : true,
        trim: true
    },
    correo:{
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password:{
        type : String,
        required : true,
    },
    // Hashes (SHA-256) de los tokens de los emails: nunca el token en claro
    tokenConfirmacion:{
        type: String,
        default: null
    },
    tokenRecuperacion:{
        type: String,
        default: null
    },
    recuperacionExpira:{
        type: Date,
        default: null
    },
    // Aumenta al cambiar la contraseña: invalida los JWT emitidos antes
    tokenVersion:{
        type: Number,
        default: 0
    },
    confirmado:{
        type : Boolean,
        default : false
    },
}, { timestamps: true });

// Buscar por correo sin distinguir mayúsculas (incluye cuentas antiguas guardadas con mayúsculas)
export const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };
userSchema.index({ correo: 1 }, { collation: SIN_MAYUSCULAS, name: 'correo_sin_mayusculas' });

// Solo se indexan los usuarios con un token pendiente
userSchema.index({ tokenConfirmacion: 1 }, { partialFilterExpression: { tokenConfirmacion: { $type: 'string' } } });
userSchema.index({ tokenRecuperacion: 1 }, { partialFilterExpression: { tokenRecuperacion: { $type: 'string' } } });

userSchema.pre('save', async function(){
    // Solo hashear cuando la contraseña cambia; si no, se re-hashearía el hash
    if(!this.isModified('password')){
        return;
    }

    this.password = await hashear(this.password);
});

userSchema.methods.comprobarPassword= async function (passwordForm){
    return comparar(passwordForm, this.password);
}

const User = mongoose.model('User', userSchema);
export default User;
