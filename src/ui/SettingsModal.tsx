import { RotateCcw, Smartphone, Volume2, X } from "lucide-react";
import type { UserPreferences } from "../app/persistence";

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
            <p className="eyebrow">Partida</p>
            <h2 id="settings-title">Ajustes</h2>
          </div>
          <button
            className="icon-button icon-button--soft"
            type="button"
            onClick={onClose}
            aria-label="Cerrar ajustes"
          >
            <X size={21} aria-hidden="true" />
          </button>
        </header>

        <div className="settings-list">
          <div className="setting-row">
            <Volume2 size={22} aria-hidden="true" />
            <div>
              <strong>Sonido</strong>
              <p>Efectos al mover y fusionar.</p>
            </div>
            <label className="setting-toggle">
              <input
                type="checkbox"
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
              <strong>Vibracion</strong>
              <p>Respuesta tactil en dispositivos compatibles.</p>
            </div>
            <label className="setting-toggle">
              <input
                type="checkbox"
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
            Ver tutorial de nuevo
          </button>
          <button className="button help-modal__button" type="button" onClick={onClose}>
            Listo
          </button>
        </div>
      </section>
    </div>
  );
}
