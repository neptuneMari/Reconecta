import type { Cliente } from '../types/cliente';
import { normalizeText } from './busca';
import { createEvent, normalizeEmail } from './clientes';
import { adicionarTag } from './tags';
import { formatNormalizedPhone } from './telefone';

export type MotivoDuplicado = 'telefone' | 'e-mail' | 'nome';

export interface GrupoDuplicado {
    chave: string;
    clientes: Cliente[];
    motivos: MotivoDuplicado[];
}

const chaveNome = (name: string) => normalizeText(name).replace(/\s+/g, ' ');

export const encontrarDuplicados = (clientes: Cliente[]): GrupoDuplicado[] => {
    const pai = new Map(clientes.map(({ id }) => [id, id]));
    const raiz = (id: string): string => {
        const acima = pai.get(id) ?? id;
        if (acima === id) return id;
        const topo = raiz(acima);
        pai.set(id, topo);
        return topo;
    };
    const motivosPorRaiz = new Map<string, Set<MotivoDuplicado>>();
    const ligar = (a: string, b: string, motivo: MotivoDuplicado) => {
        const ra = raiz(a);
        const rb = raiz(b);
        const motivos = new Set([
            ...(motivosPorRaiz.get(ra) ?? []),
            ...(motivosPorRaiz.get(rb) ?? []),
            motivo,
        ]);
        pai.set(rb, ra);
        motivosPorRaiz.set(ra, motivos);
    };

    const porChave = (motivo: MotivoDuplicado, chave: (cliente: Cliente) => string | undefined) => {
        const vistos = new Map<string, string>();
        clientes.forEach((cliente) => {
            const valor = chave(cliente);
            if (!valor) return;
            const primeiro = vistos.get(valor);
            if (primeiro) ligar(primeiro, cliente.id, motivo);
            else vistos.set(valor, cliente.id);
        });
    };
    porChave('telefone', ({ phone }) => phone);
    porChave('e-mail', ({ email }) => (email?.trim() ? normalizeEmail(email) : undefined));
    porChave('nome', ({ name }) => (name.trim().includes(' ') ? chaveNome(name) : undefined));

    const grupos = new Map<string, Cliente[]>();
    clientes.forEach((cliente) => {
        const id = raiz(cliente.id);
        grupos.set(id, [...(grupos.get(id) ?? []), cliente]);
    });
    return [...grupos.entries()]
        .filter(([, membros]) => membros.length > 1)
        .map(([id, membros]) => ({
            chave: membros
                .map((cliente) => cliente.id)
                .toSorted()
                .join('+'),
            clientes: membros.toSorted((a, b) => b.history.length - a.history.length),
            motivos: [...(motivosPorRaiz.get(id) ?? [])],
        }));
};

const unicos = <T>(itens: (T | undefined)[]): T[] => [
    ...new Set(itens.filter((item): item is T => item !== undefined)),
];

export const juntarClientes = (principal: Cliente, outros: Cliente[], now: Date = new Date()): Cliente => {
    const todos = [principal, ...outros];
    const comRetorno = todos.find(({ nextFollowUpAt }) => nextFollowUpAt);
    const phone = principal.phone ?? outros.find(({ phone }) => phone)?.phone;
    const email = principal.email ?? outros.find(({ email }) => email)?.email;
    const sobras = outros.flatMap((outro) => [
        ...(outro.phone && outro.phone !== phone
            ? [`Outro telefone: ${formatNormalizedPhone(outro.phone)}`]
            : []),
        ...(outro.email && email && normalizeEmail(outro.email) !== normalizeEmail(email)
            ? [`Outro e-mail: ${outro.email}`]
            : []),
    ]);
    const notes = unicos([...todos.map(({ notes }) => notes?.trim() || undefined), ...sobras]).join('\n');
    const tags = todos.flatMap(({ tags = [] }) => tags).reduce<string[]>(adicionarTag, []);
    const evento = createEvent(
        'edicao',
        `Cadastro juntado com ${outros.map(({ name }) => name).join(', ')}`,
        now.toISOString(),
    );

    return {
        ...principal,
        phone,
        email,
        hasWhatsApp:
            todos.some(({ hasWhatsApp, phone: own }) => hasWhatsApp && own === phone) ||
            principal.hasWhatsApp,
        createdAt: todos.map(({ createdAt }) => createdAt).toSorted()[0],
        updatedAt: now.toISOString(),
        response: principal.response ?? outros.find(({ response }) => response)?.response,
        specialist: principal.specialist ?? outros.find(({ specialist }) => specialist)?.specialist,
        notes: notes || undefined,
        tags: tags.length ? tags : undefined,
        nextFollowUpAt: comRetorno?.nextFollowUpAt,
        followUpNote: comRetorno?.followUpNote,
        followUpTime: comRetorno?.followUpTime,
        followUpMinutes: comRetorno?.followUpMinutes,
        followUpChannel: comRetorno?.followUpChannel,
        history: [...todos.flatMap(({ history }) => history), evento].toSorted((a, b) =>
            a.date.localeCompare(b.date),
        ),
    };
};
