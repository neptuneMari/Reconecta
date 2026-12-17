import { MODELOS_VENNGO, type ModeloVenngo } from './modelosVenngo';
import { MESSAGE_LIBRARY_STORAGE_KEY } from '../../services/storageNames';
export const parseBiblioteca = (raw: string | null): ModeloVenngo[] => {
    try {
        const v = JSON.parse(raw ?? 'null');
        if (
            Array.isArray(v) &&
            v.length &&
            v.every(
                (x) =>
                    typeof x.id === 'string' &&
                    typeof x.body === 'string' &&
                    typeof x.name === 'string' &&
                    ['WhatsApp', 'E-mail'].includes(x.channel),
            )
        )
            return v.map((x: ModeloVenngo) =>
                MODELOS_VENNGO.some((m) => m.id === x.id)
                    ? {
                          ...x,
                          body: x.body
                              .replaceAll('Venngo Gestão e Consultoria Ltda.', '{razaoSocial}')
                              .replaceAll('Pamela', '{remetente}')
                              .replaceAll('Venngo', '{empresa}'),
                          subject: x.subject?.replaceAll('Venngo', '{empresa}'),
                      }
                    : x,
            );
    } catch {
        /* defaults */
    }
    return MODELOS_VENNGO;
};
export const lerBiblioteca = () => {
    try {
        return parseBiblioteca(localStorage.getItem(MESSAGE_LIBRARY_STORAGE_KEY));
    } catch {
        return parseBiblioteca(null);
    }
};
