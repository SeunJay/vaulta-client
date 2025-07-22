import { useTheme } from "@/context/ThemeContext";
import { useAppDispatch } from "@/redux/hook";
import { updateKybTab } from "@/redux/kyb/kybSlice";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import BadgeIcon from "../svg_components/BadgeIcon";
import FlaggedIcon from "../svg_components/FlaggedIcon";

interface Props {
    title: string;
    description: string;
    tab: string;
    percentage: number;
    icon: React.ReactNode;
    isSignedOff: boolean;
    isFlagged: boolean;
}

const KybSummaryCard = ({
    title,
    description,
    percentage,
    icon,
    tab,
    isSignedOff,
    isFlagged,
}: Props) => {
    const { theme } = useTheme();

    const router = useRouter();
    const dispatch = useAppDispatch();

    const handleClick = () => {
        dispatch(updateKybTab(tab));
        router.push("/kyb");
    };

    return (
        <div
            onClick={handleClick}
            className="flex h-auto w-full cursor-pointer items-center justify-start gap-[5px] rounded-[8px] border border-[#D5D7DA] p-[10px] md:gap-[24px] md:p-[14px] dark:border-[#45464b]"
        >
            <section className="flex w-[75%] items-center gap-2 md:w-[85%]">
                {icon}

                <div className="flex w-fit flex-col gap-[4px]">
                    <h2 className="m-0 w-fit text-[14px] leading-[20px] font-medium text-[#181D27] dark:text-[#fff]">
                        {title}
                    </h2>
                    <p className="m-0 w-[90%] text-[12px] leading-[18px] text-[#717680] md:w-[60%]">
                        {description}
                    </p>
                </div>
            </section>

            <div className="relative ml-auto flex h-[58px] w-[58px] items-center rounded-full">
                {isSignedOff ? (
                    <div className="ml-auto flex h-[28px] w-[28px] items-center justify-center !self-center rounded-full border border-[#ABEFC6] bg-[#ECFDF3]">
                        <BadgeIcon />
                    </div>
                ) : (
                    <>
                        {isFlagged ? (
                            <div className="ml-auto flex h-[28px] w-[28px] items-center justify-center !self-center rounded-full border border-[#FECDCA] bg-[#FEF3F2]">
                                <FlaggedIcon />
                            </div>
                        ) : (
                            <CircularProgressbar
                                value={percentage}
                                text={`${percentage}%`}
                                strokeWidth={10}
                                className="!dark:text-[#fff]"
                                styles={buildStyles({
                                    // Whether to use rounded or flat corners on the ends - can use 'butt' or 'round'
                                    strokeLinecap: "round",

                                    // Text size
                                    textSize: "18px",

                                    // How long animation takes to go from one percentage to another, in seconds
                                    pathTransitionDuration: 0.5,
                                    pathColor: "#CA8504",
                                    textColor:
                                        theme === "dark" ? "#fff" : "#181D27",
                                    trailColor: "#d6d6d6",
                                    backgroundColor: "#CA8504",
                                })}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default KybSummaryCard;
