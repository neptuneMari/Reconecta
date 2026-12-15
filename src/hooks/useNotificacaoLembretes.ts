import { useEffect, useRef } from 'react';
import type { Cliente } from '../types/cliente';
import { descreverLembrete, getLembretes } from '../utils/lembretes';

export const notificacoesSuportadas = (): boolean =>
    typeof window !== 'undefined' && 'Notification' in window;

export const useNotificacaoLembretes = (
    clientes: Cliente[],
    minutos: number,
    now: Date,
    onOpen: (cliente: Cliente) => void,
): void => {
    const avisados = useRef(new Set<string>());
    const abrir = useRef(onOpen);
    useEffect(() => {
        abrir.current = onOpen;
    });

    useEffect(() => {
        if (!notificacoesSuportadas() || Notification.permission !== 'granted') return;
        getLembretes(clientes, minutos, now)
            .filter(({ chave }) => !avisados.current.has(chave))
            .forEach((lembrete) => {
                avisados.current.add(lembrete.chave);
                const notificacao = new Notification('Reconecta', {
                    body: descreverLembrete(lembrete),
                    tag: lembrete.chave,
                });
                notificacao.onclick = () => {
                    window.focus();
                    abrir.current(lembrete.cliente);
                    notificacao.close();
                };
            });
    }, [clientes, minutos, now]);
};
