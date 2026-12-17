import { assinaturaDoAviso, type Aviso } from './avisos';

export interface RegistroAviso {
    chave: string;
    titulo: string;
    categoria: string;
    data: string;
}
export const parseHistoricoAvisos = (raw: string | null): RegistroAviso[] => {
    try {
        const data: unknown = JSON.parse(raw ?? '[]');
        return Array.isArray(data)
            ? data
                  .filter((r): r is RegistroAviso =>
                      Boolean(
                          r &&
                          typeof r.chave === 'string' &&
                          typeof r.titulo === 'string' &&
                          typeof r.categoria === 'string' &&
                          typeof r.data === 'string' &&
                          Number.isFinite(Date.parse(r.data)),
                      ),
                  )
                  .slice(0, 300)
            : [];
    } catch {
        return [];
    }
};
export const registrarAvisos = (
    anteriores: RegistroAviso[],
    avisos: Aviso[],
    data: string,
): RegistroAviso[] => {
    const chaves = new Set(anteriores.map((r) => r.chave));
    const novos: RegistroAviso[] = [];
    for (const aviso of avisos) {
        const chave = `${aviso.id}:${assinaturaDoAviso(aviso)}`;
        if (chaves.has(chave)) continue;
        chaves.add(chave);
        novos.push({ chave, titulo: aviso.title, categoria: aviso.categoria, data });
    }
    return novos.length ? [...novos, ...anteriores].slice(0, 300) : anteriores;
};
