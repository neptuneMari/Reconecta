import { CONFIGURACOES_PADRAO } from '../config';
import { buildClientesDemo, duplicadoDeExemplo } from '../utils/clientesDemo';
import { database } from './database';
import { IS_DEMO, STORAGE_PREFIX, storageKey } from './storageNames';

const demoUrl = (on: boolean): string =>
    `${window.location.origin}${window.location.pathname}${on ? '?demo' : ''}`;

export const seedDemo = async (): Promise<void> => {
    if (!IS_DEMO) return;

    const chaveConfiguracoes = storageKey('configuracoes');
    if (localStorage.getItem(chaveConfiguracoes) === null) {
        localStorage.setItem(
            chaveConfiguracoes,
            JSON.stringify({
                ...CONFIGURACOES_PADRAO,
                company: { ...CONFIGURACOES_PADRAO.company, name: 'Empresa Exemplo', senderName: 'Ana' },
            }),
        );
    }

    if ((await database.contacts.count()) === 0) {
        const clientes = buildClientesDemo();
        const duplicado = duplicadoDeExemplo(clientes);
        await database.contacts.bulkAdd(duplicado ? [...clientes, duplicado] : clientes);
    }
};

export const enterDemo = (): void => window.location.assign(demoUrl(true));

export const exitDemo = async (): Promise<void> => {
    if (IS_DEMO) {
        await database.delete();
        Object.keys(localStorage)
            .filter((key) => key.startsWith(`${STORAGE_PREFIX}:`))
            .forEach((key) => localStorage.removeItem(key));
    }
    window.location.assign(demoUrl(false));
};

export const restartDemo = async (): Promise<void> => {
    await database.contacts.clear();
    Object.keys(localStorage)
        .filter((key) => key.startsWith(`${STORAGE_PREFIX}:`))
        .forEach((key) => localStorage.removeItem(key));
    window.location.reload();
};
