// Solo URLs http(s) bien formadas
const checkUrl = (url) => {
    try {
        const { protocol } = new URL(url);
        return ['http:', 'https:'].includes(protocol);
    } catch {
        return false;
    }
};

export default checkUrl;
