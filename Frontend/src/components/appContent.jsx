import { Routes, Route } from "react-router-dom";
import Home from '../paginas/home'
import Configuracion from '../paginas/configuracion'
import Login from "../paginas/Login";
import Registrate from "../paginas/Registrate";
import ConfirmarCuenta from "../paginas/ConfirmarCuenta";
import OlvidePassword from "../paginas/OlvidePassword";
import NuevoPassword from "../paginas/NuevoPassword";
import Dashboard from "../paginas/Dashboard";
import Estadisticas from "../paginas/Estadisticas";
import CodigosQr from "../paginas/CodigosQr";
import HeaderAndFooter from "../layout/HeaderAndFooter";
import RutaProtegida from "../layout/RutasProtegidas";
import AuthShell from "../layout/AuthShell";

const AppContent = ()=>(
    <Routes>
      <Route path="/" element={ <HeaderAndFooter />}>
        {/*Ruta publica*/}
        <Route index element={<Home />} />
      </Route>
      {/*Acceso: pantalla dividida a pantalla completa*/}
      <Route element={ <AuthShell /> }>
        <Route path="/login" element={ <Login /> } />
        <Route path="/registrar" element={ <Registrate /> } />
        <Route path="/olvide-password" element={ <OlvidePassword /> } />
        <Route path="/olvide-password/:token" element={ <NuevoPassword /> } />
        <Route path="/confirmar/:id" element={ <ConfirmarCuenta /> } />
      </Route>
       {/*Ruta privada*/}
      <Route path="/dashboard" element={ <RutaProtegida /> }>
          <Route index element={ <Dashboard /> } />
          <Route path='estadisticas' element={ <Estadisticas /> } />
          <Route path='qr' element={ <CodigosQr /> } />
          <Route path='configuracion' element={ <Configuracion /> } />
      </Route>
    </Routes>
);

export default AppContent;
