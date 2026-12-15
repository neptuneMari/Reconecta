import { gravarItem, lerItem } from './armazenamento';
import { database } from './database';
import { FILES_DB_NAME, STORAGE_PREFIX, storageKey } from './storageNames';

const CHAVE = storageKey('senha-acesso');
const SESSAO = storageKey('desbloqueado');
const ITERACOES = 210_000;
export const TAMANHO_MINIMO_SENHA = 6;

interface SenhaSalva {
    sal: string;
    resumo: string;
    iteracoes: number;
}

const paraBase64 = (bytes: ArrayBuffer | Uint8Array) =>
    btoa(String.fromCharCode(...new Uint8Array(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes))));

const deBase64 = (texto: string) => Uint8Array.from(atob(texto), (letra) => letra.charCodeAt(0));

export const resumirSenha = async (
    senha: string,
    sal: Uint8Array<ArrayBuffer>,
    iteracoes = ITERACOES,
): Promise<string> => {
    const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, [
        'deriveBits',
    ]);
    const bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt: sal, iterations: iteracoes, hash: 'SHA-256' },
        chave,
        256,
    );
    return paraBase64(bits);
};

const lerSalva = (): SenhaSalva | undefined => {
    try {
        const valor: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? 'null');
        if (!valor || typeof valor !== 'object') return undefined;
        const { sal, resumo, iteracoes } = valor as Partial<SenhaSalva>;
        return typeof sal === 'string' && typeof resumo === 'string' && typeof iteracoes === 'number'
            ? { sal, resumo, iteracoes }
            : undefined;
    } catch {
        return undefined;
    }
};

export const temSenha = (): boolean => lerSalva() !== undefined;

export const estaDesbloqueado = (): boolean => !temSenha() || lerItem(SESSAO, 'sessao') === '1';

const marcarDesbloqueado = (sim: boolean) => gravarItem(SESSAO, sim ? '1' : null, 'sessao');

export const conferirSenha = async (senha: string): Promise<boolean> => {
    const salva = lerSalva();
    if (!salva) return true;
    const certo = (await resumirSenha(senha, deBase64(salva.sal), salva.iteracoes)) === salva.resumo;
    if (certo) marcarDesbloqueado(true);
    return certo;
};

export const definirSenha = async (senha: string): Promise<void> => {
    const sal = crypto.getRandomValues(new Uint8Array(16));
    const salva: SenhaSalva = {
        sal: paraBase64(sal),
        resumo: await resumirSenha(senha, sal),
        iteracoes: ITERACOES,
    };
    localStorage.setItem(CHAVE, JSON.stringify(salva));
    marcarDesbloqueado(true);
};

export const removerSenha = (): void => {
    localStorage.removeItem(CHAVE);
    marcarDesbloqueado(false);
};

export const bloquearAgora = (): void => {
    marcarDesbloqueado(false);
    window.location.reload();
};

const apagarBanco = (nome: string) =>
    new Promise((resolve) => {
        const pedido = indexedDB.deleteDatabase(nome);
        pedido.onsuccess = pedido.onerror = pedido.onblocked = resolve;
    });

export const apagarTudoERecomecar = async (): Promise<void> => {
    database.close();
    await Promise.all([apagarBanco(database.name), apagarBanco(FILES_DB_NAME)]);
    Object.keys(localStorage)
        .filter((key) => key.startsWith(`${STORAGE_PREFIX}:`))
        .forEach((key) => localStorage.removeItem(key));
    marcarDesbloqueado(false);
    window.location.reload();
};
