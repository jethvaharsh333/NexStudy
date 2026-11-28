import { MainContentSkeleton } from "./_components/dashboard-skeleton";

export default function DashboardLoading() {
  return (
    <div className="h-full w-full">
      <MainContentSkeleton />
    </div>
  );
}
