import { Card, CardContent } from "@/components/ui/card";
import { Clock, AlertCircle, CheckCircle2, Calendar } from "lucide-react";
import { useAgenda } from "../hooks/use-agenda";
import { isAfter, isBefore, startOfDay, endOfDay } from "date-fns";

export function DeadlineDashboard() {
  const { data: events } = useAgenda();

  const today = new Date();
  const startOfToday = startOfDay(today);
  const endOfToday = endOfDay(today);

  const stats = {
    today:
      events?.filter(
        (e) =>
          isAfter(new Date(e.start_time), startOfToday) &&
          isBefore(new Date(e.start_time), endOfToday),
      ).length || 0,
    overdue:
      events?.filter(
        (e) => e.status !== "completed" && isBefore(new Date(e.start_time), startOfToday),
      ).length || 0,
    upcoming: events?.filter((e) => isAfter(new Date(e.start_time), endOfToday)).length || 0,
    completed: events?.filter((e) => e.status === "completed").length || 0,
  };

  return (
    <div className="grid gap-4 md:grid-cols-4">
      <Card className="bg-red-500/5 border-red-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-red-600 uppercase tracking-wider">
                Atrasados
              </p>
              <h3 className="text-2xl font-bold text-red-700">{stats.overdue}</h3>
            </div>
            <AlertCircle className="h-8 w-8 text-red-500 opacity-20" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-blue-500/5 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                Para Hoje
              </p>
              <h3 className="text-2xl font-bold text-blue-700">{stats.today}</h3>
            </div>
            <Clock className="h-8 w-8 text-blue-500 opacity-20" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-yellow-500/5 border-yellow-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-yellow-600 uppercase tracking-wider">
                Próximos
              </p>
              <h3 className="text-2xl font-bold text-yellow-700">{stats.upcoming}</h3>
            </div>
            <Calendar className="h-8 w-8 text-yellow-500 opacity-20" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-green-500/5 border-green-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-green-600 uppercase tracking-wider">
                Concluídos
              </p>
              <h3 className="text-2xl font-bold text-green-700">{stats.completed}</h3>
            </div>
            <CheckCircle2 className="h-8 w-8 text-green-500 opacity-20" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
