"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface XpPoint {
  date: string;
  total: number;
  gained: number;
}

const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function XpChart({ data }: { data: XpPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
        <defs>
          <linearGradient id="xpFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--star)", stopOpacity: 0.26 }} />
            <stop offset="100%" style={{ stopColor: "var(--star)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--line)" strokeOpacity={0.6} />
        <XAxis
          dataKey="date"
          tickFormatter={fmtDate}
          tick={{ fill: "var(--ink-3)", fontSize: 12, style: { fontVariantNumeric: "tabular-nums" } }}
          axisLine={{ stroke: "var(--line)" }}
          tickLine={false}
          minTickGap={24}
        />
        <YAxis
          tick={{ fill: "var(--ink-3)", fontSize: 12, style: { fontVariantNumeric: "tabular-nums" } }}
          axisLine={false}
          tickLine={false}
          width={52}
          tickFormatter={(v: number) => v.toLocaleString("en-IN")}
        />
        <Tooltip
          cursor={{ stroke: "var(--ink-3)", strokeDasharray: "3 3" }}
          contentStyle={{
            background: "var(--sky-3)",
            border: "1px solid var(--line-strong)",
            borderRadius: 10,
            color: "var(--ink)",
            fontSize: 13,
          }}
          labelStyle={{ color: "var(--ink-2)" }}
          labelFormatter={(l) => fmtDate(String(l))}
          formatter={(v: number, _n, item) => [
            `${v.toLocaleString("en-IN")} XP (+${(item.payload as XpPoint).gained})`,
            "Total",
          ]}
        />
        <Area
          type="monotone"
          dataKey="total"
          stroke="var(--star)"
          strokeWidth={2}
          fill="url(#xpFill)"
          dot={false}
          activeDot={{ r: 4, stroke: "var(--sky-2)", strokeWidth: 2, fill: "var(--star)" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
