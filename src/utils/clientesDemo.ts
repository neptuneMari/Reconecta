import type {
    RespostaCliente,
    CanalContato,
    EventoCliente,
    TipoEvento,
    Cliente,
    RegistroAgendamento,
    StatusContato,
} from '../types/cliente';
import { toChaveDia } from './agenda';
import { formatClock } from './format';
import { normalizeText } from './busca';

export const seededRandom = (seed: number) => {
    let state = seed >>> 0;
    return (): number => {
        state = (state + 0x6d2b79f5) >>> 0;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
};

const FIRST_NAMES = [
    'Ana',
    'Bruno',
    'Carla',
    'Diego',
    'Eduarda',
    'Felipe',
    'Gabriela',
    'Henrique',
    'Isabela',
    'João',
    'Larissa',
    'Marcos',
    'Natália',
    'Otávio',
    'Paula',
    'Rafael',
    'Sofia',
    'Thiago',
    'Vanessa',
    'Lucas',
    'Beatriz',
    'Caio',
    'Juliana',
    'Pedro',
    'Renata',
    'Gustavo',
    'Camila',
    'André',
    'Letícia',
    'Mateus',
];
const LAST_NAMES = [
    'Almeida',
    'Barbosa',
    'Cardoso',
    'Duarte',
    'Ferreira',
    'Gomes',
    'Lima',
    'Martins',
    'Nogueira',
    'Oliveira',
    'Pereira',
    'Ribeiro',
    'Santos',
    'Teixeira',
    'Vieira',
    'Moura',
    'Rocha',
    'Freitas',
];
const SPECIALISTS = ['Carlos Mendes', 'Juliana Prado'];
const RESPONSIBLES = ['Ana', 'Bruno'];
const TAGS = ['VIP', 'Indicação', 'Retorno em janeiro', 'Prefere à tarde'];

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

const slug = (text: string): string => normalizeText(text).replace(/[^a-z]+/g, '.');

interface OpcoesDemo {
    total?: number;
    now?: Date;
    seed?: number;
}

export const buildClientesDemo = ({
    total = 48,
    now = new Date(),
    seed = 2026,
}: OpcoesDemo = {}): Cliente[] => {
    const random = seededRandom(seed);
    const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
    const chance = (probability: number): boolean => random() < probability;
    const end = now.getTime();
    let counter = 0;

    const at = (base: number, startHour: number, spread: number): number => {
        const date = new Date(base);
        date.setHours(startHour + Math.floor(random() * spread), Math.floor(random() * 60), 0, 0);
        return Math.min(date.getTime(), end - 5 * 60 * 1000);
    };

    return Array.from({ length: total }, (_, index) => {
        const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
        const name = `${firstName} ${pick(LAST_NAMES)}`;
        const created = at(end - Math.floor(random() * 30) * DAY, 9, 8);
        const history: EventoCliente[] = [];
        const event = (
            type: TipoEvento,
            time: number,
            description: string,
            extra: Partial<EventoCliente> = {},
        ) =>
            history.push({
                id: `demo-${index}-${(counter += 1)}`,
                date: new Date(time).toISOString(),
                type,
                description,
                ...extra,
            });

        const imported = chance(0.6);
        event(
            imported ? 'importacao' : 'cadastro',
            created,
            imported ? 'Importado da planilha clientes-antigos.xlsx' : 'Cliente cadastrado',
        );

        const hasEmail = chance(0.7);
        const email = hasEmail ? `${slug(name)}@example.com` : undefined;
        const phone = `55119${String(80000000 + index * 7919).slice(0, 8)}`;

        let status: StatusContato = 'Pendente';
        let channel: CanalContato = 'Nenhum';
        let response: RespostaCliente | undefined;
        let specialist: string | undefined;
        let failureReason: string | undefined;
        let nextFollowUpAt: string | undefined;
        const anteriores: RegistroAgendamento[] = [];
        const encerrar = (time: number, situacao: RegistroAgendamento['situacao'], note?: string) => {
            const date = new Date(time);
            anteriores.push({
                id: `demo-${index}-ag-${anteriores.length}`,
                date: toChaveDia(date),
                time: formatClock(date.getHours() * 60 + date.getMinutes()),
                channel: 'whatsapp',
                situacao,
                encerradoEm: date.toISOString(),
                ...(note && { note }),
                ...(situacao === 'concluido' && index % 2 === 0 && { confirmado: true }),
            });
        };
        let message = '';
        const roll = random();
        const contactTime = Math.min(created + Math.floor(random() * 2) * DAY + 2 * HOUR, end - HOUR);

        if (roll < 0.16 || contactTime <= created) {
        } else if (roll < 0.21) {
            status = 'Sem contato';
            failureReason = 'Número sem WhatsApp e cliente sem e-mail';
            event('sem-contato', contactTime, `Sem envio: ${failureReason}`);
        } else if (roll < 0.24) {
            status = 'Não deseja contato';
            failureReason = 'Cliente pediu para não ser contatado';
            event('bloqueio', contactTime, 'Cliente pediu para não ser contatado');
        } else {
            const byEmail = hasEmail && chance(0.28);
            channel = byEmail ? 'E-mail' : 'WhatsApp';
            status = byEmail ? 'E-mail enviado' : 'WhatsApp enviado';
            message = byEmail
                ? 'Proposta enviada por e-mail.'
                : `Oi, ${firstName}, tudo bem? Como você já foi nosso cliente, lembrei de você...`;
            event(
                byEmail ? 'email' : 'whatsapp',
                contactTime,
                byEmail
                    ? `Proposta enviada por e-mail para ${email} · modelo: Retomar contato com ex-clientes`
                    : 'Proposta enviada pelo WhatsApp',
                byEmail
                    ? {
                          proposalTemplateName: 'Retomar contato com ex-clientes',
                          messageCategory: 'Proposta por e-mail',
                      }
                    : { messageCategory: 'Primeiro contato', message },
            );

            const answer = random();
            const answerTime = at(
                contactTime + (1 + Math.floor(random() * 3)) * DAY,
                10,
                chance(0.6) ? 2 : 8,
            );
            if (answer < 0.36 || answerTime >= end) {
                response = 'Aguardando resposta';
                const followUpTime = contactTime + 4 * DAY;
                if (chance(0.5) && followUpTime < end) {
                    const quando = at(followUpTime, 9, 6);
                    event('whatsapp', quando, 'Proposta enviada pelo WhatsApp (retorno)', {
                        messageCategory: 'Retorno',
                    });
                    encerrar(quando, 'concluido');
                } else if (chance(0.3)) {
                    nextFollowUpAt = new Date(end + (1 + Math.floor(random() * 4)) * DAY).toISOString();
                    event(
                        'edicao',
                        contactTime + HOUR,
                        `Retorno agendado para ${new Date(nextFollowUpAt).toLocaleDateString('pt-BR')}`,
                    );
                }
            } else if (byEmail && answer < 0.6) {
                response = 'Não recebe e-mail';
                event('resposta', answerTime, 'Resposta registrada: Não recebe e-mail');
            } else if (answer < 0.6) {
                response = 'Não interessado';
                if (index % 3 === 0) encerrar(answerTime, 'cancelado', 'Disse que não tem interesse');
                event('resposta', answerTime, 'Resposta registrada: Não interessado');
            } else {
                event('resposta', answerTime, 'Resposta registrada: Interessado');
                response = 'Interessado';
                const forwardTime = answerTime + 3 * HOUR;
                if (chance(0.55) && forwardTime < end) {
                    response = 'Encaminhado ao especialista';
                    specialist = pick(SPECIALISTS);
                    event(
                        'resposta',
                        forwardTime,
                        `Resposta registrada: Encaminhado ao especialista (${specialist})`,
                    );
                }
            }
        }

        const updated = history.at(-1)?.date ?? new Date(created).toISOString();

        return {
            id: `demo-${index + 1}`,
            createdAt: new Date(created).toISOString(),
            updatedAt: updated,
            name,
            phone,
            hasWhatsApp: channel === 'WhatsApp',
            email,
            channel,
            status,
            failureReason,
            response,
            specialist,
            responsible: status === 'Pendente' ? undefined : pick(RESPONSIBLES),
            tags: chance(0.2) ? [pick(TAGS)] : undefined,
            nextFollowUpAt,
            ...(anteriores.length && { agendamentosAnteriores: anteriores }),
            message,
            history,
        } satisfies Cliente;
    });
};

export const duplicadoDeExemplo = (clientes: Cliente[]): Cliente | undefined => {
    const original = clientes.find(({ email, phone }) => email && phone);
    if (!original) return undefined;
    const quando = new Date(Date.parse(original.createdAt) - 20 * DAY).toISOString();
    return {
        id: 'demo-duplicado',
        createdAt: quando,
        updatedAt: quando,
        name: original.name,
        hasWhatsApp: false,
        email: original.email,
        channel: 'E-mail',
        status: 'Pendente',
        message: '',
        tags: ['Indicação'],
        history: [
            {
                id: 'demo-duplicado-1',
                date: quando,
                type: 'importacao',
                description: 'Importado da planilha clientes-2025.xlsx',
            },
        ],
    };
};
