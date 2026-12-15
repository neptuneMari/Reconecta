type Area = 'local' | 'sessao';

const areaDe = (area: Area): Storage => (area === 'local' ? localStorage : sessionStorage);

export const lerItem = (chave: string, area: Area = 'local'): string | null => {
    try {
        return areaDe(area).getItem(chave);
    } catch {
        return null;
    }
};

export const gravarItem = (chave: string, valor: string | null, area: Area = 'local'): boolean => {
    try {
        if (valor === null) areaDe(area).removeItem(chave);
        else areaDe(area).setItem(chave, valor);
        return true;
    } catch {
        return false;
    }
};
