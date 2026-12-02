import { ArrowRight, FileSpreadsheet, Mail, MessageCircle, Rocket } from 'lucide-react';
import { useSettings } from '../../context/useSettings';
import { Banner, Content, Highlight, Cta, Illustration, Tile } from './Hero.styles';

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
                <Tile $color="#128C4A">
                    <MessageCircle size={34} />
                </Tile>
                <Tile $color="#D7141A">
                    <Mail size={34} />
                </Tile>
                <Tile $color="#1D6F42">
                    <FileSpreadsheet size={34} />
                </Tile>
            </Illustration>
        </Banner>
    );
};
