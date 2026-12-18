import { useState } from "react";
import { useAgenda } from "../hooks/use-agenda";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  MapPin, 
  Gavel, 
  Users, 
  Briefcase
} from "lucide-react";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths 
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { DeadlineDashboard } from "../components/DeadlineDashboard";
import { EventFormDialog } from "../components/EventFormDialog";
import { CalendarEvent } from "../types";

export function AgendaPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  
  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const { data: events, isLoading } = useAgenda({
    start: startDate.toISOString(),
    end: endDate.toISOString(),
  });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const getEventsForDay = (day: Date) => {
    return events?.filter(event => isSameDay(new Date(event.start_time), day)) || [];
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'hearing': return <Gavel className="h-3 w-3" />;
      case 'meeting': return <Users className="h-3 w-3" />;
      case 'deadline': return <Clock className="h-3 w-3" />;
      case 'task': return <Briefcase className="h-3 w-3" />;
      default: return null;
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'hearing': return 'bg-red-500/10 text-red-600 border-red-200';
      case 'meeting': return 'bg-blue-500/10 text-blue-600 border-blue-200';
      case 'deadline': return 'bg-yellow-500/10 text-yellow-600 border-yellow-200';
      case 'task': return 'bg-purple-500/10 text-purple-600 border-purple-200';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agenda Jurídica</h1>
          <p className="text-muted-foreground">Controle de audiências, prazos e reuniões.</p>
        </div>
        <PermissionGate permission="calendar.create">
          <Button className="rounded-full" onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Agendamento
          </Button>
        </PermissionGate>
      </div>

      <DeadlineDashboard />

      <div className="flex flex-col lg:grid lg:grid-cols-4 gap-6">


        {/* Calendar Side/Main */}
        <Card className="lg:col-span-3 shadow-sm border-none bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-4 space-y-0">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold capitalize">
                {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
              </h2>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" onClick={prevMonth} className="h-8 w-8 rounded-full">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())} className="h-8 rounded-full">
                  Hoje
                </Button>
                <Button variant="outline" size="icon" onClick={nextMonth} className="h-8 w-8 rounded-full">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="flex items-center bg-muted p-1 rounded-full">
              <Button 
                variant={view === 'month' ? 'secondary' : 'ghost'} 
                size="sm" 
                onClick={() => setView('month')}
                className="rounded-full h-8 text-xs px-4"
              >
                Mês
              </Button>
              <Button 
                variant={view === 'week' ? 'secondary' : 'ghost'} 
                size="sm" 
                onClick={() => setView('week')}
                className="rounded-full h-8 text-xs px-4"
              >
                Semana
              </Button>
              <Button 
                variant={view === 'day' ? 'secondary' : 'ghost'} 
                size="sm" 
                onClick={() => setView('day')}
                className="rounded-full h-8 text-xs px-4"
              >
                Dia
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* Calendar Grid */}
            {view === 'month' && (
              <div className="grid grid-cols-7 border-t border-l">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                  <div key={day} className="py-2 text-center text-xs font-semibold text-muted-foreground border-r border-b bg-muted/30">
                    {day}
                  </div>
                ))}
                {calendarDays.map((day, idx) => {
                  const dayEvents = getEventsForDay(day);
                  return (
                    <div 
                      key={idx} 
                      className={cn(
                        "min-h-[120px] p-2 border-r border-b transition-colors hover:bg-muted/10",
                        !isSameMonth(day, monthStart) && "bg-muted/20 text-muted-foreground",
                        isSameDay(day, new Date()) && "bg-primary/5"
                      )}
                    >
                      <span className={cn(
                        "inline-flex h-6 w-6 items-center justify-center text-xs rounded-full mb-1",
                        isSameDay(day, new Date()) ? "bg-primary text-primary-foreground font-bold" : ""
                      )}>
                        {format(day, 'd')}
                      </span>
                      <div className="space-y-1">
                        {dayEvents.slice(0, 3).map(event => (
                          <div 
                            key={event.id} 
                            onClick={(e) => { e.stopPropagation(); setSelectedEvent(event); setIsDialogOpen(true); }}
                            className={cn(
                              "px-1.5 py-0.5 text-[10px] rounded border truncate flex items-center gap-1 cursor-pointer",
                              getEventTypeColor(event.type)
                            )}
                            title={event.title}
                          >
                            {getEventTypeIcon(event.type)}
                            <span className="truncate">{event.title}</span>
                          </div>
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="text-[9px] text-muted-foreground text-center font-medium mt-1">
                            + {dayEvents.length - 3} mais
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {view === 'week' && (
              <div className="overflow-hidden">
                <div className="grid grid-cols-8 border-b bg-muted/30">
                  <div className="p-3 text-[10px] text-muted-foreground font-bold border-r uppercase tracking-wider">Horário</div>
                  {eachDayOfInterval({
                    start: startOfWeek(currentDate, { weekStartsOn: 0 }),
                    end: endOfWeek(currentDate, { weekStartsOn: 0 })
                  }).map(day => (
                    <div key={day.toString()} className={cn(
                      "p-3 text-center border-r",
                      isSameDay(day, new Date()) ? "bg-primary/5" : ""
                    )}>
                      <p className="text-[10px] text-muted-foreground font-bold uppercase">{format(day, 'EEE', { locale: ptBR })}</p>
                      <p className={cn("text-lg font-bold", isSameDay(day, new Date()) ? "text-primary" : "")}>{format(day, 'd')}</p>
                    </div>
                  ))}
                </div>
                <div className="overflow-y-auto max-h-[600px] custom-scrollbar">
                  {Array.from({ length: 14 }, (_, i) => i + 7).map(hour => (
                    <div key={hour} className="grid grid-cols-8 border-b min-h-[60px]">
                      <div className="p-2 text-xs text-muted-foreground border-r flex items-start pt-2 font-mono justify-center">{hour}:00</div>
                      {eachDayOfInterval({
                        start: startOfWeek(currentDate, { weekStartsOn: 0 }),
                        end: endOfWeek(currentDate, { weekStartsOn: 0 })
                      }).map(day => {
                        const hourEvents = events?.filter(ev => {
                          const evDate = new Date(ev.start_time);
                          return isSameDay(evDate, day) && evDate.getHours() === hour;
                        }) || [];
                        return (
                          <div key={day.toString()} className={cn(
                            "border-r p-1 relative",
                            isSameDay(day, new Date()) ? "bg-primary/5" : ""
                          )}>
                            {hourEvents.map(ev => (
                              <div 
                                key={ev.id}
                                onClick={() => { setSelectedEvent(ev); setIsDialogOpen(true); }}
                                className={cn("px-2 py-1 text-[10px] rounded cursor-pointer truncate font-medium mb-1 border", getEventTypeColor(ev.type))}
                              >
                                {ev.title}
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {view === 'day' && (
              <div className="overflow-hidden">
                <div className="border-b p-4 bg-muted/10">
                  <h3 className="font-bold text-lg">{format(currentDate, "EEEE, d 'de' MMMM", { locale: ptBR })}</h3>
                </div>
                <div className="overflow-y-auto max-h-[600px] custom-scrollbar">
                  {Array.from({ length: 14 }, (_, i) => i + 7).map(hour => {
                    const hourEvents = events?.filter(ev => {
                      const evDate = new Date(ev.start_time);
                      return isSameDay(evDate, currentDate) && evDate.getHours() === hour;
                    }) || [];
                    return (
                      <div key={hour} className="flex border-b min-h-[64px]">
                        <div className="w-20 p-4 text-xs text-muted-foreground border-r font-mono flex-shrink-0 flex items-center justify-center">{hour}:00</div>
                        <div className="flex-1 p-2 space-y-1">
                          {hourEvents.map(ev => (
                            <div 
                              key={ev.id}
                              onClick={() => { setSelectedEvent(ev); setIsDialogOpen(true); }}
                              className={cn("px-4 py-3 rounded-xl cursor-pointer text-sm font-semibold flex items-center gap-3 border shadow-sm", getEventTypeColor(ev.type))}
                            >
                              {getEventTypeIcon(ev.type)}
                              <span className="flex-1 truncate">{ev.title}</span>
                              {ev.location && <span className="text-[10px] opacity-70 truncate max-w-[150px] uppercase font-bold tracking-wider">{ev.location}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info / Legend Side */}
        <div className="space-y-6">
          <Card className="shadow-sm border-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Próximos Compromissos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="text-sm text-muted-foreground italic">Carregando...</div>
              ) : events?.length === 0 ? (
                <div className="text-sm text-muted-foreground italic">Nenhum compromisso.</div>
              ) : (
                events?.slice(0, 5).map(event => (
                  <div key={event.id} className="flex gap-3 group">
                    <div className={cn(
                      "w-1 shrink-0 rounded-full",
                      event.type === 'hearing' ? 'bg-red-500' :
                      event.type === 'meeting' ? 'bg-blue-500' :
                      event.type === 'deadline' ? 'bg-yellow-500' : 'bg-purple-500'
                    )} />
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground font-medium">
                        {format(new Date(event.start_time), "dd 'de' MMM, HH:mm", { locale: ptBR })}
                      </p>
                      <h4 
                        className="text-sm font-bold group-hover:text-primary transition-colors cursor-pointer"
                        onClick={() => { setSelectedEvent(event); setIsDialogOpen(true); }}
                      >
                        {event.title}
                      </h4>
                      {event.location && (
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <MapPin className="h-3 w-3" /> {event.location}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="shadow-sm border-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Legenda</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <Badge variant="outline" className="h-2 w-2 p-0 rounded-full bg-red-500 border-none" />
                <span>Audiências</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Badge variant="outline" className="h-2 w-2 p-0 rounded-full bg-blue-500 border-none" />
                <span>Reuniões</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Badge variant="outline" className="h-2 w-2 p-0 rounded-full bg-yellow-500 border-none" />
                <span>Prazos</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Badge variant="outline" className="h-2 w-2 p-0 rounded-full bg-purple-500 border-none" />
                <span>Tarefas</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <EventFormDialog 
        open={isDialogOpen} 
        onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setSelectedEvent(null); }}
        event={selectedEvent}
      />
    </div>
  );
}

