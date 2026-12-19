import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d"];

type RevenuePoint = { month_year: string; revenue: number; expense: number };
type DistributionPoint = { label: string; value: number; name?: string };
type ProductivityPoint = {
  lawyer_name: string;
  tasks_completed: number;
  tasks_pending: number;
};

export const RevenueEvolutionChart = ({ data }: { data: RevenuePoint[] }) => (
  <Card className="col-span-4">
    <CardHeader>
      <CardTitle>Evolução Financeira (Receita vs Despesa)</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month_year" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="revenue" name="Receita" fill="#10b981" />
            <Bar dataKey="expense" name="Despesa" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </CardContent>
  </Card>
);

export const DistributionPieChart = ({
  data,
  title,
}: {
  data: DistributionPoint[];
  title: string;
}) => (
  <Card className="col-span-2">
    <CardHeader>
      <CardTitle>{title}</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              nameKey="label"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </CardContent>
  </Card>
);

export const ProductivityLawyerChart = ({ data }: { data: ProductivityPoint[] }) => (
  <Card className="col-span-4">
    <CardHeader>
      <CardTitle>Produtividade por Advogado (Tarefas)</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="lawyer_name" type="category" width={150} />
            <Tooltip />
            <Legend />
            <Bar dataKey="tasks_completed" name="Concluídas" stackId="a" fill="#10b981" />
            <Bar dataKey="tasks_pending" name="Pendentes" stackId="a" fill="#f59e0b" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </CardContent>
  </Card>
);
