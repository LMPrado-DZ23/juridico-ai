import Link from "next/link";
import { pillButtonUIClassName } from "@mike/ui";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-white flex items-center justify-center px-4">
            <div className="text-center max-w-md">
                <h1 className="text-3xl font-eb-garamond font-light text-gray-900 mb-3">
                    Página não encontrada
                </h1>
                <p className="text-[0.9375rem] text-gray-500 leading-relaxed mb-8">
                    A página que você procura não existe ou foi movida.
                </p>

                <Link
                    href="/"
                    className={pillButtonUIClassName({
                        tone: "black",
                        size: "normal",
                    })}
                >
                    Ir para o início
                </Link>
            </div>
        </div>
    );
}
