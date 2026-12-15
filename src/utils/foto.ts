export const LADO_FOTO = 192;

export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];

export const reduzirFoto = async (arquivo: File): Promise<string> => {
    if (!TIPOS_FOTO.includes(arquivo.type)) throw new Error('Formato não suportado');
    const bitmap = await createImageBitmap(arquivo);
    const lado = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = LADO_FOTO;
    canvas.height = LADO_FOTO;
    const contexto = canvas.getContext('2d');
    if (!contexto) throw new Error('Sem canvas');
    contexto.drawImage(
        bitmap,
        (bitmap.width - lado) / 2,
        (bitmap.height - lado) / 2,
        lado,
        lado,
        0,
        0,
        LADO_FOTO,
        LADO_FOTO,
    );
    bitmap.close();
    return canvas.toDataURL('image/jpeg', 0.85);
};
