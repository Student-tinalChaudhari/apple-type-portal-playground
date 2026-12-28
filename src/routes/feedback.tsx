import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { PageIntro } from "@/components/site/kit";
import { GrievanceForm } from "@/components/site/grievance-form";
import { useT } from "@/i18n";

export const Route = createFileRoute("/feedback")({
  validateSearch: z.object({ related: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Feedback and concerns — ImpactConnect" },
      { name: "description", content: "Share feedback, report a concern, raise a grievance or make a privacy request. Reviewed by a restricted reviewer." },
      { property: "og:title", content: "Feedback and concerns — ImpactConnect" },
      { property: "og:description", content: "Share feedback, report a concern, raise a grievance or make a privacy request." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Feedback,
});

function Feedback() {
  const { related } = Route.useSearch();
  const t = useT();
  return (
    <>
      <PageIntro eyebrow={t("We are listening")} title={t("Feedback and concerns")} lead={t("Tell us what worked, what did not, or anything that worries you. You will receive a reference number.")} />
      <div className="container-page max-w-2xl">
        <GrievanceForm related={related ?? ""} />
      </div>
    </>
  );
}
