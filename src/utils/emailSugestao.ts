/** Provedores de e-mail mais usados no Brasil: servem de referência para achar erros de digitação. */
const DOMINIOS_COMUNS = [
    'gmail.com',
    'hotmail.com',
    'hotmail.com.br',
    'outlook.com',
    'outlook.com.br',
    'live.com',
    'msn.com',
    'yahoo.com',
    'yahoo.com.br',
    'icloud.com',
    'me.com',
    'mail.com',
    'uol.com.br',
    'bol.com.br',
    'terra.com.br',
    'ig.com.br',
    'globo.com',
    'globomail.com',
];

/** Finais digitados errado com frequência, para domínios que não estão na lista acima. */
const FINAIS_ERRADOS: [RegExp, string][] = [
    [/\.com\.(bt|vr|bf|nr|brr|b)$/, '.com.br'],
    [/\.combr$/, '.com.br'],
    [/\.(con|cpm|cmo|vom|xom|comm|cim|om|cm)$/, '.com'],
];

const distancia = (a: string, b: string): number => {
    let anterior = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i += 1) {
        const atual = [i];
        for (let j = 1; j <= b.length; j += 1) {
            const custo = a[i - 1] === b[j - 1] ? 0 : 1;
            atual[j] = Math.min(anterior[j] + 1, atual[j - 1] + 1, anterior[j - 1] + custo);
        }
        anterior = atual;
    }
    return anterior[b.length];
};

const corrigirDominio = (dominio: string): string | undefined => {
    if (DOMINIOS_COMUNS.includes(dominio)) return undefined;

    let melhor: { dominio: string; distancia: number } | undefined;
    for (const conhecido of DOMINIOS_COMUNS) {
        const d = distancia(dominio, conhecido);
        if (d <= 2 && (!melhor || d < melhor.distancia)) melhor = { dominio: conhecido, distancia: d };
    }
    if (melhor) return melhor.dominio;

    for (const [padrao, final] of FINAIS_ERRADOS) {
        if (padrao.test(dominio)) return dominio.replace(padrao, final);
    }
    return undefined;
};

/**
 * Devolve o e-mail corrigido quando o endereço parece ter erro de digitação no domínio
 * (ex.: "ana@gmal.com" → "ana@gmail.com"). Devolve `undefined` quando está tudo certo
 * ou quando não há uma sugestão confiável.
 */
export const sugerirEmail = (email: string): string | undefined => {
    const limpo = email.trim().toLowerCase();
    const arroba = limpo.lastIndexOf('@');
    if (arroba <= 0 || arroba === limpo.length - 1) return undefined;

    const usuario = limpo.slice(0, arroba);
    const dominio = limpo.slice(arroba + 1).replace(/\.+$/, '');
    const corrigido = corrigirDominio(dominio);
    return corrigido && corrigido !== dominio ? `${usuario}@${corrigido}` : undefined;
};
