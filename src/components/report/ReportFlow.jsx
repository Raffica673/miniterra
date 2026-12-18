import { useState, useMemo } from 'react';
import { NIDO_ZONE } from '../../data/regions';
import ReportStepLocation from './ReportStepLocation';
import ReportStepReflection from './ReportStepReflection';
import ReportPanel from './ReportPanel';

const NIDO_GUIDING_QUESTION =
  'How might we design a clean energy plan to power Nido de Águilas while respecting our environment, budget, and community?';

function otherGuidingQuestion(name) {
  return `How might we design a clean energy plan for ${name} while respecting its environment, budget, and community?`;
}

function regionToChoice(region) {
  if (!region) return null;
  if (region.id === 'nido') {
    return {
      kind: 'nido', id: 'nido', name: NIDO_ZONE.name,
      center: NIDO_ZONE.center, zoom: NIDO_ZONE.zoom,
      guidingQuestion: NIDO_GUIDING_QUESTION,
    };
  }
  return {
    kind: 'other', id: region.id, name: region.name,
    center: region.center, zoom: region.zoom,
    guidingQuestion: otherGuidingQuestion(region.name),
  };
}

const EMPTY_ANSWERS = { power: '', environment: '', budget: '', community: '', finalReflection: '' };

/**
 * Orchestrates the three-step Generate Report flow, shared by Build 1
 * and Build 2's "Generate Report" buttons. Uses the design and
 * simulation results from whichever build the student opened the
 * report from (passed in via `simData` and `actualRegion`).
 */
export default function ReportFlow({ simData, actualRegion, onReturnToBuild, onStepChange }) {
  const [step, setStepState] = useState(1);
  const setStep = (s) => { setStepState(s); onStepChange?.(s); };
  const [locationChoice, setLocationChoice] = useState(null);
  const [answers, setAnswers] = useState(EMPTY_ANSWERS);
  const [mismatchDismissedFor, setMismatchDismissedFor] = useState(null);

  const actualChoice = useMemo(() => regionToChoice(actualRegion), [actualRegion]);

  // A mismatch exists when the student picks a location in Step 1 that
  // differs from the location the active build's design was created for.
  const mismatch = useMemo(() => {
    if (!locationChoice || !actualChoice) return null;
    if (locationChoice.id === actualChoice.id) return null;
    if (mismatchDismissedFor === locationChoice.id) return null;
    return { actualName: actualChoice.name };
  }, [locationChoice, actualChoice, mismatchDismissedFor]);

  const handleChooseNido = () => {
    setLocationChoice(regionToChoice({ id: 'nido' }));
    setMismatchDismissedFor(null);
  };
  const handleChooseOther = (region) => {
    setLocationChoice(regionToChoice(region));
    setMismatchDismissedFor(null);
  };
  const handleResolveMismatchSelectActual = () => {
    setLocationChoice(actualChoice);
    setMismatchDismissedFor(actualChoice.id);
  };
  const handleChangeAnswer = (id, value) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
  };

  if (step === 1) {
    return (
      <ReportStepLocation
        locationChoice={locationChoice}
        onChooseNido={handleChooseNido}
        onChooseOther={handleChooseOther}
        mismatch={mismatch}
        onResolveMismatchSelectActual={handleResolveMismatchSelectActual}
        onReturnToBuild={onReturnToBuild}
        onNext={() => setStep(2)}
      />
    );
  }

  if (step === 2) {
    return (
      <ReportStepReflection
        locationChoice={locationChoice}
        answers={answers}
        onChangeAnswer={handleChangeAnswer}
        simData={simData}
        onBack={() => setStep(1)}
        onNext={() => setStep(3)}
      />
    );
  }

  // Step 3: generated report
  return (
    <ReportPanel
      scores={simData.scores}
      placements={simData.placements}
      budget={simData.budget}
      totalBudget={simData.totalBudget}
      locationChoice={locationChoice}
      reflectionAnswers={answers}
    />
  );
}
