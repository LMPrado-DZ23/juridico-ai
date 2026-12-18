import { useState } from 'react';
import { useBiExecutiveSummary, useBiFinancialEvolution, useBiProcessDistribution, useBiProductivityStats, useBiRevenueBreakdown } from '../hooks/useBiData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RevenueEvolutionChart, DistributionPieChart, ProductivityLawyerChart } from '../components/Charts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Users, 
  UserPlus, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  Download, 
  Filter,
  Briefcase
} from 'lucide-react';
import { format } from 'date-fns';

export const BiDashboardPage = () => {
  const [startDate, setStartDate] = useState(format(new Date(new Date().getFullYear(), 0, 1), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const { data: summary } = useBiExecutiveSummary(startDate, endDate);
  const { data: evolution } = useBiFinancialEvolution(startDate, endDate);
  const { data: areaDist } = useBiProcessDistribution('area');
  const { data: lawyerDist } = useBiProcessDistribution('lawyer');
  const { data: productivity } = useBiProductivityStats(startDate, endDate);
  const { data: revenueByArea } = useBiRevenueBreakdown('area');
  const { data: revenueByClient } = useBiRevenueBreakdown('client');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const handleExport = () => {
    // Basic CSV export logic simulation
    const data = [
      ['KPI', 'Valor'],
      ['Clientes Ativos', summary?.active_clients],
      ['Novos Clientes', summary?.new_clients],
      ['Receita Total', summary?.total_revenue],
      ['Taxa de Conversão', `${summary?.conversion_rate?.toFixed(2)}%`],
      ['Tempo Médio Resolução', `${summary?.avg_resolution_days?.toFixed(0)} dias`]
    ];
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + data.map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bi_dashboard_${startDate}_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Business Intelligence</h1>
          <p className="text-muted-foreground">Dashboards executivos e indicadores de performance</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-card p-2 rounded-lg border shadow-sm">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Input 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)}
              className="w-40 border-none h-8"
            />
            <span className="text-muted-foreground">até</span>
            <Input 
              type="date" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)}
              className="w-40 border-none h-8"
            />
          </div>
          <Button onClick={handleExport} variant="outline">
            <Download className="mr-2 h-4 w-4" /> Exportar
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Clientes Ativos</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.active_clients ?? 0}</div>
            <p className="text-xs text-muted-foreground">Total acumulado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Novos Clientes</CardTitle>
            <UserPlus className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.new_clients ?? 0}</div>
            <p className="text-xs text-green-500">No período selecionado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Faturamento (Pago)</CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary?.total_revenue ?? 0)}</div>
            <p className="text-xs text-muted-foreground">Recebido no período</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.conversion_rate?.toFixed(2) ?? 0}%</div>
            <p className="text-xs text-muted-foreground">Leads vs Ativos</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-6">
        <RevenueEvolutionChart data={evolution ?? []} />
        
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Resumo Adicional</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-sm">Tempo Médio Resolução</span>
              </div>
              <span className="font-bold">{summary?.avg_resolution_days?.toFixed(0) ?? 0} dias</span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" />
                <span className="text-sm">Honorários Pendentes</span>
              </div>
              <span className="font-bold text-orange-600">{formatCurrency(summary?.pending_revenue ?? 0)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <DistributionPieChart data={areaDist ?? []} title="Processos por Área" />
        <DistributionPieChart data={lawyerDist ?? []} title="Processos por Advogado" />
      </div>

      {/* Revenue Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <DistributionPieChart data={revenueByArea ?? []} title="Receita por Área" />
        <DistributionPieChart data={revenueByClient ?? []} title="Top 10 Receita por Cliente" />
      </div>

      {/* Productivity */}
      <div className="grid grid-cols-1 gap-6">
        <ProductivityLawyerChart data={productivity ?? []} />
      </div>
    </div>
  );
};
