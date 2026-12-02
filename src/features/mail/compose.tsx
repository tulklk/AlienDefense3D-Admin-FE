"use client";
import { useI18n } from "@/providers/locale-provider";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  FileText,
  Mail,
  Radio,
  Save,
  Send,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Badge, Field, Notice, PageHeader } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/dialog";
import { CopyButton } from "@/components/ui/copy";
import { api } from "@/lib/api/client";
import { ApiError, messageFor } from "@/lib/api/http";
import { can } from "@/lib/permissions";
import { useAdmin } from "@/providers/admin-provider";
import {
  blankMail,
  catalog,
  categories,
  kinds,
  mailSchema,
  recipientList,
  rewardText,
  storedMail,
  toUtc,
  type MailInput,
  type MailPreview,
  type MailRecord,
} from "./model";
import { InGamePreview } from "./preview";
import { Rewards } from "./rewards";

const operationStorage = "alien-pending-mail";
function subscribe(callback: () => void) {
  window.addEventListener("alien-mail-operation", callback);
  return () => window.removeEventListener("alien-mail-operation", callback);
}
function getOperation() {
  try {
    return sessionStorage.getItem(operationStorage);
  } catch {
    return null;
  }
}
function setOperation(id: string | null) {
  try {
    if (id) sessionStorage.setItem(operationStorage, id);
    else sessionStorage.removeItem(operationStorage);
  } catch {
    /* The current page also keeps this identifier in memory. */
  }
  window.dispatchEvent(new Event("alien-mail-operation"));
}
const signature = (mail: MailInput) => JSON.stringify(mail);
type Review = { data: MailPreview; original: string; key: string };

