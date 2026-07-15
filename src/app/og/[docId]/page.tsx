import { AppShell } from "@/components/AppShell";
import { TemplateDetail } from "@/components/TemplateDetail";

type PageProps = {
  params: Promise<{ docId: string }>;
};

export default async function OgPage({ params }: PageProps) {
  const { docId } = await params;
  return (
    <AppShell>
      <TemplateDetail docId={docId} />
    </AppShell>
  );
}
