import { X } from "lucide-react";
import type { GameConfig, TileLevel } from "../game/types";
import TutorialStory from "./TutorialStory";

interface HowToPlayModalProps {
  config: GameConfig;
  targetLevel: TileLevel;
  onClose: () => void;
}

export default function HowToPlayModal({
  config,
  targetLevel,
  onClose,
}: HowToPlayModalProps) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <section className="help-modal" aria-labelledby="help-title">
        <div className="help-modal__header">
          <div>
            <p className="eyebrow">Ayuda rapida</p>
            <h2 id="help-title">Como jugar</h2>
          </div>
          <button
            className="icon-button icon-button--soft"
            type="button"
            onClick={onClose}
            aria-label="Cerrar ayuda"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <TutorialStory config={config} targetLevel={targetLevel} />

        <div className="help-goal">
          <span>Objetivo</span>
          <strong>Alcanza {targetLevel.label}</strong>
        </div>

        <button className="button help-modal__button" type="button" onClick={onClose}>
          Entendido
        </button>
      </section>
    </div>
  );
}
