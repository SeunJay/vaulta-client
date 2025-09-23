import { useTheme } from "@/context/ThemeContext";
import React from "react";
import {
    XAxis,
    Tooltip,
    YAxis,
    ResponsiveContainer,
    AreaChart,
    Area,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

export const graphData = [
    {
        day: "Mon",
        dayAbbrev: "Mon",
        amount: 1500,
    },
    {
        day: "Tue",
        dayAbbrev: "Tue",
        amount: 1510,
    },
    {
        day: "Wed",
        dayAbbrev: "Wed",
        amount: 1420,
    },
    {
        day: "Thur",
        dayAbbrev: "Thu",
        amount: 1520,
    },
    {
        day: "Fri",
        dayAbbrev: "Fri",
        amount: 1540,
    },
    {
        day: "Sat",
        dayAbbrev: "Sat",
        amount: 1550,
    },
    {
        day: "Sun",
        dayAbbrev: "Sun",
        amount: 1660,
    },
];

function generateTicks(min: number, max: number, count: number): number[] {
    if (min === max) {
        return [min, max + 1];
    }
    const step = (max - min) / count;
    const ticks = [];

    for (let i = 0; i <= count; i++) {
        const tick = +(min + i * step).toFixed(2); // keep 2 decimal places
        ticks.push(tick);
    }

    return ticks;
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active) {
        return (
            <div className="flex h-auto w-fit flex-col justify-center gap-[1px] rounded-[2px] border border-[#f77129] bg-[#f77129] p-[4px]">
                {/* <p className="m-0 text-[10px] text-[#535862]">
                    {payload[0]?.payload?.day}
                </p> */}
                <p className="text-[11px] text-[#fff]">{payload[0]?.value}</p>
            </div>
        );
    }

    return null;
};

export interface ExchangeRateData {
    day: string;
    dayAbbrev: string;
    amount: number;
}

interface Props {
    isLoading?: boolean;
    graphData: ExchangeRateData[];
    ratesRange: number[];
}

const ExchangeRatesGraph = ({ isLoading, graphData, ratesRange }: Props) => {
    const { theme } = useTheme();

    return (
        <div className="w-full">
            {isLoading ? (
                <Skeleton className="h-[250px] w-full" />
            ) : (
                <ResponsiveContainer
                    width="100%"
                    height={250}
                    className={"h-[300px] !p-0 lg:h-[200px] xl:h-[300px]"}
                >
                    <AreaChart data={graphData}>
                        <Area
                            name="Amount"
                            dataKey="amount"
                            stroke="#CA8504"
                            strokeWidth={2}
                            enableBackground={200}
                            fill={
                                theme === "dark"
                                    ? ""
                                    : "rgba(244, 238, 235, 0.88)"
                            }
                        />
                        <XAxis
                            dataKey="day"
                            axisLine={false}
                            tickLine={false}
                            style={{
                                fontSize: "11px",
                                paddingRight: "5px",
                                marginLeft: "10px",
                                border: "1px solid gray",
                                color: theme === "dark" ? "#fff" : "#535862",
                            }}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            domain={ratesRange}
                            ticks={generateTicks(
                                ratesRange[0],
                                ratesRange[1],
                                4,
                            )}
                            tickFormatter={value => `${Math.round(value)}`}
                            style={{
                                fontSize: "12px",
                                paddingRight: "5px",
                                marginLeft: "10px",
                                border: "1px solid gray",
                                color: theme === "dark" ? "#fff" : "#181D27",
                            }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                    </AreaChart>
                </ResponsiveContainer>
            )}
        </div>
    );
};

export default ExchangeRatesGraph;