export function ComposeMail({ initial, draft }: { initial: MailInput; draft: MailRecord | null }) {
  const { t, date, locale, number } = useI18n();
  const { admin, csrf } = useAdmin();
  const formRevision = useRef(0);
  const query = useQueryClient();
  const reduce = useReducedMotion();
  const form = useForm<MailInput>({
    defaultValues: initial,
    resolver: zodResolver(mailSchema),
    mode: "onSubmit",
  });
  const {
    register,
    control,
    formState: { errors },
    getValues,
    setValue,
    setError,
    clearErrors,
    handleSubmit,
  } = form;
  const live = { ...blankMail, ...useWatch({ control }) } as MailInput;
  const rewards = useFieldArray({ control, name: "rewards" });
  const [saved, setSaved] = useState(draft);
  const [review, setReview] = useState<Review | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [ack, setAck] = useState("");
  const [notice, setNotice] = useState("");
  const [recipientNotice, setRecipientNotice] = useState<string | number | null>(null);
  const [recipientBusy, setRecipientBusy] = useState(false);
  const [publication, setPublication] = useState<MailRecord | null>(null);
  const [localOperation, setLocalOperation] = useState<string | null>(null);
  const storedOperation = useSyncExternalStore(subscribe, getOperation, () => null);
  const operation = localOperation ?? storedOperation;
  const validReview = review && review.original === signature(live) ? review : null;

  const refreshLists = () => {
    void query.invalidateQueries({ queryKey: ["mail"] });
    void query.invalidateQueries({ queryKey: ["overview"] });
  };
  const draftMutation = useMutation({
    mutationFn: async () => {
      const mail = storedMail.safeParse(getValues());
      if (!mail.success) throw new ApiError(422, "DRAFT", mail.error.issues[0].message);
      return api.save(csrf, "drafts", mail.data, saved?.id, saved?.revision);
    },
    onSuccess: (record) => {
      setSaved(record);
      refreshLists();
      toast.success(t("Mock draft saved."));
    },
    onError: (error) => setNotice(messageFor(error)),
  });
  function markEdited() {
    formRevision.current++;
    setReview(null);
    setReviewOpen(false);
  }
  const validate = useMutation({
    mutationFn: async ({ mail, revision }: { mail: MailInput; revision: number }) => ({
      data: await api.validate(csrf, mail),
      original: signature(mail),
      key: crypto.randomUUID(),
      revision,
    }),
    onSuccess: (result) => {
      if (result.revision === formRevision.current) {
        setReview(result);
        setAck("");
        setReviewOpen(true);
      }
    },
    onError: (error) => setNotice(messageFor(error)),
  });
  function finish(record: MailRecord) {
    setOperation(null);
    setLocalOperation(null);
    setPublication(record);
    setReviewOpen(false);
    setReview(null);
    refreshLists();
  }
  const publish = useMutation({
    mutationFn: async (snapshot: Review) => {
      setOperation(snapshot.key);
      setLocalOperation(snapshot.key);
      return api.publish(csrf, snapshot.data.id, snapshot.key, ack);
    },
    onSuccess: finish,
    onError: (error) => {
      if (error instanceof ApiError && error.status < 500) {
        setOperation(null);
        setLocalOperation(null);
        if (error.code === "PREVIEW" || error.code === "VALIDATION") {
          setReviewOpen(false);
          setReview(null);
        }
        setNotice(messageFor(error));
      } else {
        setReviewOpen(false);
        setNotice(
          "The publish outcome is unknown. Check the operation status before starting a new send.",
        );
      }
    },
  });
  const status = useMutation({
    mutationFn: api.operation,
    onSuccess: finish,
    onError: (error) => setNotice(messageFor(error)),
  });
  async function checkRecipients() {
    const { recipients, kind } = getValues();
    const ids = recipientList(recipients);
    setRecipientNotice(null);
    if (
      !ids.length ||
      (kind === "Targeted" ? ids.length !== 1 : ids.length < 2 || ids.length > 20)
    ) {
      setError("recipients", {
        message:
          kind === "Targeted"
            ? "Enter exactly one Player ID."
            : "Enter between 2 and 20 Player IDs.",
      });
      return;
    }
    if (new Set(ids).size !== ids.length) {
      setError("recipients", { message: "Remove duplicate Player IDs." });
      return;
    }
    setRecipientBusy(true);
    try {
      const users = await Promise.all(ids.map((id) => api.lookup(id)));
      if (getValues("recipients") !== recipients || getValues("kind") !== kind) return;
      clearErrors("recipients");
      setRecipientNotice(users.length === 1 ? users[0].name : users.length);
    } catch (error) {
      if (getValues("recipients") === recipients && getValues("kind") === kind)
        setError("recipients", { message: messageFor(error) });
    } finally {
      setRecipientBusy(false);
    }
  }
  const task = publication ? 2 : validReview ? 1 : 0;
  const formId = "compose-mail";
  const recipientField = register("recipients", {
    onChange: () => {
      setRecipientNotice(null);
      clearErrors("recipients");
    },
  });
  const field = (
    name: "subject" | "sender" | "body" | "delivery" | "expiry" | "reason" | "ticket",
  ) => ({
    id: name,
    "aria-invalid": !!errors[name],
    "aria-describedby":
      errors[name] || name === "body" || name === "reason" || name === "ticket"
        ? name + "-help"
        : undefined,
    ...register(name),
  });
  const validateButton = (
    <button
      className="button primary validate-button"
      type="submit"
      form={formId}
      disabled={validate.isPending || publish.isPending || !!operation}
    >
      <ShieldCheck size={18} />
      {validate.isPending ? t("Validating…") : t("Validate & preview")}
    </button>
  );
  return (
    <>
      <PageHeader
        title="Compose Mail"
        description="Configure, validate, and preview a Galactic Mail transmission."
        actions={
          <>
            <Link href="/mail/templates" className="button secondary">
              <FileText size={17} /> {t("Templates")}
            </Link>
            {can(admin, "drafts") && (
              <button
                type="button"
                className="button secondary"
                disabled={draftMutation.isPending}
                onClick={() => {
                  setNotice("");
                  draftMutation.mutate();
                }}
              >
                <Save size={17} />
                {draftMutation.isPending ? t("Saving…") : t("Save draft")}
              </button>
            )}
          </>
        }
      />
      <ol className="workflow" aria-label={t("Mail workflow")}>
        {[
          { name: "Compose", icon: Mail },
          { name: "Review & confirm", icon: ClipboardCheck },
          { name: "Delivery result", icon: CheckCircle2 },
        ].map(({ name, icon: Icon }, index) => (
          <li key={name} aria-current={task === index ? "step" : undefined}>
            {index < task ? <Check size={17} /> : <Icon size={17} />}
            <span>{t(name)}</span>
            {index < 2 && <ChevronRight className="workflow-chevron" size={14} />}
          </li>
        ))}
      </ol>
      {notice && !reviewOpen && <Notice tone="error">{notice}</Notice>}
      {operation && !publish.isPending && (
        <Notice tone="warning">
          <strong>{t("Pending verification")}</strong>
          <p className="mono breakable">{operation}</p>
          <button
            type="button"
            className="button secondary small"
            disabled={status.isPending}
            onClick={() => status.mutate(operation)}
          >
            {status.isPending ? t("Checking…") : t("Check operation status")}
          </button>
        </Notice>
      )}
      {publication && (
        <Notice>
          <strong>
            {publication.status === "Scheduled"
              ? t("Mock mail scheduled")
              : t("Mock mail published")}
          </strong>
          <p>
            {publication.id} ·{" "}
            {publication.status === "Scheduled"
              ? date(toUtc(publication.mail.delivery))
              : date(publication.updated)}
          </p>
          <Link
            className="text-link"
            href={publication.status === "Scheduled" ? "/mail/scheduled" : "/mail/sent"}
          >
            {t(publication.status === "Scheduled" ? "View scheduled mail" : "View sent mail")}
          </Link>
        </Notice>
      )}
      <div className="compose-grid">
        <form
          id={formId}
          className="panel compose-form"
          noValidate
          onChange={markEdited}
          onSubmit={(event) => {
            const revision = formRevision.current;
            void handleSubmit(
              (mail) => {
                if (operation || publish.isPending) return;
                setNotice("");
                setPublication(null);
                validate.mutate({ mail, revision });
              },
              () => {
                setNotice("Review the highlighted fields before validating.");
              },
            )(event);
          }}
        >
          <div className="panel-header">
            <span className="section-icon">
              <Mail size={21} />
            </span>
            <div>
              <h2>{t("Mail configuration")}</h2>
              <p>{t("Set the recipients and content for your transmission.")}</p>
            </div>
          </div>
          <section className="form-section">
            <div className="form-section-heading">
              <Users size={18} />
              <h2>{t("Audience")}</h2>
            </div>
            <div className="form-grid">
              <Field label="Mail type" htmlFor="kind">
                <select
                  id="kind"
                  {...register("kind", {
                    onChange: (event) => {
                      setRecipientNotice(null);
                      clearErrors("recipients");
                      if (event.target.value === "Global") {
                        setValue("recipients", "");
                        rewards.remove();
                        clearErrors("rewards");
                      }
                    },
                  })}
                >
                  {kinds.map((kind) => (
                    <option key={kind} value={kind}>
                      {t(kind + " mail")}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Category" htmlFor="category">
                <select id="category" {...register("category")}>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {t(category)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {live.kind === "Global" ? (
              <Notice>{t("This transmission is addressed to all mock players.")}</Notice>
            ) : (
              <Field
                label={live.kind === "Targeted" ? "Recipient" : "Recipients"}
                htmlFor="recipients"
                error={errors.recipients?.message}
                hint={
                  recipientNotice ? (
                    <span className="verified">
                      <Check size={14} />
                      {typeof recipientNotice === "string"
                        ? t("{name} verified", { name: recipientNotice })
                        : t("{count} recipients verified", { count: number(recipientNotice) })}
                    </span>
                  ) : live.kind === "Targeted" ? (
                    <>
                      {t("Use an exact Player ID, e.g.")} <code>SIM-1042</code>.
                    </>
                  ) : (
                    "Separate exact Player IDs with commas."
                  )
                }
              >
                <div className="input-action">
                  <input
                    id="recipients"
                    className="mono"
                    aria-invalid={!!errors.recipients}
                    aria-describedby="recipients-help"
                    maxLength={250}
                    placeholder={
                      live.kind === "Targeted" ? t("Enter Player ID") : "SIM-1042, SIM-2085"
                    }
                    {...recipientField}
                  />
                  <button
                    type="button"
                    className="button secondary"
                    onClick={checkRecipients}
                    disabled={recipientBusy}
                  >
                    <Check size={16} />
                    {recipientBusy ? t("Checking…") : t("Verify ID")}
                  </button>
                </div>
              </Field>
            )}
          </section>
          <section className="form-section">
            <div className="form-section-heading">
              <FileText size={18} />
              <h2>{t("Message content")}</h2>
            </div>
            <div className="form-grid subject-grid">
              <Field label="Subject" htmlFor="subject" error={errors.subject?.message}>
                <input
                  maxLength={80}
                  placeholder={t("e.g. Galactic Support")}
                  {...field("subject")}
                />
              </Field>
              <Field label="Sender" htmlFor="sender" error={errors.sender?.message}>
                <input maxLength={48} {...field("sender")} />
              </Field>
            </div>
            <Field
              label="Mail content"
              htmlFor="body"
              error={errors.body?.message}
              hint={
                <span className="counter">
                  {number(live.body.length)} / {number(1000)}
                </span>
              }
            >
              <textarea
                maxLength={1000}
                rows={4}
                placeholder={t("Hello, Commander!\nWrite your transmission here…")}
                {...field("body")}
              />
            </Field>
          </section>
          <Rewards
            mail={live}
            rows={rewards.fields}
            register={register}
            errors={errors}
            add={() => {
              const item = catalog.find(
                (item) => !live.rewards.some((reward) => reward.item === item.id),
              );
              if (item) {
                markEdited();
                rewards.append({ item: item.id, quantity: 1 });
              }
            }}
            remove={(index) => {
              markEdited();
              rewards.remove(index);
            }}
          />
          <section className="form-section">
            <div className="form-section-heading">
              <CalendarClock size={18} />
              <div>
                <h2>{t("Delivery & audit")}</h2>
                <p>{t("Blank delivery time means send immediately. Dates use UTC.")}</p>
              </div>
            </div>
            <div className="form-grid">
              <Field
                label="Delivery time (UTC)"
                htmlFor="delivery"
                error={errors.delivery?.message}
              >
                <input type="datetime-local" {...field("delivery")} />
              </Field>
              <Field label="Expiry (UTC)" htmlFor="expiry" error={errors.expiry?.message}>
                <input type="datetime-local" {...field("expiry")} />
              </Field>
              <Field
                label="Internal reason"
                htmlFor="reason"
                error={errors.reason?.message}
                hint="Visible to administrators."
              >
                <input
                  maxLength={250}
                  placeholder={t("Why is this transmission needed?")}
                  {...field("reason")}
                />
              </Field>
              {can(admin, "support") && (
                <Field
                  label="Support ticket"
                  htmlFor="ticket"
                  error={errors.ticket?.message}
                  hint="Optional."
                >
                  <input
                    className="mono"
                    maxLength={30}
                    placeholder={t("e.g. TKT-2041")}
                    {...field("ticket")}
                  />
                </Field>
              )}
            </div>
          </section>
        </form>
        <motion.aside
          className="panel preview-panel"
          initial={reduce ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          <div className="panel-header">
            <span className="section-icon">
              <Smartphone size={20} />
            </span>
            <div>
              <h2>{t("In-game preview")}</h2>
              <p>{t("Android portrait")}</p>
            </div>
            <Badge tone="cyan">
              <Radio size={13} /> {t("Live preview")}
            </Badge>
          </div>
          <div className="preview-stage">
            <InGamePreview mail={live} />
          </div>
          <div className="preview-footer">
            <p>
              <CircleHelp size={15} /> {t("Visual preview only")}
            </p>
            {validateButton}
          </div>
        </motion.aside>
      </div>
      <Modal
        open={reviewOpen && !!validReview}
        onOpenChange={(value) => {
          if (!publish.isPending) setReviewOpen(value);
        }}
        title={t("Review transmission")}
        description={t("Confirm the validated content before recording a mock publication.")}
      >
        {validReview && (
          <div className="stack review-content">
            <div className="badge-row">
              <Badge tone="cyan">{validReview.data.environment}</Badge>
              <Badge tone="purple">{t("MOCK")}</Badge>
            </div>
            <dl className="detail-grid">
              <div>
                <dt>{t("Subject")}</dt>
                <dd>{validReview.data.mail.subject}</dd>
              </div>
              <div>
                <dt>{t("Category")}</dt>
                <dd>{t(validReview.data.mail.category)}</dd>
              </div>
              <div>
                <dt>{t("Recipients")}</dt>
                <dd>
                  {validReview.data.recipients.length
                    ? number(validReview.data.recipients.length) +
                      " · " +
                      validReview.data.recipients.join(", ")
                    : t("All mock players")}
                </dd>
              </div>
              <div>
                <dt>{t("Rewards")}</dt>
                <dd>{rewardText(validReview.data.mail, locale)}</dd>
              </div>
              <div>
                <dt>{t("Delivery")}</dt>
                <dd>
                  {validReview.data.mail.delivery
                    ? date(toUtc(validReview.data.mail.delivery))
                    : t("Immediately")}
                </dd>
              </div>
              <div>
                <dt>{t("Expiry")}</dt>
                <dd>
                  {validReview.data.mail.expiry
                    ? date(toUtc(validReview.data.mail.expiry))
                    : t("No expiry")}
                </dd>
              </div>
              <div>
                <dt>{t("Preview valid until")}</dt>
                <dd>{date(validReview.data.expiresAt)}</dd>
              </div>
              <div>
                <dt>{t("Operation ID")}</dt>
                <dd>
                  <code>{validReview.key}</code>
                  <CopyButton value={validReview.key} label={t("Copy operation ID")} />
                </dd>
              </div>
            </dl>
            {validReview.data.mail.kind === "Global" && (
              <Notice tone="warning">{t("The audience is all mock players.")}</Notice>
            )}
            {validReview.data.highValue && (
              <Field
                label="High-value confirmation"
                htmlFor="ack"
                hint={
                  <>
                    {t("Type the phrase")} <code>CONFIRM MOCK</code> {t("to proceed.")}
                  </>
                }
              >
                <input
                  id="ack"
                  aria-describedby="ack-help"
                  value={ack}
                  onChange={(event) => setAck(event.target.value)}
                  autoComplete="off"
                />
              </Field>
            )}
            {notice && <Notice tone="error">{notice}</Notice>}
            <div className="dialog-actions">
              <button
                className="button secondary"
                onClick={() => setReviewOpen(false)}
                disabled={publish.isPending}
              >
                {t("Back to compose")}
              </button>
              {can(admin, "publish") && (
                <button
                  className="button primary"
                  onClick={() => {
                    setNotice("");
                    publish.mutate(validReview);
                  }}
                  disabled={
                    publish.isPending ||
                    !!operation ||
                    (validReview.data.highValue && ack !== "CONFIRM MOCK")
                  }
                >
                  <Send size={16} />
                  {publish.isPending
                    ? t("Publishing…")
                    : validReview.data.mail.delivery
                      ? t("Schedule mock mail")
                      : t("Publish mock mail")}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
