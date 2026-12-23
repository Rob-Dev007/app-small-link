import mongoose from "mongoose";
import bcrypt from "bcrypt";

// En los tests se baja (BCRYPT_COST) para que la batería no tarde minutos
const COSTE_BCRYPT = Number(process.env.BCRYPT_COST) || 12;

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

    this.password = await bcrypt.hash(this.password, COSTE_BCRYPT);
});

userSchema.methods.comprobarPassword= async function (passwordForm){
    return bcrypt.compare(passwordForm, this.password);
}

// Cuando el correo no existe se compara igualmente contra un hash ficticio:
// así la respuesta tarda lo mismo y el tiempo no revela qué correos están registrados.
let hashFicticio;
export const simularComprobacion = async (password) => {
    hashFicticio ??= await bcrypt.hash('cuenta-inexistente', COSTE_BCRYPT);
    await bcrypt.compare(password, hashFicticio);
    return false;
};

const User = mongoose.model('User', userSchema);
export default User;
