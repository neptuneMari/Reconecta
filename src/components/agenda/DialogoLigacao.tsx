import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarClock, CheckCircle2, Phone } from 'lucide-react';
import {
    RESULTADOS_LIGACAO,
    type Agendamento,
    type Cliente,
    type ResultadoLigacao,
} from '../../types/cliente';
import { adiar, agendamentoDoCliente, descreverAgendamento, OPCOES_ADIAR } from '../../utils/agenda';
import { formatNormalizedPhone } from '../../utils/telefone';
import { Chip, Chips, Muted } from '../clientes/DetalheCliente.styles';
import { Resumo } from '../clientes/DialogoAgendarRetorno.styles';
import { Backdrop, Panel } from '../layout/DialogoBoasVindas.styles';
import { Button, ButtonRow } from '../ui/Button';

interface DialogoLigacaoProps {
    cliente: Cliente & { phone: string };
    onRegister: (resultado: ResultadoLigacao) => void;
    onReschedule: (agendamento: Agendamento) => void;
    onOpenCliente: () => void;
    onClose: () => void;
}

export const DialogoLigacao = ({
    cliente,
    onRegister,
    onReschedule,
    onOpenCliente,
    onClose,
}: DialogoLigacaoProps) => {
    const [resultado, setResultado] = useState<ResultadoLigacao>();
    const [adiadoPara, setAdiadoPara] = useState<Agendamento>();

    useEffect(() => {
        const root = document.getElementById('root');
        root?.setAttribute('inert', '');
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKey);
        return () => {
            root?.removeAttribute('inert');
            window.removeEventListener('keydown', handleKey);
        };
    }, [onClose]);

    const registrar = (value: ResultadoLigacao) => {
        onRegister(value);
        setResultado(value);
    };

    const adiarPara = (days: number) => {
        const novo = adiar(agendamentoDoCliente(cliente), days);
        onReschedule(novo);
        setAdiadoPara(novo);
    };

    return createPortal(
        <Backdrop
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <Panel as="div" role="dialog" aria-modal="true" aria-labelledby="call-dialog-title">
                <h2 id="call-dialog-title">Ligar para {cliente.name}</h2>
                {cliente.followUpNote && <p>O cliente disse: “{cliente.followUpNote}”</p>}

                {!resultado && (
                    <>
                        <Button as="a" href={`tel:+${cliente.phone}`} style={{ textDecoration: 'none' }}>
                            <Phone size={18} aria-hidden="true" />
                            {formatNormalizedPhone(cliente.phone)}
                        </Button>
                        <Muted id="call-result-label">Depois de ligar, como foi?</Muted>
                        <Chips role="group" aria-labelledby="call-result-label">
                            {RESULTADOS_LIGACAO.map((value) => (
                                <Chip key={value} $active={false} onClick={() => registrar(value)}>
                                    {value}
                                </Chip>
                            ))}
                        </Chips>
                        <ButtonRow>
                            <Button $variant="ghost" onClick={onClose}>
                                Cancelar
                            </Button>
                        </ButtonRow>
                    </>
                )}

                {resultado === 'Atendeu' && (
                    <>
                        <Resumo role="status">
                            <CheckCircle2 size={18} aria-hidden="true" />
                            <span>
                                Ligação registrada e retorno concluído. Anote o que o cliente respondeu na
                                ficha.
                            </span>
                        </Resumo>
                        <ButtonRow>
                            <Button $variant="ghost" onClick={onClose}>
                                Fechar
                            </Button>
                            <Button onClick={onOpenCliente}>Abrir ficha</Button>
                        </ButtonRow>
                    </>
                )}

                {resultado && resultado !== 'Atendeu' && (
                    <>
                        {adiadoPara ? (
                            <Resumo role="status">
                                <CalendarClock size={18} aria-hidden="true" />
                                <span>
                                    Retorno adiado para <strong>{descreverAgendamento(adiadoPara)}</strong>.
                                </span>
                            </Resumo>
                        ) : (
                            <>
                                <Muted>
                                    Ligação registrada ({resultado.toLowerCase()}).{' '}
                                    {resultado === 'Número errado'
                                        ? 'Confira o telefone na ficha.'
                                        : 'Quer tentar outro dia?'}
                                </Muted>
                                {resultado !== 'Número errado' && (
                                    <Chips role="group" aria-label="Adiar o retorno">
                                        {OPCOES_ADIAR.map(({ id, label, days }) => (
                                            <Chip key={id} $active={false} onClick={() => adiarPara(days)}>
                                                {label}
                                            </Chip>
                                        ))}
                                    </Chips>
                                )}
                            </>
                        )}
                        <ButtonRow>
                            <Button $variant="ghost" onClick={onOpenCliente}>
                                Abrir ficha
                            </Button>
                            <Button onClick={onClose}>{adiadoPara ? 'Fechar' : 'Deixar como está'}</Button>
                        </ButtonRow>
                    </>
                )}
            </Panel>
        </Backdrop>,
        document.body,
    );
};
