import { getInfraDefinition } from '../../data/infrastructure';
import { REFLECTION_QUESTIONS } from '../../data/reflectionQuestions';
import { countWords, isOverWordLimit, REFLECTION_WORD_LIMIT } from '../../utils/wordCount';
import { PrimaryButton, GhostButton } from '../shared/Button';

/**
 * Step 2 of the Generate Report flow: reflection questions, shown
 * alongside relevant simulation results from the build the student
 * opened the report from.
 */
export default function ReportStepReflection({
  locationChoice,
  answers,
  onChangeAnswer,
  simData,
  onBack,
  onNext,
}) {
  const anyOverLimit = REFLECTION_QUESTIONS.some(q => isOverWordLimit(answers[q.id]));

  return (
    <div style={{ display: 'flex', gap: 28, height: '100%', overflow: 'hidden' }}>
      {/* Left: reflection questions */}
      <div style={{ flex: '1 1 60%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto', paddingRight: 4 }}>
        <div>
          <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: 20, fontWeight: 700, color: 'white', margin: 0 }}>
            Step 2 · Reflect on Your Plan
          </h1>
          {locationChoice && (
            <div style={{
              marginTop: 10, fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: '#00E676',
              fontStyle: 'italic', lineHeight: 1.5,
            }}>
              “{locationChoice.guidingQuestion}”
            </div>
          )}
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: 'var(--text-secondary)', marginTop: 10, lineHeight: 1.6 }}>
            Use your simulation results to explain your choices about energy, the environment, your budget, and your community.
          </p>
        </div>

        {REFLECTION_QUESTIONS.map(q => (
          <ReflectionField
            key={q.id}
            question={q}
            value={answers[q.id] || ''}
            onChange={(val) => onChangeAnswer(q.id, val)}
          />
        ))}

        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          <GhostButton onClick={onBack} style={{ width: 'auto', flex: '0 0 auto', padding: '12px 20px' }}>
            ← Back
          </GhostButton>
          <PrimaryButton onClick={onNext} disabled={anyOverLimit}>
            Next: Generate Report →
          </PrimaryButton>
        </div>
      </div>

      {/* Right: relevant simulation results */}
      <div style={{ flex: '1 1 40%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: 'var(--text-muted)', letterSpacing: 2 }}>
          SIMULATION RESULTS
        </div>
        <SimResultsPanel simData={simData} />
      </div>
    </div>
  );
}

function ReflectionField({ question, value, onChange }) {
  const wordCount = countWords(value);
  const overLimit = wordCount > REFLECTION_WORD_LIMIT;

  return (
    <div>
      <label style={{ display: 'block', marginBottom: 6 }}>
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, fontWeight: 700, color: '#00E676', letterSpacing: 0.5 }}>
          {question.label}
        </span>
        <span style={{ display: 'block', fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
          {question.prompt}
        </span>
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder="Type your answer..."
        style={{
          width: '100%', resize: 'vertical', background: 'var(--bg-tertiary)',
          border: `1px solid ${overLimit ? '#FF1744' : 'var(--glass-border)'}`,
          borderRadius: 8, padding: '10px 12px', color: 'white', fontSize: 13,
          fontFamily: "'DM Sans', sans-serif", outline: 'none', lineHeight: 1.5,
        }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
          color: overLimit ? '#FF1744' : 'var(--text-dim)',
        }}>
          {wordCount} / {REFLECTION_WORD_LIMIT} words
        </span>
      </div>
      {overLimit && (
        <div style={{
          marginTop: 4, fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: '#FF1744',
        }}>
          Please shorten your answer to {REFLECTION_WORD_LIMIT} words or fewer to continue.
        </div>
      )}
    </div>
  );
}

function SimResultsPanel({ simData }) {
  if (!simData || simData.placements.length === 0) {
    return (
      <div style={{
        background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)',
        borderRadius: 10, padding: 16, fontFamily: "'DM Sans', sans-serif", fontSize: 12,
        color: 'var(--text-dim)', textAlign: 'center',
      }}>
        No equipment has been placed yet in this build. Go back to Build 1 or Build 2 to add generation and grid equipment.
      </div>
    );
  }

  const { placements, scores, budget, totalBudget } = simData;
  const byType = {};
  placements.forEach(p => { byType[p.type] = (byType[p.type] || 0) + 1; });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)', borderRadius: 10, padding: 14 }}>
        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1, marginBottom: 8 }}>
          ENERGY SOURCES
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {Object.entries(byType).map(([type, count]) => {
            const def = getInfraDefinition(type);
            return (
              <span key={type} style={{
                background: 'var(--bg-surface)', borderRadius: 6, padding: '4px 10px',
                fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: 'white',
              }}>
                {def?.icon} {def?.name} ×{count}
              </span>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <SimStat label="Total Generation" value={`${scores.totalMW} MW`} color="#AB47BC" />
        <SimStat label="Grid Connected" value={`${scores.connectivity}%`} color="#00E676" />
        <SimStat label="Total Spent" value={`$${(totalBudget - budget).toLocaleString()}`} color="#FFD54F" />
        <SimStat label="Remaining Budget" value={`$${budget.toLocaleString()}`} color="#4FC3F7" />
      </div>

      <div style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)', borderRadius: 10, padding: 14 }}>
        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1, marginBottom: 8 }}>
          FACILITY LOCATIONS
        </div>
        <div style={{ maxHeight: 160, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {placements.map(p => {
            const def = getInfraDefinition(p.type);
            const posLabel = p.gridX !== undefined
              ? `(${p.gridX}, ${p.gridY})`
              : `${p.lat?.toFixed(4)}°, ${p.lng?.toFixed(4)}°`;
            return (
              <div key={p.id} style={{
                display: 'flex', justifyContent: 'space-between', fontFamily: "'JetBrains Mono', monospace",
                fontSize: 10, color: 'var(--text-secondary)',
              }}>
                <span>{def?.icon} {def?.name}</span>
                <span>{posLabel}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SimStat({ label, value, color }) {
  return (
    <div style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)', borderRadius: 8, padding: '10px 12px' }}>
      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, color: 'var(--text-muted)' }}>{label}</div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 700, color, marginTop: 2 }}>{value}</div>
    </div>
  );
}
