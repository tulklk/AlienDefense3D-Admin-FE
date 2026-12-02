"use client";
import { useI18n } from "@/providers/locale-provider";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
export function MailChart({ data }: { data: { name: string; count: number }[] }) {
  const { t, number } = useI18n();
  const localized = data.map((item) => ({ ...item, name: t(item.name) }));
  return (
    <div
      className="chart-wrap"
      role="img"
      aria-label={localized.map((item) => item.name + " " + number(item.count)).join(", ")}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={localized} margin={{ top: 8, right: 12, bottom: 3, left: -20 }}>
          <CartesianGrid stroke="#2c3b53" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#a6b8d0", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#a6b8d0", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#25364b" }}
            contentStyle={{ background: "#0e1829", border: "1px solid #30455e", borderRadius: 8 }}
            itemStyle={{ color: "#bceaf1" }}
          />
          <Bar
            dataKey="count"
            name={t("Transmissions")}
            fill="#56ddea"
            radius={[6, 6, 0, 0]}
            maxBarSize={42}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
