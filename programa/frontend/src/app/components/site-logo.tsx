import Link from "next/link";

interface SiteLogoProps {
    size?: "sm" | "md" | "lg" | "xl";
    className?: string;
    iconClassName?: string;
    animate?: boolean;
    asLink?: boolean;
}

export function SiteLogo({
    size = "md",
    className = "",
    iconClassName = "",
    animate = false,
    asLink = false,
}: SiteLogoProps) {
    const landingHref =
        process.env.NODE_ENV === "production"
            ? "https://dz23juridico.com.br"
            : "http://localhost:3000";
    const logoWidths = {
        sm: "w-[128px]",
        md: "w-[164px]",
        lg: "w-[228px]",
        xl: "w-[320px]",
    };

    const logo = (
        <h1
            aria-label="DZ23 Jurídico.IA"
            className={`flex items-center ${logoWidths[size]} ${
                animate ? "sidebar-fade-in" : ""
            } ${className}`}
        >
            <img
                src="/dz23-logo-light.png"
                alt=""
                aria-hidden="true"
                className={`block h-auto w-full dark:hidden ${iconClassName}`}
            />
            <img
                src="/dz23-logo-dark.png"
                alt=""
                aria-hidden="true"
                className={`hidden h-auto w-full dark:block ${iconClassName}`}
            />
        </h1>
    );

    if (asLink) {
        return (
            <Link
                href={landingHref}
                className="cursor-pointer hover:opacity-80 transition-opacity"
            >
                {logo}
            </Link>
        );
    }

    return logo;
}
