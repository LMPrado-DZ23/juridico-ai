import type { ComponentProps, ReactNode } from "react";
import { PcProgramHeader } from "./PcProgramHeader";
import { PcProgramNavigation } from "./PcProgramNavigation";

/** Composição optativa para rotas do programa PC. A rota mantém a autenticação e a autorização. */
export function PcProgramShell({
  header,
  navigation,
  children,
}: {
  header: ComponentProps<typeof PcProgramHeader>;
  navigation: ComponentProps<typeof PcProgramNavigation>;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PcProgramHeader {...header} />
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <PcProgramNavigation {...navigation} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
