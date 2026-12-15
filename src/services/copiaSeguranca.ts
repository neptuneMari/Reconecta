import type { Cliente } from '../types/cliente';
import { normalizeClientes } from '../utils/clientes';
import { toInputDate } from '../utils/relatorios';
import { database } from './database';
import { downloadBlob } from './planilha/files';
import { STORAGE_PREFIX } from './storageNames';

const FORA_DA_COPIA = ['senha-acesso', 'desbloqueado'];

export class CopiaInvalida extends Error {}

export interface CopiaSeguranca {
    app: 'reconecta';
    versao: 1;
    geradaEm: string;
    clientes: Cliente[];
    preferencias: Record<string, string>;
}

const preferenciasSalvas = (): Record<string, string> =>
    Object.fromEntries(
        Object.keys(localStorage)
            .filter((key) => key.startsWith(`${STORAGE_PREFIX}:`))
            .map((key) => [key.slice(STORAGE_PREFIX.length + 1), localStorage.getItem(key) ?? ''] as const)
            .filter(([nome]) => !FORA_DA_COPIA.includes(nome)),
    );

export const montarCopia = (clientes: Cliente[], now = new Date()): CopiaSeguranca => ({
    app: 'reconecta',
    versao: 1,
    geradaEm: now.toISOString(),
    clientes,
    preferencias: preferenciasSalvas(),
});

export const nomeDaCopia = (now = new Date()) => `reconecta-copia-completa-${toInputDate(now)}.json`;

export const baixarCopia = (clientes: Cliente[]) => {
    const blob = new Blob([JSON.stringify(montarCopia(clientes))], { type: 'application/json' });
    downloadBlob(blob, nomeDaCopia());
};

export const lerCopia = (texto: string): CopiaSeguranca => {
    let dados: unknown;
    try {
        dados = JSON.parse(texto);
    } catch {
        throw new CopiaInvalida('O arquivo não é uma cópia do Reconecta.');
    }
    if (!dados || typeof dados !== 'object' || (dados as { app?: unknown }).app !== 'reconecta')
        throw new CopiaInvalida('O arquivo não é uma cópia do Reconecta.');
    const { geradaEm, clientes, preferencias } = dados as Partial<CopiaSeguranca>;
    const prefs =
        preferencias && typeof preferencias === 'object'
            ? Object.fromEntries(
                  Object.entries(preferencias).filter(
                      (entry): entry is [string, string] =>
                          typeof entry[1] === 'string' && !FORA_DA_COPIA.includes(entry[0]),
                  ),
              )
            : {};
    return {
        app: 'reconecta',
        versao: 1,
        geradaEm: typeof geradaEm === 'string' ? geradaEm : '',
        clientes: normalizeClientes(clientes),
        preferencias: prefs,
    };
};

export const restaurarCopia = async (copia: CopiaSeguranca): Promise<void> => {
    await database.transaction('rw', database.contacts, async () => {
        await database.contacts.clear();
        await database.contacts.bulkPut(copia.clientes);
    });
    Object.keys(localStorage)
        .filter((key) => key.startsWith(`${STORAGE_PREFIX}:`))
        .filter((key) => !FORA_DA_COPIA.includes(key.slice(STORAGE_PREFIX.length + 1)))
        .forEach((key) => localStorage.removeItem(key));
    Object.entries(copia.preferencias).forEach(([nome, valor]) =>
        localStorage.setItem(`${STORAGE_PREFIX}:${nome}`, valor),
    );
    window.location.reload();
};
