import mongoose from "mongoose";

// Una visita a un enlace corto. Colección propia del módulo analytics.
// No se guarda la IP ni el user-agent: solo lo necesario para estadísticas.
const VisitaSchema = new mongoose.Schema({
    linkId: { type: mongoose.Schema.Types.ObjectId, required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, default: null },
    fecha: { type: Date, required: true },
    referer: { type: String, default: null },
}, { versionKey: false });

// Consultas previstas: visitas de un enlace por fecha y de un usuario por fecha
VisitaSchema.index({ linkId: 1, fecha: -1 });
VisitaSchema.index({ ownerId: 1, fecha: -1 });

// Retención: MongoDB borra solo las visitas de más de un año.
// Las estadísticas muestran como mucho 90 días; guardar más es acumular datos sin uso.
export const RETENCION_DIAS = 365;
VisitaSchema.index({ fecha: 1 }, { expireAfterSeconds: RETENCION_DIAS * 24 * 60 * 60 });

const Visita = mongoose.model('Visita', VisitaSchema);

export default Visita;
