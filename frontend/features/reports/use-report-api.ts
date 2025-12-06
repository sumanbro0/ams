import { getReport } from "@/client";
import { getErrorMessage } from "@/lib/utils";
import { useSuspenseQuery } from "@tanstack/react-query";

export const useGetReportsPageInfoSuspense = ({
    dateFrom,
    dateTo,
}: {
    dateFrom: string;
    dateTo: string;
}) => {
    return useSuspenseQuery({
        queryKey: ["reports-page-info", dateFrom, dateTo],
        queryFn: async () => {
            const res = await getReport({
                query: {
                    date_from: dateFrom,
                    date_to: dateTo,
                },
            });
            if (res.error) {
                throw new Error(getErrorMessage(res.error));
            }
            return res.data;
        },
    });
}