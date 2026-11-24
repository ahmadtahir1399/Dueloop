// In-app guides (2026-11-25). Every statement here is backed by code in this repo; the source is named in a comment
// next to each guide so a change in behaviour can be found and the guide updated. Pure data, rendered by
// app/(staff)/(app)/guides. Role answers come from @dueloop/authz at render time, not from this file.
import type { PermissionId } from "@dueloop/authz";

export interface GuideStep {
  title: string;
  body: string;
  /** Where to do it in the app. */
  where?: { label: string; href: string };
}

export interface Guide {
  slug: string;
  title: string;
  summary: string;
  /** Permissions this guide is about; the page lists which roles hold them. */
  permissions: readonly PermissionId[];
  steps: readonly GuideStep[];
  notes?: readonly string[];
}

export const GUIDES: readonly Guide[] = [
  // Sources: onboarding (actions.ts, onboarding-form.tsx), settings/integrations, settings/policies, settings-form.tsx.
  {
    slug: "getting-started",
    title: "Get started",
    summary: "From a new account to the first reminder going out, in the order that avoids surprises.",
    permissions: ["settings.edit", "integrations.manage", "policies.edit", "import.run"],
    steps: [
      {
        title: "Create your business",
        body: "Give it a name, a time zone, a main currency (USD is preselected) and quiet hours. The person who creates the business becomes its owner. Quiet hours use the business's local time; choose the same hour twice for none.",
      },
      {
        title: "Set the email sender",
        body: "No reminder can go out until a sender address is set. Add the address customers will see reminders from. WhatsApp needs a phone number ID and an approved template before it can send.",
        where: { label: "Settings › Integrations", href: "/settings/integrations" },
      },
      {
        title: "Check the reminder policy",
        body: "A policy is a list of steps. Each step says how many days after the due date it goes out, on which channel, and with which template. Below the steps: when to escalate to a person, how many grace days follow a promise, and the most messages one invoice may get in a week. Saving asks you to confirm you checked the impact.",
        where: { label: "Settings › Policies", href: "/settings/policies" },
      },
      {
        title: "Decide how approvals work",
        body: "Choose between “Every reminder waits for approval”, “Only uncertain reminders wait for approval” and “Reminders are sent without approval”. A new business starts with every reminder waiting, which is the safest way to begin.",
        where: { label: "Settings", href: "/settings" },
      },
      {
        title: "Import your invoices",
        body: "Upload a CSV, match its columns, check the preview and commit. Invoices that are already due are looked at straight away.",
        where: { label: "Import", href: "/import" },
      },
      {
        title: "Approve the first reminders",
        body: "Reminders that wait for you appear under Approvals. Read one, edit it if you like, and approve it. Each approval sends exactly one message.",
        where: { label: "Approvals", href: "/approvals" },
      },
    ],
    notes: [
      "Nothing is sent outside quiet hours or on a holiday you have added.",
      "The stop-all switch in Settings pauses every send at once if anything looks wrong.",
    ],
  },
  // Sources: import-wizard.tsx (FIELDS, steps, limits text), packages/ingest/src/limits.ts, docs/api.md.
  {
    slug: "import",
    title: "Import invoices",
    summary: "Bring invoices in from a spreadsheet or another system. You see every change before anything is saved.",
    permissions: ["import.run", "api_keys.manage"],
    steps: [
      {
        title: "Prepare the file",
        body: "A UTF-8 CSV file of up to 5 MB and 10,000 rows. It needs an invoice number, customer name, amount, issue date and due date. Email, phone, currency, a customer ID and a status column are optional; the status column lets Dueloop skip rows that are already paid or void.",
      },
      {
        title: "Upload and match columns",
        body: "Dueloop suggests which column holds which field. You always confirm or change the match.",
        where: { label: "Import", href: "/import" },
      },
      {
        title: "Read the preview",
        body: "The preview lists new invoices, changed invoices and rows with errors or warnings. Download the error report to fix rows in your spreadsheet. The report is safe to open in a spreadsheet program.",
      },
      {
        title: "Commit",
        body: "Only the previewed changes are saved. Importing the same file again changes nothing, so a retry after a dropped connection is safe.",
      },
      {
        title: "Or send invoices through the API",
        body: "POST /v1/invoices takes the same fields and runs the same checks as the CSV import. Create an API key first; it is shown once.",
        where: { label: "Settings › API keys", href: "/settings/api-keys" },
      },
    ],
  },
  // Sources: packages/core/src/decide.ts, time.ts; worker process.ts (gates); settings/holidays, templates.
  {
    slug: "reminders",
    title: "Reminders and policies",
    summary: "How Dueloop decides what to send, when, and when to stop and hand over to a person.",
    permissions: ["policies.edit", "templates.edit", "holidays.edit"],
    steps: [
      {
        title: "One step at a time",
        body: "Each invoice follows its policy's steps in order of days after the due date. A step is sent once; the next step waits for its own day.",
        where: { label: "Settings › Policies", href: "/settings/policies" },
      },
      {
        title: "Only at polite times",
        body: "A due step goes out at the next moment that is outside quiet hours and not on a holiday, in the business's time zone. Daylight-saving changes are handled.",
        where: { label: "Settings › Holidays", href: "/settings/holidays" },
      },
      {
        title: "A weekly limit",
        body: "If an invoice already had the policy's maximum number of messages in the last seven days, the next one waits.",
      },
      {
        title: "Promises pause reminders",
        body: "After a recorded promise, reminders wait until the promised date plus the grace days. If the invoice is not paid by then, the promise counts as broken and reminders resume.",
      },
      {
        title: "Escalation",
        body: "When every step has been sent and the invoice is still unpaid after the policy's escalation days, it is escalated so a person takes over. A customer who opted out is never messaged; their invoice is escalated instead.",
      },
      {
        title: "Checked again before every send",
        body: "Right before a message leaves, Dueloop checks the stop-all switch, the customer's opt-out, any task that pauses reminders, and the invoice balance. If the invoice was paid or the balance changed, nothing is sent and the next run uses the new amount.",
      },
      {
        title: "Wording",
        body: "The standard templates are friendly, nudge and firm. Edit them or add your own. Email always ends with an opt-out link, even after an edit. WhatsApp sends only templates Meta has approved.",
        where: { label: "Settings › Templates", href: "/settings/templates" },
      },
    ],
  },
  // Sources: worker process.ts (requiresApproval, supersede), ports.ts (approvalMaxAgeDays 7), approvals actions.
  {
    slug: "approvals",
    title: "Approvals",
    summary: "Check reminders before they go out. One approval always means one message.",
    permissions: ["approvals.view", "approvals.decide"],
    steps: [
      {
        title: "Open the queue",
        body: "Each item shows the invoice, the channel and the message as it will be sent.",
        where: { label: "Approvals", href: "/approvals" },
      },
      {
        title: "Approve, edit or reject",
        body: "Approving sends exactly that one message. You can edit the subject and text first; the email opt-out footer is added after your edit, so it is never lost. Rejecting skips that step.",
      },
      {
        title: "Still checked when it sends",
        body: "An approval does not skip the checks. If the invoice was paid, the customer opted out or sending is paused, the message does not go out.",
      },
      {
        title: "Approvals that no longer apply",
        body: "If the situation changes and a different step is due, the old approval is set aside and a new one is requested. Approvals older than seven days expire.",
      },
    ],
    notes: ["With “Only uncertain reminders wait for approval”, a reminder waits while a recent customer reply is still being reviewed."],
  },
  // Sources: packages/core/src/reply.ts (planReplyOutcome, DEFAULT_REPLY_RULES), inbound pipeline.ts, settings-form.tsx.
  {
    slug: "replies",
    title: "Replies, promises and tasks",
    summary: "What happens when a customer writes back, and which replies need a person.",
    permissions: ["inbox.view", "tasks.view", "tasks.resolve", "promises.cancel"],
    steps: [
      {
        title: "Where replies arrive",
        body: "WhatsApp replies arrive on their own. Email replies are read when a mailbox is connected, on servers that allow it.",
        where: { label: "Inbox", href: "/inbox" },
      },
      {
        title: "Matched, never guessed",
        body: "A reply is matched to an invoice through the message it answers, or through the customer when that leaves exactly one invoice. Anything ambiguous becomes a task listing the candidates.",
      },
      {
        title: "AI suggests, rules decide",
        body: "An AI model can suggest what a reply means. It never changes an invoice or sends anything. With AI off, every reply becomes a task for a person.",
      },
      {
        title: "When a promise is recorded on its own",
        body: "Only when all of these hold: the sender is verified (a WhatsApp number, or an email answering one of our messages); the invoice is overdue; the date is real, not in the past and within 90 days; any amount named equals the balance; the suggestion is confident enough; and the invoice has had fewer than two earlier promises. Otherwise a person reviews it. You can also send every promise to review.",
        where: { label: "Settings", href: "/settings" },
      },
      {
        title: "“Already paid” never closes an invoice",
        body: "It creates a task to verify the payment. If the sender is verified, reminders pause for three days while someone checks.",
      },
      {
        title: "Disputes, questions and opt-outs",
        body: "A dispute from a verified sender marks the invoice disputed, which stops reminders, and creates a task. A question creates a task with a draft answer and pauses reminders for three days. “STOP” or the opt-out link records an opt-out at once.",
      },
      {
        title: "Work the tasks",
        body: "Resolve a task when it is handled, or reopen it. Urgent tasks, such as refunds and chargebacks, are listed first.",
        where: { label: "Tasks", href: "/tasks" },
      },
    ],
  },
  // Sources: packages/core/src/payment.ts, payments pipeline.ts, lib/trusted/admin.ts (connect), proofs sniff.ts.
  {
    slug: "payments",
    title: "Payments and proofs",
    summary: "How money is confirmed, and what Dueloop does with overpayments, refunds and proof uploads.",
    permissions: ["payments.record", "proofs.view", "proofs.decide", "integrations.manage"],
    steps: [
      {
        title: "Connect your own Stripe account",
        body: "Paste a restricted or secret key for test or live mode. Dueloop shows a webhook URL once; add it in Stripe, then paste the signing secret Stripe gives you. The account is switched on only after the signing secret is saved. Card details never pass through Dueloop.",
        where: { label: "Settings › Integrations", href: "/settings/integrations" },
      },
      {
        title: "What customers can do",
        body: "Each reminder can carry a private link. On that page a customer can pay through Stripe, promise a date, upload proof of payment, ask for a copy of the invoice or opt out. No account is needed.",
      },
      {
        title: "Record a bank transfer",
        body: "An owner or accountant types the amount, the date and the bank reference. Dueloop shows what will happen before you confirm.",
        where: { label: "Invoices › an invoice › Record a payment", href: "/invoices" },
      },
      {
        title: "Check proof uploads",
        body: "Customers can upload images or PDFs of up to 10 MB. A person confirms a proof by entering the amount, date and bank reference, or rejects it. AI reading of proofs is off unless you turn it on, and its suggestions never confirm anything.",
        where: { label: "Proofs", href: "/proofs" },
      },
      {
        title: "Every receipt balances",
        body: "Money received is split into the amount applied to the invoice and any credit. Paying the balance in full marks the invoice paid and sends a receipt. More than the balance becomes a credit with a task. Money for a closed invoice is kept as credit with an urgent task.",
      },
      {
        title: "Refunds and chargebacks",
        body: "They never reopen an invoice. Each one becomes an urgent task for a person.",
        where: { label: "Tasks", href: "/tasks" },
      },
    ],
  },
  // Sources: worker process.ts (ambiguous → unknown, reconcileMessage), messages page.
  {
    slug: "unknown-sends",
    title: "Unknown sends",
    summary: "When Dueloop cannot tell whether a message went out, it stops and asks a person.",
    permissions: ["messages.reconcile", "invoices.resume"],
    steps: [
      {
        title: "Why it happens",
        body: "If the email or WhatsApp provider times out or answers unclearly, the message may or may not have been delivered. Dueloop marks it unknown, puts the invoice's reminders on hold and alerts you. It never sends that message again by itself.",
      },
      {
        title: "Check with the provider",
        body: "Look the message up in your email or WhatsApp provider's log.",
      },
      {
        title: "Mark it sent or not sent",
        body: "Mark it sent if it arrived: the next reminder then waits for the next day's sending window. Mark it not sent if it did not: the same step can go out again.",
        where: { label: "Unknown sends", href: "/messages" },
      },
    ],
    notes: ["A reply or a bounce that answers the message settles it as sent automatically."],
  },
  // Sources: settings/kill-switch.tsx, README (pnpm tenant pause --global).
  {
    slug: "stop-sending",
    title: "Stop all sending",
    summary: "One switch pauses every reminder and receipt for the business. Nothing queued is lost.",
    permissions: ["killswitch.toggle"],
    steps: [
      {
        title: "Pause",
        body: "Type the confirmation word and press Pause all sending. Messages that were about to go out are held and tried again after you resume.",
        where: { label: "Settings", href: "/settings" },
      },
      {
        title: "Resume",
        body: "Press Resume sending. Each held message is checked again before it goes out.",
      },
    ],
    notes: ["The server operator can pause every business at once with: pnpm tenant pause --global"],
  },
  // Sources: packages/authz (PERMISSIONS), settings/members.
  {
    slug: "team",
    title: "Team and roles",
    summary: "Who can do what. The same table drives the screens and the database checks.",
    permissions: ["members.view", "members.manage"],
    steps: [
      {
        title: "Invite people",
        body: "An owner invites a person by email and picks a role: owner, accountant or collector. Someone who already has an account is added without an email.",
        where: { label: "Settings › Members", href: "/settings/members" },
      },
      {
        title: "Roles at a glance",
        body: "Owners can do everything, including the stop-all switch, integrations and members. Accountants handle approvals, payments, imports and policies. Collectors follow up and work tasks. The full table is below.",
      },
    ],
    notes: ["A business always keeps at least one owner."],
  },
];

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
