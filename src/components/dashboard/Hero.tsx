import { ArrowRight, FileSpreadsheet, Mail, MessageCircle, Rocket } from 'lucide-react';
import { useSettings } from '../../context/useSettings';
import { Banner, Content, Highlight, Cta, Illustration, Tile } from './Hero.styles';
import { theme } from '../../styles/theme';

interface HeroProps {
    onStart: () => void;
}

export const Hero = ({ onStart }: HeroProps) => {
    const { name } = useSettings().settings.company;

    return (
        <Banner aria-labelledby="hero-title">
            <Content>
                <h1 id="hero-title">
                    Boas-vindas à <Highlight>{name}!</Highlight>
                </h1>
                <p>
                    Confira quem tem WhatsApp, envie a mensagem ou a proposta por e-mail e acompanhe as
                    respostas, de forma simples e organizada.
                </p>
                <Cta onClick={onStart}>
                    <Rocket size={18} aria-hidden="true" />
                    Começar agora
                    <ArrowRight size={18} aria-hidden="true" />
                </Cta>
            </Content>

            <Illustration aria-hidden="true">
                <Tile $color={theme.colors.whatsapp}>
                    <MessageCircle size={34} />
                </Tile>
                <Tile $color={theme.colors.primary}>
                    <Mail size={34} />
                </Tile>
                <Tile $color={theme.colors.excel}>
                    <FileSpreadsheet size={34} />
                </Tile>
            </Illustration>
        </Banner>
    );
};
