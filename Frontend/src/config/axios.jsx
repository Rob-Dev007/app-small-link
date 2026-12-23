import axios from 'axios';

// Cliente único para hablar con la API.
// - timeout: con el backend dormido o la red caída, la petición falla en vez de quedarse colgada.
// - Añade el token de sesión a cada petición: ningún componente tiene que acordarse.
// - Si la API dice 401 (sesión caducada o cerrada desde otro dispositivo), avisa a la app
//   con un evento para que AuthProvider cierre la sesión y las rutas privadas manden al login.

export const SESION_CADUCADA = 'sesion-caducada';

// Render (plan gratuito) duerme el backend tras 15 min sin uso y tarda hasta un minuto en
// despertar: el timeout debe cubrir ese arranque o la primera visita del día fallaría.
export const TIMEOUT_MS = 75000;

const clienteAxios = axios.create({
    baseURL: `${import.meta.env.VITE_BACKEND_URL}/api`,
    timeout: TIMEOUT_MS,
});

// El token solo viaja a nuestra API: nunca a una URL absoluta de otro sitio
const esNuestraApi = (url = '') => !/^[a-z][a-z0-9+.-]*:\/\//i.test(url) || url.startsWith(clienteAxios.defaults.baseURL);

clienteAxios.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token && !config.headers.Authorization && esNuestraApi(config.url)) {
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
