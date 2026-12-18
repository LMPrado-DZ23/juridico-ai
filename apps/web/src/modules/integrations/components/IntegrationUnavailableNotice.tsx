import { AlertCircle } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

type IntegrationUnavailableNoticeProps = {
  children: React.ReactNode;
};

export function IntegrationUnavailableNotice({ children }: IntegrationUnavailableNoticeProps) {
  return (
    <Card className="border-amber-200 bg-amber-50/50" role="status">
      <CardContent className="flex items-start gap-3 pt-6 text-sm text-amber-950">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
        <p>{children}</p>
      </CardContent>
    </Card>
  );
}
