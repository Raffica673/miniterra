import { useState, useMemo, useRef, useEffect } from 'react';
import { REGIONS } from '../../data/regions';
import { PrimaryButton, GhostButton } from '../shared/Button';
import RealMap from '../map/RealMap';

/**
 * Step 1 of the Generate Report flow: choose the location the energy
 * plan is for. Offers the featured "Nido de Águilas" option, or a
 * searchable dropdown of GridScope's other existing map locations.
 */
export default function ReportStepLocation({
  locationChoice,
  onChooseNido,
  onChooseOther,
  mismatch,
  onResolveMismatchSelectActual,
  onReturnToBuild,
  onNext,
}) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const otherLocations = REGIONS; // GridScope's existing map locations (excludes the featured Nido option)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return otherLocations;
    return otherLocations.filter(r => r.name.toLowerCase().includes(q));
  }, [query, otherLocations]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isNidoSelected = locationChoice?.kind === 'nido';
  const isOtherSelected = locationChoice?.kind === 'other';

  const handleSelectRegion = (region) => {
    onChooseOther(region);
    setQuery(region.name);
    setIsOpen(false);
  };

  return (
    <div style={{ display: 'flex', gap: 28, height: '100%', overflow: 'hidden' }}>
      {/* Left: form */}
      <div style={{ flex: '1 1 50%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto', paddingRight: 4 }}>
      <div>
        <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: 20, fontWeight: 700, color: 'white', margin: 0 }}>
          Step 1 · Choose a Location
        </h1>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: 'var(--text-secondary)', marginTop: 10 }}>
          Where is your energy plan for?
        </p>
      </div>

      {/* Option A: Nido de Águilas */}
      <button
        onClick={onChooseNido}
        style={{
          textAlign: 'left', cursor: 'pointer', width: '100%',
          background: isNidoSelected ? 'linear-gradient(135deg, rgba(0,230,118,0.18), rgba(68,138,255,0.18))' : 'var(--bg-tertiary)',
          border: `2px solid ${isNidoSelected ? '#00E676' : 'var(--glass-border)'}`,
          borderRadius: 12, padding: '16px 18px',
          transition: 'all 200ms',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 20 }}>🦅</span>
          <span style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700, fontSize: 14, color: isNidoSelected ? '#00E676' : 'white' }}>
            Nido de Águilas
          </span>
        </div>
      </button>

      {/* Option B: Another Location (searchable dropdown) */}
      <div ref={containerRef} style={{ position: 'relative' }}>
        <div
          style={{
            background: isOtherSelected ? 'linear-gradient(135deg, rgba(0,230,118,0.18), rgba(68,138,255,0.18))' : 'var(--bg-tertiary)',
            border: `2px solid ${isOtherSelected ? '#00E676' : 'var(--glass-border)'}`,
            borderRadius: 12, padding: '16px 18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 20 }}>🗺️</span>
            <span style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700, fontSize: 14, color: isOtherSelected ? '#00E676' : 'white' }}>
              Another Location
            </span>
          </div>
          <input
            type="text"
            placeholder="Search GridScope locations..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
            onFocus={() => setIsOpen(true)}
            style={{
              width: '100%', background: 'var(--bg-surface)', border: '1px solid var(--glass-border)',
              borderRadius: 8, padding: '9px 12px', color: 'white', fontSize: 13,
              fontFamily: "'DM Sans', sans-serif", outline: 'none',
            }}
          />
          {isOpen && (
            <div style={{
              marginTop: 6, maxHeight: 220, overflowY: 'auto',
              background: 'var(--bg-elevated)', border: '1px solid var(--glass-border)',
              borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            }}>
              {filtered.length === 0 ? (
                <div style={{ padding: '10px 12px', fontSize: 12, color: 'var(--text-dim)', fontFamily: "'DM Sans', sans-serif" }}>
                  No matching locations
                </div>
              ) : filtered.map(region => (
                <div
                  key={region.id}
                  onClick={() => handleSelectRegion(region)}
                  style={{
                    padding: '10px 12px', cursor: 'pointer',
                    background: locationChoice?.id === region.id ? 'rgba(0,230,118,0.1)' : 'transparent',
                    borderBottom: '1px solid var(--glass-border)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = locationChoice?.id === region.id ? 'rgba(0,230,118,0.1)' : 'transparent'; }}
                >
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, color: 'white' }}>{region.name}</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: 'var(--text-dim)' }}>{region.terrain}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Guiding question */}
      {locationChoice && (
        <div style={{
          background: 'rgba(0,230,118,0.06)', border: '1px solid rgba(0,230,118,0.25)',
          borderRadius: 10, padding: '14px 16px',
        }}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: '#00E676', letterSpacing: 1, marginBottom: 6 }}>
            GUIDING QUESTION
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: 'white', lineHeight: 1.6, fontStyle: 'italic' }}>
            “{locationChoice.guidingQuestion}”
          </div>
        </div>
      )}

      {/* Mismatch warning */}
      {mismatch && (
        <div style={{
          background: 'rgba(255,193,7,0.08)', border: '1px solid rgba(255,193,7,0.4)',
          borderRadius: 10, padding: '14px 16px',
        }}>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: '#FFC107', fontWeight: 600, marginBottom: 6 }}>
            ⚠ Location doesn't match your current design
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 10 }}>
            Your current build was created for <strong style={{ color: 'white' }}>{mismatch.actualName}</strong>, not{' '}
            <strong style={{ color: 'white' }}>{locationChoice.name}</strong>. Select the matching location, or return to
            the build to work on {locationChoice.name}.
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <GhostButton onClick={onResolveMismatchSelectActual} style={{ width: 'auto', fontSize: 11, padding: '8px 14px' }}>
              Select {mismatch.actualName}
            </GhostButton>
            <GhostButton onClick={onReturnToBuild} style={{ width: 'auto', fontSize: 11, padding: '8px 14px' }}>
              Return to Build
            </GhostButton>
          </div>
        </div>
      )}

      <PrimaryButton onClick={onNext} disabled={!locationChoice || !!mismatch} style={{ marginTop: 8 }}>
        Next: Reflect on Your Plan →
      </PrimaryButton>
      </div>

      {/* Right: live map preview, using GridScope's standard map view */}
      <div style={{ flex: '1 1 50%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: 'var(--text-muted)', letterSpacing: 2 }}>
          MAP PREVIEW
        </div>
        <div style={{
          flex: 1, minHeight: 360, display: 'flex', flexDirection: 'column',
          borderRadius: 12, overflow: 'hidden', border: '1px solid var(--glass-border)', position: 'relative',
        }}>
          {locationChoice ? (
            <RealMap
              center={locationChoice.center}
              zoom={locationChoice.zoom}
              placements={[]}
              activeOverlays={[]}
              interactive={false}
              instantCenter
            />
          ) : (
            <div style={{
              height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--bg-tertiary)', color: 'var(--text-dim)',
              fontFamily: "'DM Sans', sans-serif", fontSize: 12, textAlign: 'center', padding: 20,
            }}>
              Select a location to preview it on the map
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
