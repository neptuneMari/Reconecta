import { useId, useState } from 'react';
import { notificacoesSuportadas } from '../../hooks/useNotificacaoLembretes';
import { OPCOES_LEMBRETE } from '../../utils/lembretes';
import { Button } from '../ui/Button';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import type { ConfiguracoesAvisos } from '../../types/configuracoes';
import { List, Row, Switch, Days, Seletor } from './FormAvisos.styles';

const rotuloLembrete = (minutos: number) =>
    minutos === 0 ? 'Não avisar' : minutos === 60 ? '1 hora antes' : `${minutos} minutos antes`;

const LembreteRetorno = ({ value, onChange }: { value: number; onChange: (value: number) => void }) => {
    const [permissao, setPermissao] = useState(() =>
        notificacoesSuportadas() ? Notification.permission : 'denied',
    );
    return (
        <li>
            <Row>
                <div>
                    <strong id="lembrete-label">Lembrete antes do retorno</strong>
                    <small>
                        Para retornos com horário, o sino avisa antes da hora marcada.{' '}
                        {permissao === 'granted'
                            ? 'O navegador também mostra uma notificação, com o Reconecta aberto em alguma aba.'
                            : permissao === 'default'
                              ? 'Permita as notificações para ser avisada mesmo em outra aba.'
                              : 'As notificações do navegador estão bloqueadas; o aviso fica só no sino.'}
                    </small>
                    {permissao === 'default' && value > 0 && (
                        <div style={{ marginTop: 8 }}>
                            <Button
                                $variant="secondary"
                                onClick={() => void Notification.requestPermission().then(setPermissao)}
                            >
                                Permitir notificações
                            </Button>
                        </div>
                    )}
                </div>
                <Seletor
                    aria-labelledby="lembrete-label"
                    value={value}
                    onChange={({ target }) => onChange(Number(target.value))}
                >
                    {OPCOES_LEMBRETE.map((minutos) => (
                        <option key={minutos} value={minutos}>
                            {rotuloLembrete(minutos)}
                        </option>
                    ))}
                </Seletor>
            </Row>
        </li>
    );
};

interface ToggleProps {
    title: string;
    description: React.ReactNode;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

const Toggle = ({ title, description, checked, onChange }: ToggleProps) => {
    const id = useId();

    return (
        <li>
            <Row>
                <div>
                    <strong id={`${id}-label`}>{title}</strong>
                    <small>{description}</small>
                </div>
                <Switch
                    aria-labelledby={`${id}-label`}
                    checked={checked}
                    onChange={({ target }) => onChange(target.checked)}
                />
            </Row>
        </li>
    );
};

export const FormAvisos = () => {
    const { configuracoes, updateConfiguracoes } = useConfiguracoes();
    const { notifications } = configuracoes;

    const change = (changes: Partial<ConfiguracoesAvisos>) =>
        updateConfiguracoes({ notifications: { ...notifications, ...changes } });

    return (
        <List>
            <Toggle
                title="Retornos agendados e atrasados"
                description="Exibir compromissos vencidos ou previstos para hoje no sino."
                checked={notifications.scheduledEnabled !== false}
                onChange={(scheduledEnabled) => change({ scheduledEnabled })}
            />
            <Toggle
                title="Acompanhamento de especialistas"
                description="Sinalizar clientes encaminhados que ainda não possuem retorno agendado."
                checked={notifications.specialistReviewEnabled === true}
                onChange={(specialistReviewEnabled) => change({ specialistReviewEnabled })}
            />
            <LembreteRetorno
                value={notifications.reminderMinutes}
                onChange={(reminderMinutes) => change({ reminderMinutes })}
            />
            <Toggle
                title="Clientes sem resposta"
                checked={notifications.followUpEnabled}
                onChange={(followUpEnabled) => change({ followUpEnabled })}
                description={
                    <>
                        Avisar quando a proposta foi enviada há
                        <Days
                            type="number"
                            min={1}
                            max={60}
                            aria-label="Quantidade de dias"
                            value={notifications.followUpDays}
                            disabled={!notifications.followUpEnabled}
                            onChange={({ target }) =>
                                change({ followUpDays: Math.min(60, Math.max(1, Number(target.value) || 1)) })
                            }
                        />
                        dias ou mais, sem resposta.
                    </>
                }
            />
            <li>
                <Row>
                    <div>
                        <strong>Limite de retornos</strong>
                        <small>
                            Mandar no máximo
                            <Days
                                type="number"
                                min={0}
                                max={10}
                                aria-label="Quantidade máxima de retornos"
                                value={notifications.maxFollowUps}
                                onChange={({ target }) =>
                                    change({
                                        maxFollowUps: Math.min(
                                            10,
                                            Math.max(0, Math.trunc(Number(target.value)) || 0),
                                        ),
                                    })
                                }
                            />
                            {notifications.maxFollowUps === 1 ? 'retorno' : 'retornos'} para quem não
                            responde. Depois disso, o cliente sai da fila de retorno e dos avisos. Insistir
                            demais gera denúncias e pode bloquear o número no WhatsApp.
                        </small>
                    </div>
                </Row>
            </li>
            <Toggle
                title="Clientes novos"
                description="Avisar quando chegarem clientes nas últimas 24 horas, por importação ou cadastro."
                checked={notifications.newContactsEnabled}
                onChange={(newContactsEnabled) => change({ newContactsEnabled })}
            />
            <Toggle
                title="Pediram contato depois"
                description="Avisar quem pediu para falar mais tarde e ainda não tem dia marcado."
                checked={notifications.responsesEnabled}
                onChange={(responsesEnabled) => change({ responsesEnabled })}
            />
            <Toggle
                title="Clientes pendentes"
                description="Avisar quando houver clientes importados ainda não contatados."
                checked={notifications.pendingEnabled}
                onChange={(pendingEnabled) => change({ pendingEnabled })}
            />
            <Toggle
                title="Interessados sem encaminhamento"
                description="Avisar quando houver clientes interessados que ainda não foram passados ao especialista."
                checked={notifications.interestedEnabled}
                onChange={(interestedEnabled) => change({ interestedEnabled })}
            />
            <li>
                <Row>
                    <div>
                        <strong>Limite de mensagens por dia</strong>
                        <small>
                            Avisar depois de
                            <Days
                                type="number"
                                min={0}
                                max={500}
                                aria-label="Mensagens por dia"
                                value={notifications.dailyLimit}
                                onChange={({ target }) =>
                                    change({
                                        dailyLimit: Math.min(
                                            500,
                                            Math.max(0, Math.trunc(Number(target.value)) || 0),
                                        ),
                                    })
                                }
                            />
                            mensagens de WhatsApp no mesmo dia (0 = sem aviso). Muitos envios seguidos
                            aumentam o risco de bloqueio do número.
                        </small>
                    </div>
                </Row>
            </li>
            <Toggle
                title="Fora do horário comercial"
                description="Avisar ao enviar WhatsApp fora de segunda a sexta, das 8h às 20h."
                checked={notifications.businessHoursEnabled}
                onChange={(businessHoursEnabled) => change({ businessHoursEnabled })}
            />
            <Toggle
                title="Planilha desconectada"
                description="Avisar quando os cadastros não estiverem sendo salvos no Excel."
                checked={notifications.spreadsheetEnabled}
                onChange={(spreadsheetEnabled) => change({ spreadsheetEnabled })}
            />
        </List>
    );
};
