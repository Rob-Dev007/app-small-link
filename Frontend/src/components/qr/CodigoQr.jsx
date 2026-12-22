import { useMemo } from "react";
import { COLOR_QR, FONDO_QR, geometriaQr } from "../../helpers/qr";

// QR en SVG. Siempre negro sobre blanco (también en modo oscuro) para que se lea bien.
const CodigoQr = ({ valor, titulo, className = '' })=>{
    const { lado, path } = useMemo(()=> geometriaQr(valor), [valor]);

    return(
        <svg
            viewBox={ `0 0 ${lado} ${lado}` }
            shapeRendering="crispEdges"
            role="img"
            aria-label={ titulo || `Código QR de ${valor}` }
            className={`block h-auto w-full ${className}`}
        >
            <rect width={ lado } height={ lado } fill={ FONDO_QR } />
            <path d={ path } fill={ COLOR_QR } />
        </svg>
    );
};

export default CodigoQr;
