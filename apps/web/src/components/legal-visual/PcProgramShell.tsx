import { useContext, type ComponentProps, type ReactNode } from "react";
import { MainLandmarkContext } from "../layout/main-landmark-context";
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
  const withinMain = useContext(MainLandmarkContext);
  const Content = withinMain ? "div" : "main";
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PcProgramHeader {...header} />
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <PcProgramNavigation {...navigation} />
        <Content className="min-w-0 flex-1">
          <MainLandmarkContext.Provider value>{children}</MainLandmarkContext.Provider>
        </Content>
      </div>
    </div>
  );
}
