import type { Metadata } from "next";
// Self-hosted Inter and EB Garamond; sets --font-inter and --font-eb-garamond.
import "./fonts/fonts.css";
import "./globals.css";
import { Providers } from "@/app/components/providers";
import { RouteMotion } from "@/app/components/RouteMotion";

export const metadata: Metadata = {
    metadataBase: new URL("https://dz23juridico.com.br"),
    title: "DZ23 Jurídico.IA",
    description:
        "Plataforma de inteligência jurídica com revisão humana e controle por empresa.",
    icons: {
        icon: [
            { url: "/icon.png", type: "image/png" },
            { url: "/favicon.ico" },
        ],
        apple: "/apple-touch-icon.png",
    },
    openGraph: {
        type: "website",
        url: "https://dz23juridico.com.br",
        siteName: "DZ23 Jurídico.IA",
        title: "DZ23 Jurídico.IA",
        description:
            "Plataforma de inteligência jurídica com revisão humana e controle por empresa.",
        images: [
            {
                url: "/link-image.jpg",
                width: 1200,
                height: 651,
                alt: "DZ23 Jurídico.IA",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "DZ23 Jurídico.IA",
        description:
            "Plataforma de inteligência jurídica com revisão humana e controle por empresa.",
        images: ["/link-image.jpg"],
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR">
            <body
                className="font-sans antialiased"
            >
                <Providers>
                    <RouteMotion>{children}</RouteMotion>
                </Providers>
            </body>
        </html>
    );
}
