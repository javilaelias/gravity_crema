import { Play } from "lucide-react";
import type { GameConfig, TileLevel } from "../game/types";
import TutorialStory from "./TutorialStory";

interface OnboardingOverlayProps {
  config: GameConfig;
  targetLevel: TileLevel;
  onStart: () => void;
}

export default function OnboardingOverlay({
  config,
  targetLevel,
  onStart,
}: OnboardingOverlayProps) {
  return (
    <div className="onboarding-backdrop" role="dialog" aria-modal="true">
      <section className="onboarding-panel" aria-labelledby="onboarding-title">
        <p className="eyebrow">Demo guiado</p>
        <h2 id="onboarding-title">Como se juega gravitU</h2>
        <p className="onboarding-copy">
          Mira este cuento corto de 3 niveles: una jugada la haces tu, la
          siguiente respuesta la hace el tablero. Desliza esta ventana para ver
          el demo completo.
        </p>

        <TutorialStory config={config} targetLevel={targetLevel} />

        <button className="button onboarding-button" type="button" onClick={onStart}>
          <Play size={18} aria-hidden="true" />
          Entendido, jugar
        </button>
      </section>
    </div>
  );
}
