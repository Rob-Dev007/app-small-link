import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import HeaderAndFooter from "../layout/HeaderAndFooter";
import RutaProtegida from "../layout/RutasProtegidas";
import AuthShell from "../layout/AuthShell";
import Cargando from "./ui/Cargando";
import Home from "../paginas/home";
import lazyConRecarga from "../helpers/lazyConRecarga";

// La home se carga con la app (es la primera página que ve casi todo el mundo).
// El resto se descarga al visitarla: el panel, las estadísticas o el generador de QR
// no pesan en la primera carga de quien solo quiere acortar un enlace.
const Login = lazyConRecarga(()=> import("../paginas/Login"));
const Registrate = lazyConRecarga(()=> import("../paginas/Registrate"));
const ConfirmarCuenta = lazyConRecarga(()=> import("../paginas/ConfirmarCuenta"));
const OlvidePassword = lazyConRecarga(()=> import("../paginas/OlvidePassword"));
const NuevoPassword = lazyConRecarga(()=> import("../paginas/NuevoPassword"));
const Dashboard = lazyConRecarga(()=> import("../paginas/Dashboard"));
const Estadisticas = lazyConRecarga(()=> import("../paginas/Estadisticas"));
const CodigosQr = lazyConRecarga(()=> import("../paginas/CodigosQr"));
const Configuracion = lazyConRecarga(()=> import("../paginas/configuracion"));
const NoEncontrada = lazyConRecarga(()=> import("../paginas/NoEncontrada"));

// Cada layout tiene su propio Suspense alrededor del <Outlet />: al cambiar de página
// solo el contenido muestra el spinner, el menú y la barra lateral se quedan.
// Este de fuera solo cubre la primera carga de un layout.
const AppContent = ()=>(
    <Suspense fallback={ <Cargando className="min-h-screen" /> }>
        <Routes>
            <Route path="/" element={ <HeaderAndFooter /> }>
                {/* Ruta pública */}
                <Route index element={ <Home /> } />
                {/* Cualquier otra dirección */}
                <Route path="*" element={ <NoEncontrada /> } />
            </Route>
            {/* Acceso: pantalla dividida a pantalla completa */}
            <Route element={ <AuthShell /> }>
                <Route path="/login" element={ <Login /> } />
                <Route path="/registrar" element={ <Registrate /> } />
                <Route path="/olvide-password" element={ <OlvidePassword /> } />
                <Route path="/olvide-password/:token" element={ <NuevoPassword /> } />
                <Route path="/confirmar/:id" element={ <ConfirmarCuenta /> } />
            </Route>
            {/* Ruta privada */}
            <Route path="/dashboard" element={ <RutaProtegida /> }>
                <Route index element={ <Dashboard /> } />
                <Route path="estadisticas" element={ <Estadisticas /> } />
                <Route path="qr" element={ <CodigosQr /> } />
                <Route path="configuracion" element={ <Configuracion /> } />
            </Route>
        </Routes>
    </Suspense>
);

export default AppContent;
