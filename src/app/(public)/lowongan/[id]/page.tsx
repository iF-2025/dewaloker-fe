import { JobDetail } from "@/components/market/listings";

export const metadata = { title: "Detail Lowongan | Dewaloker" };

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  return <JobDetail id={(await params).id} />;
}
