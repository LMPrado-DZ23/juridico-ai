/** Pequena marca do produto usada no chrome do DZ23. */
export function DZ23LogoMark({ size = 16 }: { size?: number }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- local product mark bundled with the app
        <img
            data-slot="dz23-logo-mark"
            data-testid="dz23-logo-mark"
            src="/dz23-escudo.png"
            alt=""
            aria-hidden="true"
            className="block object-contain"
            style={{ width: size, height: size }}
        />
    );
}
