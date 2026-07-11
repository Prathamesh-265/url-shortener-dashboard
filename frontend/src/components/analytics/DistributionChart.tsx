import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { NamedCount } from "../../types";
import { EmptyState } from "../ui/EmptyState";
import { PieChart } from "lucide-react";

const COLORS = ["#3DDC97", "#F5A623", "#5B8DEF", "#C77DFF", "#F06464", "#4DD0E1"];

export function DistributionChart({ data, emptyLabel }: { data: NamedCount[]; emptyLabel: string }) {
  if (data.length === 0) {
    return <EmptyState icon={<PieChart size={20} />} title="No data yet" description={emptyLabel} />;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2A3140" horizontal={false} />
        <XAxis type="number" stroke="#8B95A5" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          stroke="#8B95A5"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          width={90}
        />
        <Tooltip
          contentStyle={{
            background: "#161B22",
            border: "1px solid #2A3140",
            borderRadius: 8,
            fontSize: 12,
            color: "#E6EDF3",
          }}
          cursor={{ fill: "rgba(255,255,255,0.03)" }}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
