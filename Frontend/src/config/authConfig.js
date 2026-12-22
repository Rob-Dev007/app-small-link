// Cabeceras para las rutas privadas de la API
const authConfig = ()=> ({
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem('token')}`
    }
});

export default authConfig;
