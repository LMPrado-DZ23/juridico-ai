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
        process.env.NEXT_PUBLIC_DZ23_SITE_URL ?? "https://dz23juridico.com.br";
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
            <Image
                src="/dz23-logo-light.png"
                alt=""
                aria-hidden="true"
                width={1954}
                height={455}
                priority
                className={`block h-auto w-full dark:hidden ${iconClassName}`}
            />
            <Image
                src="/dz23-logo-dark.png"
                alt=""
                aria-hidden="true"
                width={1954}
                height={455}
                priority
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
