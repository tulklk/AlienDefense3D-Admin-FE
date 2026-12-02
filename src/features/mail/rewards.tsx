import { useI18n } from "@/providers/locale-provider";
import { Gem, Plus, Trash2 } from "lucide-react";
import type { FieldArrayWithId, FieldErrors, UseFormRegister } from "react-hook-form";
import { Field, Notice } from "@/components/ui/primitives";
import { catalog, rewardText, type MailInput } from "./model";

export function Rewards({
  mail,
  rows,
  register,
  errors,
  add,
  remove,
}: {
  mail: MailInput;
  rows: FieldArrayWithId<MailInput, "rewards">[];
  register: UseFormRegister<MailInput>;
  errors: FieldErrors<MailInput>;
  add: () => void;
  remove: (index: number) => void;
}) {
  const { t, locale, number } = useI18n();
  const high = mail.rewards.some(
    (reward) =>
      reward.quantity >= (catalog.find((item) => item.id === reward.item)?.high ?? Infinity),
  );
  return (
    <section className="form-section">
      <div className="form-section-heading">
        <span className="section-icon violet">
          <Gem size={18} />
        </span>
        <div>
          <h2>{t("Reward attachments")}</h2>
          <p>{t("Attach optional rewards from the mock catalog.")}</p>
        </div>
        <button
          type="button"
          className="button secondary small"
          onClick={add}
          disabled={mail.kind === "Global" || rows.length >= catalog.length}
        >
          <Plus size={16} /> {t("Add reward")}
        </button>
      </div>
      {mail.kind === "Global" ? (
        <Notice>{t("Global transmissions cannot include reward attachments.")}</Notice>
      ) : rows.length === 0 ? (
        <div className="reward-empty">
          <Gem size={17} /> {t("No rewards attached")}
        </div>
      ) : (
        <div className="stack">
          {rows.map((row, index) => (
            <div className="reward-row" key={row.id}>
              <Field label="Reward type" htmlFor={"reward-" + index}>
                <select id={"reward-" + index} {...register(`rewards.${index}.item`)}>
                  {catalog.map((item) => (
                    <option key={item.id} value={item.id}>
                      {t(item.label)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label="Quantity"
                htmlFor={"quantity-" + index}
                error={errors.rewards?.[index]?.quantity?.message}
              >
                <input
                  id={"quantity-" + index}
                  type="number"
                  min="1"
                  step="1"
                  aria-invalid={!!errors.rewards?.[index]?.quantity}
                  aria-describedby={
                    errors.rewards?.[index]?.quantity ? "quantity-" + index + "-help" : undefined
                  }
                  {...register(`rewards.${index}.quantity`, { valueAsNumber: true })}
                />
              </Field>
              <button
                type="button"
                className="icon-button reward-remove"
                onClick={() => remove(index)}
                aria-label={t("Remove reward {index}", { index: number(index + 1) })}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
          <p className="field-hint">
            {t("Total ·")} {rewardText(mail, locale)}
          </p>
        </div>
      )}
      {errors.rewards?.root?.message && <Notice tone="error">{errors.rewards.root.message}</Notice>}
      {high && (
        <Notice tone="warning">
          {t("High-value mock reward. A typed confirmation is required.")}
        </Notice>
      )}
    </section>
  );
}
