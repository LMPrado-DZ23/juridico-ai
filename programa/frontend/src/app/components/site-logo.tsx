import Link from "next/link";
import Image from "next/image";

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
    const logoSizes = {
        sm: "h-6",
        md: "h-8",
        lg: "h-11",
        xl: "h-14",
    };

    const logo = (
        <h1
            className={`flex items-center ${
                animate ? "sidebar-fade-in" : ""
            } ${className}`}
        >
            <Image
                src="/dz23-logo.png"
                alt="DZ23 Jurídico.IA"
                width={240}
                height={60}
                className={`${logoSizes[size]} w-auto max-w-full object-contain object-left ${iconClassName}`}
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
