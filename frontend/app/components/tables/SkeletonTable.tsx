import { Skeleton } from "@/components/ui/skeleton";

interface SkeletonTableProps {
    columnCount: number;
    rowCount?: number;
}

const SkeletonTable = ({ columnCount, rowCount = 10 }: SkeletonTableProps) => {
    return (
        <table className="mt-2 w-full rounded-md border">
            <thead className="">
                <tr className="w-full">
                    {/* {Array.from({ length: columnCount }).map((_, idx) => (
                        <th key={idx}>
                            <Skeleton className="h-[30px] w-[80%]" />
                        </th>
                    ))} */}
                </tr>
            </thead>
            <tbody>
                {Array.from({ length: rowCount }).map((_, rowIdx) => (
                    <tr key={rowIdx}>
                        {Array.from({ length: columnCount }).map(
                            (_, colIdx) => (
                                <td key={colIdx} className="px-3 py-2">
                                    <Skeleton className="h-[35px] w-full" />
                                </td>
                            ),
                        )}
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

export default SkeletonTable;
