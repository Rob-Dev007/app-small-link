import QRCode from 'qrcode';
import { toast } from './toast';

// Todo se genera en el navegador: el enlace nunca se envía a otro servicio.
// Margen de 4 módulos: la "zona tranquila" que necesitan los lectores de QR.
const MARGEN = 4;

export const COLOR_QR = '#09090b';
export const FONDO_QR = '#ffffff';

const matriz = (texto)=>{
    const { modules } = QRCode.create(texto, { errorCorrectionLevel: 'M' });
    return { tam: modules.size, datos: modules.data };
};

// Path SVG uniendo los módulos consecutivos de cada fila (archivo más ligero)
const pathDe = ({ tam, datos })=>{
    let d = '';
    for(let y = 0; y < tam; y++){
        let x = 0;
        while(x < tam){
            if(!datos[y * tam + x]){ x++; continue; }
            const inicio = x;
            while(x < tam && datos[y * tam + x]) x++;
            d += `M${inicio + MARGEN} ${y + MARGEN}h${x - inicio}v1h-${x - inicio}z`;
        }
    }
    return d;
};

export const geometriaQr = (texto)=>{
    const m = matriz(texto);
    return { lado: m.tam + MARGEN * 2, path: pathDe(m), matriz: m };
};

export const svgQr = (texto)=>{
    const { lado, path } = geometriaQr(texto);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" width="1024" height="1024" shape-rendering="crispEdges">`
        + `<rect width="${lado}" height="${lado}" fill="${FONDO_QR}"/><path fill="${COLOR_QR}" d="${path}"/></svg>`;
};

// PNG nítido: cada módulo ocupa un número entero de píxeles
export const pngQr = (texto, minimo = 1024)=> new Promise((resolve, reject)=>{
    const { lado, matriz: { tam, datos } } = geometriaQr(texto);
    const escala = Math.ceil(minimo / lado);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = lado * escala;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = FONDO_QR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = COLOR_QR;
    for(let y = 0; y < tam; y++){
        for(let x = 0; x < tam; x++){
            if(datos[y * tam + x]) ctx.fillRect((x + MARGEN) * escala, (y + MARGEN) * escala, escala, escala);
        }
    }
    canvas.toBlob((blob)=> blob ? resolve(blob) : reject(new Error('No se pudo crear la imagen')), 'image/png');
});

export const descargar = (blob, nombre)=>{
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=> URL.revokeObjectURL(url), 1000);
};

// Nombre de archivo seguro a partir del alias o código
export const nombreArchivo = (codigo, ext)=> `qr-${String(codigo).replace(/[^A-Za-z0-9._-]/g, '') || 'enlace'}.${ext}`;

export const enlaceCortoDe = (url)=> `${import.meta.env.VITE_BACKEND_URL}/${url.customUrl || url.shortUrlId}`;

// Descarga el QR de un enlace en PNG o SVG y avisa del resultado
export const descargarQr = async (url, formato)=>{
    const codigo = url.customUrl || url.shortUrlId;
    const enlace = enlaceCortoDe(url);
    try {
        const blob = formato === 'svg'
            ? new Blob([ svgQr(enlace) ], { type: 'image/svg+xml' })
            : await pngQr(enlace);
        descargar(blob, nombreArchivo(codigo, formato));
        toast({ icon: 'success', title: `QR descargado en ${formato.toUpperCase()}` });
    } catch {
        toast({ icon: 'error', title: 'No se pudo descargar el QR' });
    }
};
