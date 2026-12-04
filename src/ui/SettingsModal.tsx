import { useEffect, useRef, useState } from "react";
import { FileText, Languages, Palette, RotateCcw, ShieldCheck, Smartphone, Trash2, Volume2, X } from "lucide-react";
import type { UserPreferences } from "../app/persistence";
import { languages } from "../i18n";
import { useI18n } from "../i18n/I18nProvider";
import { themePreferences } from "../theme";

interface SettingsModalProps {
  preferences: UserPreferences;
  onChange: (preferences: UserPreferences) => void;
  onClose: () => void;
  onReplayTutorial: () => void;
  onEraseData: () => void;
}

export default function SettingsModal({
  preferences,
  onChange,
  onClose,
  onReplayTutorial,
  onEraseData,
}: SettingsModalProps) {
  const { t } = useI18n();
  const [confirmingErase, setConfirmingErase] = useState(false);
  const [erasing, setErasing] = useState(false);
  const cancelEraseRef = useRef<HTMLButtonElement>(null);
  const eraseButtonRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  // Foco a "Cancelar" al pedir confirmación (lo seguro) y de vuelta a "Borrar" al cancelar.
  useEffect(() => {
    if (confirmingErase) {
      cancelEraseRef.current?.focus();
    } else if (wasConfirming.current) {
      eraseButtonRef.current?.focus();
    }
    wasConfirming.current = confirmingErase;
  }, [confirmingErase]);

  const privacyHref = preferences.language === "en" ? "/privacy.html#en" : "/privacy.html";

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="settings-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <header className="settings-modal__header">
          <div>
            <p className="eyebrow">{t("settings.eyebrow")}</p>
            <h2 id="settings-title">{t("settings.title")}</h2>
          </div>
          <button
            className="icon-button icon-button--soft"
            type="button"
            onClick={onClose}
            aria-label={t("settings.close")}
          >
            <X size={21} aria-hidden="true" />
          </button>
        </header>

        <div className="settings-list">
          <div className="setting-row">
            <Languages size={22} aria-hidden="true" />
            <div>
              <strong id="settings-language-label">{t("language.label")}</strong>
              <p>{t("settings.languageHint")}</p>
            </div>
            <div
              className="setting-segmented"
              role="radiogroup"
              aria-labelledby="settings-language-label"
              data-testid="settings-language"
            >
              {languages.map((language) => (
                <button
                  key={language}
                  type="button"
                  role="radio"
                  lang={language}
                  aria-checked={preferences.language === language}
                  className={preferences.language === language ? "is-active" : ""}
                  data-testid={`settings-language-${language}`}
                  onClick={() => onChange({ ...preferences, language })}
                >
                  {t(`language.name.${language}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="setting-row">
            <Palette size={22} aria-hidden="true" />
            <div>
              <strong id="settings-theme-label">{t("theme.label")}</strong>
              <p>{t("theme.hint")}</p>
            </div>
            <div
              className="setting-segmented"
              role="radiogroup"
              aria-labelledby="settings-theme-label"
              data-testid="settings-theme"
            >
              {themePreferences.map((theme) => (
                <button
                  key={theme}
                  type="button"
                  role="radio"
                  aria-checked={preferences.theme === theme}
                  className={preferences.theme === theme ? "is-active" : ""}
                  data-testid={`settings-theme-${theme}`}
                  onClick={() => onChange({ ...preferences, theme })}
                >
                  {t(`theme.name.${theme}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="setting-row">
            <Volume2 size={22} aria-hidden="true" />
            <div>
              <strong>{t("settings.sound")}</strong>
              <p>{t("settings.soundHint")}</p>
            </div>
            <label className="setting-toggle">
              <input
                type="checkbox"
                aria-label={t("settings.sound")}
                checked={preferences.soundEnabled}
                onChange={(event) =>
                  onChange({
                    ...preferences,
                    soundEnabled: event.currentTarget.checked,
                  })
                }
              />
              <span aria-hidden="true" />
            </label>
          </div>

          <div className="setting-row">
            <Smartphone size={22} aria-hidden="true" />
            <div>
              <strong>{t("settings.haptics")}</strong>
              <p>{t("settings.hapticsHint")}</p>
            </div>
            <label className="setting-toggle">
              <input
                type="checkbox"
                aria-label={t("settings.haptics")}
                checked={preferences.hapticsEnabled}
                onChange={(event) =>
                  onChange({
                    ...preferences,
                    hapticsEnabled: event.currentTarget.checked,
                  })
                }
              />
              <span aria-hidden="true" />
            </label>
          </div>
        </div>

        <div className="settings-privacy" data-testid="settings-privacy">
          <div className="setting-row setting-row--stacked">
            <ShieldCheck size={22} aria-hidden="true" />
            <div>
              <strong id="settings-privacy-label">{t("settings.privacy")}</strong>
              <p>{t("settings.privacyHint")}</p>
            </div>
          </div>
          <a
            className="button button--secondary help-modal__button"
            href={privacyHref}
            data-testid="settings-privacy-policy"
          >
            <FileText size={18} aria-hidden="true" />
            {t("settings.privacyPolicy")}
          </a>
          {confirmingErase ? (
            <div
              className="settings-erase-confirm"
              role="alertdialog"
              aria-labelledby="settings-erase-text"
              data-testid="settings-erase-confirm"
            >
              <p id="settings-erase-text">{t("settings.eraseConfirm")}</p>
              <div className="settings-erase-confirm__actions">
                <button
                  ref={cancelEraseRef}
                  className="button button--secondary"
                  type="button"
                  disabled={erasing}
                  onClick={() => setConfirmingErase(false)}
                >
                  {t("settings.eraseCancel")}
                </button>
                <button
                  className="button button--danger"
                  type="button"
                  disabled={erasing}
                  data-testid="settings-erase-confirm-button"
                  onClick={() => {
                    setErasing(true);
                    onEraseData();
                  }}
                >
                  {t("settings.eraseConfirmButton")}
                </button>
              </div>
            </div>
          ) : (
            <button
              ref={eraseButtonRef}
              className="button button--secondary help-modal__button"
              type="button"
              data-testid="settings-erase"
              onClick={() => setConfirmingErase(true)}
            >
              <Trash2 size={18} aria-hidden="true" />
              {t("settings.eraseData")}
            </button>
          )}
        </div>

        <div className="settings-actions">
          <button
            className="button button--secondary help-modal__button"
            type="button"
            onClick={onReplayTutorial}
          >
            <RotateCcw size={18} aria-hidden="true" />
            {t("settings.replayTutorial")}
          </button>
          <button className="button help-modal__button" type="button" onClick={onClose}>
            {t("settings.done")}
          </button>
        </div>
      </section>
    </div>
  );
}
