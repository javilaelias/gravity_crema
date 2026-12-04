import { Languages, Palette, RotateCcw, Smartphone, Volume2, X } from "lucide-react";
import type { UserPreferences } from "../app/persistence";
import { languages } from "../i18n";
import { useI18n } from "../i18n/I18nProvider";
import { themePreferences } from "../theme";

interface SettingsModalProps {
  preferences: UserPreferences;
  onChange: (preferences: UserPreferences) => void;
  onClose: () => void;
  onReplayTutorial: () => void;
}

export default function SettingsModal({
  preferences,
  onChange,
  onClose,
  onReplayTutorial,
}: SettingsModalProps) {
  const { t } = useI18n();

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
