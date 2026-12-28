import { createFileRoute } from "@tanstack/react-router";
import { DocPage } from "@/components/site/prose";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => seo("Privacy notice", "How ImpactConnect collects, uses, protects and retains personal information, and how to correct or remove it."),
  component: PrivacyPage,
});

const SECTIONS = [
  { h: "What we collect", li: ["Account holders: name, email or mobile number, organisation and role.", "People asking for support: an optional first name, a preferred contact method, a broad location, the kind of help and consent.", "Donors: name and the pledges you record. We never collect card, UPI or bank details."] },
  { h: "What we never ask a beneficiary for", li: ["Aadhaar or other identity numbers", "Bank or payment details", "Caste certificates", "Medical records"] },
  { h: "Why we use it", p: ["To respond to a request, run the review and partnership workflows, and keep an accountable record of decisions."] },
  { h: "Who can see it", p: ["Support requests are private. Only the assigned organisation and restricted reviewers can open them, and every access is recorded. Public pages show aggregate numbers only."] },
  { h: "Consent", p: ["Consent to follow up on a request is separate from consent to share a photo, story or name. Declining publicity never affects access to support. We store the time and the version of the notice you agreed to."] },
  { h: "Your choices", p: ["You can ask us to correct information, withdraw optional consent or raise a privacy concern through Report a concern. Some records must be kept where the law requires it."] },
  { h: "Children and sensitive information", p: ["Information about children, health and other sensitive matters needs extra safeguards and a documented process before it is collected."] },
  { h: "Note", p: ["This notice is written for a college prototype and must be reviewed by a qualified professional against the law in force before any live operation."] },
];

function PrivacyPage() {
  return <DocPage eyebrow="Trust and privacy" title="Privacy notice" lead="We collect the minimum we need, tell you why, and keep it private." sections={SECTIONS} />;
}
