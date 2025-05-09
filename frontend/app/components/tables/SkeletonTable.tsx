import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

interface SkeletonTableProps {
    columnCount: number;
    rowCount?: number;
}

const SkeletonTable = ({ columnCount, rowCount = 10 }: SkeletonTableProps) => {
    return (
        <table className="mt-2 hidden w-full rounded-md border lg:block">
            <thead>
                <tr>
                    {Array.from({ length: columnCount }).map((_, idx) => (
                        <th key={idx}>
                            <Skeleton height={30} width="80%" />
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {Array.from({ length: rowCount }).map((_, rowIdx) => (
                    <tr key={rowIdx}>
                        {Array.from({ length: columnCount }).map(
                            (_, colIdx) => (
                                <td key={colIdx} className="px-3 py-2">
                                    <Skeleton height={35} width="100%" />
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
