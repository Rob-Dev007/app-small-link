// Igual que el backend: solo se aceptan enlaces http:// o https://
const checkUrl = (url)=>{
    try{
        const { protocol } = new URL(url.trim());
        return protocol === 'http:' || protocol === 'https:';
    }catch{
        return false;
    }
}

export default checkUrl;
