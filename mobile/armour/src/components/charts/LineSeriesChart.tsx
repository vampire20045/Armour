import { useMemo, useState } from "react";
import { View, Text, StyleSheet, LayoutChangeEvent } from "react-native";
import Svg, { Line, Polyline } from "react-native-svg";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";
import type { HistoryPoint } from "@/types/armour";

type SeriesDef = { key: keyof HistoryPoint; color: string; label?: string };

type Props = {
  title: string;
  subtitle?: string;
  data: HistoryPoint[];
  series: SeriesDef[];
  height?: number;
};

function collectNumericValues(points: HistoryPoint[], key: keyof HistoryPoint): number[] {
  return points
    .map((p) => p[key])
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
}

const CHART_PAD = { top: 12, bottom: 10, left: 4, right: 4 };
const GRID_LINES = 4;

export function LineSeriesChart({ title, subtitle, data, series, height = 192 }: Props) {
  const [width, setWidth] = useState(300);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setWidth(Math.floor(w));
  };

  const polylines = useMemo(() => {
    if (data.length < 2 || series.length === 0) return [];

    const slice = data.slice(-80);
    const allVals: number[] = [];
    for (const s of series) {
      allVals.push(...collectNumericValues(slice, s.key));
    }
    if (allVals.length === 0) return [];

    let min = Math.min(...allVals);
    let max = Math.max(...allVals);
    if (min === max) {
      min -= 1;
      max += 1;
    }

    const innerH = height - CHART_PAD.top - CHART_PAD.bottom;
    const innerW = width - CHART_PAD.left - CHART_PAD.right;

    return series
      .map((s) => {
        const pts: string[] = [];
        slice.forEach((pt, i) => {
          const v = pt[s.key];
          if (typeof v !== "number" || !Number.isFinite(v)) return;
          const x = CHART_PAD.left + (i / Math.max(slice.length - 1, 1)) * innerW;
          const t = (v - min) / (max - min);
          const y = CHART_PAD.top + (1 - t) * innerH;
          pts.push(`${x},${y}`);
        });
        if (pts.length < 2) return null;
        return { points: pts.join(" "), color: s.color, label: s.label ?? String(s.key) };
      })
      .filter((p): p is { points: string; color: string; label: string } => p !== null);
  }, [data, series, width, height]);

  const innerH = height - CHART_PAD.top - CHART_PAD.bottom;
  const innerW = width - CHART_PAD.left - CHART_PAD.right;
  const sampleLabel =
    data.length < 2
      ? "Awaiting samples"
      : `${Math.min(data.length, 80)} points · rolling window`;

  return (
    <View style={styles.card} onLayout={onLayout}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle ?? sampleLabel}</Text>
        </View>
      </View>

      <View style={[styles.chartBox, { height }]}>
        {polylines.length > 0 ? (
          <Svg width={width} height={height}>
            {Array.from({ length: GRID_LINES + 1 }).map((_, i) => {
              const y = CHART_PAD.top + (i / GRID_LINES) * innerH;
              return (
                <Line
                  key={`g-${i}`}
                  x1={CHART_PAD.left}
                  y1={y}
                  x2={CHART_PAD.left + innerW}
                  y2={y}
                  stroke={colors.chartGrid}
                  strokeWidth={1}
                />
              );
            })}
            {polylines.map((pl, idx) => (
              <Polyline
                key={idx}
                points={pl.points}
                fill="none"
                stroke={pl.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
          </Svg>
        ) : (
          <View style={[styles.empty, { height }]} accessibilityRole="text">
            <Text style={styles.emptyTitle}>Chart unavailable</Text>
            <Text style={styles.emptySub}>
              Connect the data feed to plot this channel.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.legendRow}>
        {series.map((s, i) => (
          <View key={i} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text style={styles.legendText}>{s.label ?? String(s.key)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    marginBottom: space.md,
  },
  headerRow: { marginBottom: space.sm },
  title: {
    color: colors.text,
    fontSize: font.bodyMedium,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  subtitle: {
    color: colors.textDim,
    fontSize: font.overline,
    fontWeight: "600",
    marginTop: 4,
    letterSpacing: 0.2,
  },
  chartBox: {
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: colors.bgSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  empty: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: space.lg,
  },
  emptyTitle: {
    color: colors.textMuted,
    fontSize: font.bodyMedium,
    fontWeight: "700",
  },
  emptySub: {
    color: colors.textDim,
    fontSize: font.caption,
    marginTop: space.sm,
    textAlign: "center",
    lineHeight: 18,
    fontWeight: "500",
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.md,
    marginTop: space.md,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 3 },
  legendText: { color: colors.textMuted, fontSize: font.overline, fontWeight: "700" },
});
