import { useEffect, useRef } from 'react';

/** Atualiza apenas atributos visuais, sem renderizar novamente as células. */
export function useTableScroll() {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const update = () => {
            element.toggleAttribute('data-scroll-left', element.scrollLeft > 1);
            element.toggleAttribute(
                'data-scroll-right',
                element.scrollWidth - element.clientWidth - element.scrollLeft > 1,
            );
        };
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : undefined;
        observer?.observe(element);
        const table = element.querySelector('table');
        if (table) observer?.observe(table);
        element.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
        return () => {
            observer?.disconnect();
            element.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    });
    return ref;
}
