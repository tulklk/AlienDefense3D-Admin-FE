import { useI18n } from "@/providers/locale-provider";
import { Gem, Mail, PackageOpen, Radio, Zap } from "lucide-react";
import { catalog, toUtc, type MailInput } from "./model";

export function InGamePreview({ mail }: { mail: MailInput }) {
  const { t, date, number } = useI18n();
  return (
    <div className="phone" role="group" aria-label={t("Galactic Mail visual preview")}>
      <div className="phone-top">
        <span>
          <Radio size={11} /> {t("GALACTIC NETWORK")}
        </span>
        <span className="phone-camera" />
      </div>
      <div className="game-screen">
        <div className="game-title">
          <Mail size={16} /> {t("GALACTIC MAIL")}
        </div>
        <div className="game-banner" aria-hidden="true">
          <i className="star star-one" />
          <i className="star star-two" />
          <i className="star star-three" />
          <i className="star star-four" />
          <i className="planet planet-one" />
          <i className="planet planet-two" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <span className="banner-envelope">
            <Mail size={44} strokeWidth={1.55} />
          </span>
        </div>
        <div className="game-content">
          <div className="game-category">{t(mail.category)}</div>
          <h3>{mail.subject.trim() || t("Galactic Support")}</h3>
          <p className="game-sender">
            {t("From")} {mail.sender.trim() || t("Galactic Command")}
          </p>
          <div className="game-body">
            {mail.body.trim() || t("Hello, Commander!\nYour transmission will appear here.")}
          </div>
          <div className="game-rewards">
            {mail.rewards.length ? (
              mail.rewards.map((reward, index) => {
                const Icon = reward.item === "gems" ? Gem : Zap;
                return (
                  <div className="game-reward" key={index}>
                    <Icon size={20} />
                    <span>
                      {t(catalog.find((item) => item.id === reward.item)?.label ?? reward.item)}
                    </span>
                    <b>×{Number.isFinite(reward.quantity) ? number(reward.quantity) : "—"}</b>
                  </div>
                );
              })
            ) : (
              <div className="game-reward game-empty">
                <PackageOpen size={15} /> {t("No attachments")}
              </div>
            )}
          </div>
          {mail.expiry && (
            <div className="game-expiry">
              {t("Expires")} {date(toUtc(mail.expiry))}
            </div>
          )}
          <span className="game-claim" aria-disabled="true">
            {t("Claim")}
          </span>
        </div>
      </div>
      <div className="phone-bottom" />
    </div>
  );
}
