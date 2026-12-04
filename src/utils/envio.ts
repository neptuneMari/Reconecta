import type { Cliente } from '../types/cliente';
import type { ConfiguracoesAvisos } from '../types/configuracoes';
import { pluralize } from './format';

const BUSINESS_DAYS = new Set([1, 2, 3, 4, 5]);
const OPENING_HOUR = 8;
const CLOSING_HOUR = 20;

const isSameDay = (iso: string, now: Date) => new Date(iso).toDateString() === now.toDateString();

export const countEnviadosHoje = (clientes: Cliente[], now: Date = new Date()): number =>
    clientes.reduce(
        (total, { history }) =>
            total + history.filter(({ type, date }) => type === 'whatsapp' && isSameDay(date, now)).length,
        0,
    );

export const isBusinessHours = (now: Date = new Date()): boolean =>
    BUSINESS_DAYS.has(now.getDay()) && now.getHours() >= OPENING_HOUR && now.getHours() < CLOSING_HOUR;

export const getAvisosEnvio = (
    sentToday: number,
    { dailyLimit, businessHoursEnabled }: Pick<ConfiguracoesAvisos, 'dailyLimit' | 'businessHoursEnabled'>,
    now: Date = new Date(),
): string[] => [
    ...(dailyLimit > 0 && sentToday >= dailyLimit
        ? [
              `Você já enviou ${pluralize(sentToday, 'mensagem', 'mensagens')} hoje (limite: ${dailyLimit}). Muitos envios no mesmo dia aumentam o risco de denúncia e de bloqueio do número.`,
          ]
        : []),
    ...(businessHoursEnabled && !isBusinessHours(now)
        ? [
              `Fora do horário comercial (segunda a sexta, das ${OPENING_HOUR}h às ${CLOSING_HOUR}h). Mensagem de empresa nesse horário costuma virar denúncia; se puder, envie no próximo dia útil.`,
          ]
        : []),
];
