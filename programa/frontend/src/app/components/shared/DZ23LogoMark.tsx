/** Pequena marca do produto usada no chrome do DZ23. */
export function DZ23LogoMark({
    size = 16,
    className = "",
    spin = false,
    error = false,
    done = false,
}: {
    size?: number;
    className?: string;
    spin?: boolean;
    error?: boolean;
    done?: boolean;
}) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- local product mark bundled with the app
        <img
            data-slot="dz23-logo-mark"
            data-testid="dz23-logo-mark"
            data-state={done ? "done" : error ? "error" : spin ? "active" : "idle"}
            src="/dz23-escudo.png"
            alt=""
            aria-hidden="true"
            className={`block object-contain ${spin ? "animate-spin" : ""} ${error ? "opacity-70" : ""} ${className}`}
            style={{ width: size, height: size }}
        />
    );
}
