import type { Cliente } from '../types/cliente';
import { normalizeClientes } from '../utils/clientes';
import { toInputDate } from '../utils/relatorios';
import { database } from './database';
import { downloadBlob } from './planilha/files';
import { STORAGE_PREFIX } from './storageNames';

const FORA_DA_COPIA = ['senha-acesso', 'desbloqueado'];
const chavePermitida = (nome: string) =>
    !!nome && !FORA_DA_COPIA.includes(nome) && !['__proto__', 'constructor', 'prototype'].includes(nome);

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
            .filter(([nome]) => chavePermitida(nome)),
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
    const { versao, geradaEm, clientes, preferencias } = dados as Partial<CopiaSeguranca>;
    if (versao !== undefined && versao !== 1) throw new CopiaInvalida('Versão de cópia não suportada.');
    if (!Array.isArray(clientes)) throw new CopiaInvalida('A cópia não contém uma lista de clientes válida.');
    const normalizados = normalizeClientes(clientes);
    if (
        normalizados.length !== clientes.length ||
        new Set(normalizados.map((cliente) => cliente.id)).size !== normalizados.length
    )
        throw new CopiaInvalida(
            'A cópia contém clientes inválidos ou duplicados. Nenhum dado foi restaurado.',
        );
    const prefs =
        preferencias && typeof preferencias === 'object' && !Array.isArray(preferencias)
            ? Object.fromEntries(
                  Object.entries(preferencias).filter(
                      (entry): entry is [string, string] =>
                          typeof entry[1] === 'string' && chavePermitida(entry[0]),
                  ),
              )
            : {};
    return {
        app: 'reconecta',
        versao: 1,
        geradaEm: typeof geradaEm === 'string' ? geradaEm : '',
        clientes: normalizados,
        preferencias: prefs,
    };
};

export const restaurarCopia = async (copia: CopiaSeguranca): Promise<void> => {
    const anterior = preferenciasSalvas();
    const aplicar = (prefs: Record<string, string>) => {
        Object.keys(localStorage)
            .filter((key) => key.startsWith(`${STORAGE_PREFIX}:`))
            .filter((key) => chavePermitida(key.slice(STORAGE_PREFIX.length + 1)))
            .forEach((key) => localStorage.removeItem(key));
        Object.entries(prefs)
            .filter(([nome]) => chavePermitida(nome))
            .forEach(([nome, valor]) => localStorage.setItem(`${STORAGE_PREFIX}:${nome}`, valor));
    };
    try {
        await database.transaction('rw', database.contacts, async () => {
            await database.contacts.clear();
            await database.contacts.bulkPut(copia.clientes);
            aplicar(copia.preferencias);
        });
    } catch (error) {
        try {
            aplicar(anterior);
        } catch {
            throw new Error('Falha ao recuperar as preferências anteriores. Utilize a cópia de segurança.');
        }
        throw error;
    }
    localStorage.removeItem(`reconecta-tarefas-v1${STORAGE_PREFIX === 'reconecta-demo' ? '-demo' : ''}`);
    if (STORAGE_PREFIX === 'reconecta') localStorage.removeItem('reconecta-biblioteca-venngo-v1');
    window.location.reload();
};
