import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { DailyClick } from "../../types";
import { EmptyState } from "../ui/EmptyState";
import { LineChart as LineChartIcon } from "lucide-react";

export function DailyClicksChart({ data }: { data: DailyClick[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={<LineChartIcon size={20} />}
        title="No clicks yet"
        description="Once people start using this link, daily click volume will show up here."
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="clicksGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3DDC97" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#3DDC97" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#2A3140" vertical={false} />
        <XAxis dataKey="date" stroke="#8B95A5" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="#8B95A5" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={{
            background: "#161B22",
            border: "1px solid #2A3140",
            borderRadius: 8,
            fontSize: 12,
            color: "#E6EDF3",
          }}
        />
        <Area type="monotone" dataKey="count" stroke="#3DDC97" strokeWidth={2} fill="url(#clicksGradient)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
