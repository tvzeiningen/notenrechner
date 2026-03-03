import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DisciplineFormula, Distance, Formula, Points, Time } from "../types";
import { Mars, Venus } from "lucide-react";

// this component is mostly AI generated

export default function FormulaGraph({ discipline, underground }: {
    discipline: DisciplineFormula<Time | Distance | Points>,
    underground?: string,
}) {
    const formulas = discipline.undergrounds == undefined
        ? discipline.formulas
        : underground != undefined
            ? discipline.undergrounds[underground]
            : undefined;
    if (formulas == undefined) return (<></>);

    const { male, female } = formulas;

    const xBoundsM = [reverseLinear(male)(0), reverseLinear(male)(10)];
    const xBoundsF = [reverseLinear(female)(0), reverseLinear(female)(10)];

    const xMin = Math.max(0, Math.min(...xBoundsM, ...xBoundsF));
    const xMax = Math.max(...xBoundsM, ...xBoundsF);

    const POINTS = 50;

    const data = Array.from({ length: POINTS + 1 }, (_, i) => {
        const perf = xMin + (i / POINTS) * (xMax - xMin);
        return {
            perf: Math.round(perf * 100) / 100,
            Turner: Math.round(male(perf) * 100) / 100,
            Turnerin: Math.round(female(perf) * 100) / 100,
        };
    });

    return (
        <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                    dataKey="perf"
                    type="number"
                    domain={[xMin, xMax]}
                    label={{ value: "Leistung", position: "insideBottom", offset: -5 }}
                />
                <YAxis
                    domain={[0, 10]}
                    allowDataOverflow={true}
                    ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
                    label={{ value: "Note", angle: -90, position: "insideLeft", offset: 10 }}
                />
                <GradeToolTip />
                <Legend verticalAlign="top" align="right" />
                <Line type="linear" dataKey="Turner" stroke="#3b82f6" dot={false} />
                <Line type="linear" dataKey="Turnerin" stroke="#ec4899" dot={false} />
            </LineChart>
        </ResponsiveContainer>
    );
}

function GradeToolTip() {
    return (
        <Tooltip
            labelFormatter={(value) => `⚡ ${value}`}
            formatter={(value, name) => [value, name === "Turner" ? "TU" : "TI"]}
            contentStyle={{
                backgroundColor: "color-mix(in srgb, canvas 85%, transparent)",
                border: "1px solid color-mix(in srgb, canvastext 15%, transparent)",
                borderRadius: "8px",
                padding: "4px 10px",
                fontSize: "12px",
            }}
            itemStyle={{ padding: "1px 0" }}
            content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const tu = payload.find(p => p.dataKey === "Turner");
                const ti = payload.find(p => p.dataKey === "Turnerin");
                return (
                    <div style={{
                        backgroundColor: "color-mix(in srgb, canvas 90%, transparent)",
                        border: "1px solid color-mix(in srgb, canvastext 12%, transparent)",
                        borderRadius: "8px",
                        padding: "5px 10px",
                        fontSize: "12px",
                        display: "flex",
                        gap: "10px",
                        alignItems: "center",
                        backdropFilter: "blur(4px)",
                    }}>
                        <span style={{ color: "canvastext", opacity: 0.6 }}>Leistung: {label}</span>
                        Noten: 
                        {tu && (
                            <span style={{ color: "#3b82f6", fontWeight: 600, display: "flex", alignItems: "center", gap: 3 }}>
                                <Mars size={13} fill="#3b82f6" strokeWidth={3} />{tu.value}
                            </span>
                        )}
                        {ti && (
                            <span style={{ color: "#ec4899", fontWeight: 600, display: "flex", alignItems: "center", gap: 3 }}>
                                <Venus size={13} fill="#ec4899" />{ti.value}
                            </span>
                        )}
                    </div>
                );
            }}
        />
    );
}


/**
 * Generates the inverse of a linear function lambda.
 * @param {Function} fn - The linear function to reverse (e.g., d => (d - 0.8) * 10)
 * @returns {Function} - The inverse function
 */
function reverseLinear(fn: Formula<number>): Formula<number> {
    // Step 1: Extract the constants of the linear equation y = mx + c
    const c = fn(0);          // The y-intercept
    const m = fn(1) - c;      // The slope (change in y when x increases by 1)

    // Handle the edge case of a constant function (slope is 0)
    if (m === 0) {
        throw new Error("Cannot reverse a constant function (slope is zero).");
    }

    // Step 2: Return the inverse function: y = (x - c) / m
    return (x) => (x - c) / m;
}