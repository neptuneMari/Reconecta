import { useSyncExternalStore } from 'react';
import { gravarItem, lerItem } from '../services/armazenamento';

const CHAVE = 'reconecta:preferencias-visuais';
export type PreferenciasVisuais = { compacta: boolean; reduzirMovimento: boolean };
const padrao: PreferenciasVisuais = { compacta: false, reduzirMovimento: false };
export function lerPreferenciasVisuais(raw: string | null): PreferenciasVisuais {
    try {
        const v = JSON.parse(raw ?? 'null');
        return { compacta: v?.compacta === true, reduzirMovimento: v?.reduzirMovimento === true };
    } catch {
        return { ...padrao };
    }
}
let atual = lerPreferenciasVisuais(lerItem(CHAVE));
const ouvintes = new Set<() => void>();
function aplicar() {
    document.documentElement.dataset.densidade = atual.compacta ? 'compacta' : 'confortavel';
    document.documentElement.dataset.movimento = atual.reduzirMovimento ? 'reduzido' : 'normal';
}
export function iniciarPreferenciasVisuais() {
    aplicar();
    window.addEventListener('storage', (event) => {
        if (event.key !== CHAVE && event.key !== null) return;
        atual = lerPreferenciasVisuais(lerItem(CHAVE));
        aplicar();
        ouvintes.forEach((fn) => fn());
    });
}
export function definirPreferenciasVisuais(valor: PreferenciasVisuais): boolean {
    atual = valor;
    aplicar();
    const salvo = gravarItem(CHAVE, JSON.stringify(valor));
    ouvintes.forEach((fn) => fn());
    return salvo;
}
const assinar = (fn: () => void) => {
    ouvintes.add(fn);
    return () => {
        ouvintes.delete(fn);
    };
};
export const usePreferenciasVisuais = () =>
    useSyncExternalStore(
        assinar,
        () => atual,
        () => padrao,
    );
