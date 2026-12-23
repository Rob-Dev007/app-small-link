import axios from 'axios';

// Cliente único para hablar con la API.
// - timeout: con el backend dormido o la red caída, la petición falla en vez de quedarse colgada.
// - Añade el token de sesión a cada petición: ningún componente tiene que acordarse.
// - Si la API dice 401 (sesión caducada o cerrada desde otro dispositivo), avisa a la app
//   con un evento para que AuthProvider cierre la sesión y las rutas privadas manden al login.

export const SESION_CADUCADA = 'sesion-caducada';

// Render (plan gratuito) tarda en despertar: margen amplio antes de dar la petición por perdida
export const TIMEOUT_MS = 30000;

const clienteAxios = axios.create({
    baseURL: `${import.meta.env.VITE_BACKEND_URL}/api`,
    timeout: TIMEOUT_MS,
});

clienteAxios.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// En el login, 401 significa "credenciales incorrectas", no "sesión caducada"
const esLogin = (config) => /\/?user\/login$/.test(config?.url ?? '');

clienteAxios.interceptors.response.use(
    (respuesta) => respuesta,
    (error) => {
        if (error.response?.status === 401 && !esLogin(error.config)) {
            localStorage.removeItem('token');
            window.dispatchEvent(new Event(SESION_CADUCADA));
        }
        return Promise.reject(error);
    },
);

export default clienteAxios;
