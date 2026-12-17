import { gravarItem, lerItem } from './armazenamento';
import { database } from './database';
import { FILES_DB_NAME, STORAGE_PREFIX, storageKey } from './storageNames';

const CHAVE = storageKey('senha-acesso');
const SESSAO = storageKey('desbloqueado');
const ITERACOES = 600_000;
export const TAMANHO_MINIMO_SENHA = 10;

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
        return typeof sal === 'string' &&
            typeof resumo === 'string' &&
            typeof iteracoes === 'number' &&
            Number.isInteger(iteracoes) &&
            iteracoes >= 1 &&
            iteracoes <= 2_000_000
            ? { sal, resumo, iteracoes }
            : undefined;
    } catch {
        return undefined;
    }
};

export const temSenha = (): boolean => {
    try {
        return localStorage.getItem(CHAVE) !== null;
    } catch {
        return true;
    }
};

export const estaDesbloqueado = (): boolean => !temSenha() || lerItem(SESSAO, 'sessao') === '1';

const marcarDesbloqueado = (sim: boolean) => gravarItem(SESSAO, sim ? '1' : null, 'sessao');

export const conferirSenha = async (senha: string): Promise<boolean> => {
    const salva = lerSalva();
    if (!salva) return !temSenha();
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
    new Promise<void>((resolve, reject) => {
        const pedido = indexedDB.deleteDatabase(nome);
        pedido.onsuccess = () => resolve();
        pedido.onerror = () => reject(new Error('Não foi possível apagar o banco local.'));
        pedido.onblocked = () =>
            reject(
                new Error(
                    'Feche as outras abas do Reconecta. A exclusão pode continuar quando forem fechadas.',
                ),
            );
    });

export const apagarTudoERecomecar = async (): Promise<void> => {
    database.close();
    await Promise.all([apagarBanco(database.name), apagarBanco(FILES_DB_NAME)]);
    localStorage.removeItem(`reconecta-tarefas-v1${STORAGE_PREFIX === 'reconecta-demo' ? '-demo' : ''}`);
    if (STORAGE_PREFIX === 'reconecta') localStorage.removeItem('reconecta-biblioteca-venngo-v1');
    Object.keys(localStorage)
        .filter((key) => key.startsWith(`${STORAGE_PREFIX}:`))
        .forEach((key) => localStorage.removeItem(key));
    marcarDesbloqueado(false);
    window.location.reload();
};
