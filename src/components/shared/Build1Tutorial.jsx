import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Student Tutorial for the Sustainability Unit (Build 1).
 * Written for Grade 4 students: large readable text, short paragraphs,
 * clear step headings. Reopening the tutorial never resets or clears
 * any work in progress — it is purely an overlay on top of Build 1.
 */

const TUTORIAL_STEPS = [
  {
    heading: 'Step 1 — Welcome!',
    body: [
      'Welcome to GridScope!',
      "Your mission is to explore how sustainable energy sources and systems can work together to meet an area's energy needs.",
      'Use Generation to choose ways to make electricity. Use Grid to connect your energy system.',
      'Explore the area, test your ideas, and find a plan that makes good use of your budget and resources!',
    ],
  },
  {
    heading: 'Step 2 — Your Budget',
    body: [
      'On the left side of Build 1 and Build 2, you will see your Budget.',
      'Your budget is the money available for your project. Click Edit to change it.',
      'Think carefully about how to spend your money as you build!',
    ],
  },
  {
    heading: 'Step 3 — Generation and Grid',
    body: [
      'You will use two main buttons:',
    ],
    list: [
      'Generation gives you options for making electricity.',
      'Grid gives you equipment for connecting your energy system and moving electricity.',
    ],
    bodyAfterList: [
      'Click or drag items to place them on the map, using the controls available in the simulation.',
      'Want to learn more about an energy source? Click the exclamation mark (!) beside it.',
    ],
  },
  {
    heading: 'Step 4 — Explore Build 1',
    body: [
      'Build 1 is a model of the San Pedro town area. It lets you test your energy ideas.',
      'Click a square on the map to see information about sunlight, wind, and temperature. Use this information to help you decide where to place your energy sources.',
      'Next, open Generation and place your chosen equipment.',
      'Remember to connect your system!',
      'A substation helps manage electricity as it moves through the grid. A transmission line carries electricity between substations.',
      'Connect your generation sites to substations, then use transmission lines to connect the substations. These connections help you build a working energy network.',
    ],
  },
  {
    heading: 'Step 5 — Explore Build 2 and Check Your Report',
    body: [
      'Build 2 takes your project further: now you can explore a satellite map!',
      'Return to Scout to choose another area to study. You can also explore Puerto Varas as an extra challenge.',
      'Your mission stays the same: use Generation and Grid to build a connected energy system that meets the area\u2019s energy needs.',
      'Try to make useful electricity, spend your budget wisely, and help your system work efficiently.',
      'When you finish, click Report. It will show what your plan does well and what you could improve.',
      'Use the feedback to make your next design even better!',
    ],
  },
];

export function TutorialButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        position: 'fixed',
        left: 16,
        bottom: 16,
        zIndex: 500,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        background: 'linear-gradient(135deg, #66BB6A, #43A047)',
        border: 'none',
        borderRadius: 24,
        padding: '12px 20px',
        color: 'white',
        fontSize: 15,
        fontWeight: 700,
        cursor: 'pointer',
        fontFamily: "'DM Sans', sans-serif",
        boxShadow: '0 6px 18px rgba(67, 160, 71, 0.45)',
        transition: 'transform 0.2s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.05)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
    >
      <span style={{ fontSize: 18 }}>🎓</span> Tutorial
    </button>
  );
}

export default function Build1Tutorial({ isOpen, onClose }) {
  const [stepIndex, setStepIndex] = useState(0);

  if (!isOpen) return null;

  const step = TUTORIAL_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TUTORIAL_STEPS.length - 1;

  const handleClose = () => {
    onClose();
    // Reset to step 1 so the next time a student opens the tutorial
    // (without losing any of their build progress), it starts fresh.
    setStepIndex(0);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: 20,
        }}
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.85, opacity: 0 }}
          transition={{ type: 'spring', damping: 20 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%)',
            borderRadius: 24,
            padding: '36px 44px',
            maxWidth: 620,
            width: '100%',
            maxHeight: '85vh',
            overflowY: 'auto',
            boxShadow: '0 24px 70px rgba(0, 0, 0, 0.35)',
            border: '3px solid #81C784',
            position: 'relative',
          }}
        >
          {/* Progress dots */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20, justifyContent: 'center' }}>
            {TUTORIAL_STEPS.map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === stepIndex ? 28 : 12,
                  height: 12,
                  borderRadius: 6,
                  background: i === stepIndex ? '#2E7D32' : '#A5D6A7',
                  transition: 'all 0.25s',
                }}
              />
            ))}
          </div>

          {/* Step heading */}
          <h2 style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 28,
            fontWeight: 800,
            color: '#1B5E20',
            textAlign: 'center',
            marginBottom: 20,
            lineHeight: 1.3,
          }}>
            {step.heading}
          </h2>

          {/* Body content */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.9)',
            borderRadius: 16,
            padding: '22px 26px',
            border: '2px solid #A5D6A7',
          }}>
            {step.body.map((para, i) => (
              <p key={i} style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 18,
                lineHeight: 1.7,
                color: '#1B5E20',
                margin: 0,
                marginBottom: (i < step.body.length - 1 || step.list) ? 16 : 0,
                fontWeight: 500,
              }}>
                {para}
              </p>
            ))}

            {step.list && (
              <ul style={{
                margin: 0,
                marginBottom: step.bodyAfterList ? 16 : 0,
                paddingLeft: 26,
              }}>
                {step.list.map((item, i) => (
                  <li key={i} style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 18,
                    lineHeight: 1.7,
                    color: '#1B5E20',
                    fontWeight: 500,
                    marginBottom: 8,
                  }}>
                    {item}
                  </li>
                ))}
              </ul>
            )}

            {step.bodyAfterList && step.bodyAfterList.map((para, i) => (
              <p key={i} style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 18,
                lineHeight: 1.7,
                color: '#1B5E20',
                margin: 0,
                marginBottom: i < step.bodyAfterList.length - 1 ? 16 : 0,
                fontWeight: 500,
              }}>
                {para}
              </p>
            ))}
          </div>

          {/* Step counter */}
          <div style={{
            marginTop: 16,
            textAlign: 'center',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 13,
            fontWeight: 600,
            color: '#388E3C',
          }}>
            Step {stepIndex + 1} of {TUTORIAL_STEPS.length}
          </div>

          {/* Actions: Back, Next, Close */}
          <div style={{
            display: 'flex',
            gap: 10,
            marginTop: 24,
          }}>
            <button
              onClick={() => setStepIndex(i => Math.max(0, i - 1))}
              disabled={isFirst}
              style={{
                flex: 1,
                background: isFirst ? 'rgba(255,255,255,0.5)' : 'white',
                border: '2px solid #81C784',
                borderRadius: 12,
                padding: '14px 20px',
                color: isFirst ? '#A5D6A7' : '#2E7D32',
                fontSize: 16,
                fontWeight: 700,
                cursor: isFirst ? 'not-allowed' : 'pointer',
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              ← Back
            </button>

            <button
              onClick={handleClose}
              style={{
                flex: 1,
                background: 'transparent',
                border: '2px solid #2E7D32',
                borderRadius: 12,
                padding: '14px 20px',
                color: '#2E7D32',
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Close
            </button>

            <button
              onClick={() => {
                if (isLast) { handleClose(); return; }
                setStepIndex(i => Math.min(TUTORIAL_STEPS.length - 1, i + 1));
              }}
              style={{
                flex: 1,
                background: 'linear-gradient(135deg, #66BB6A 0%, #43A047 100%)',
                border: 'none',
                borderRadius: 12,
                padding: '14px 20px',
                color: 'white',
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif",
                boxShadow: '0 4px 12px rgba(67, 160, 71, 0.4)',
              }}
            >
              {isLast ? 'Done! 🚀' : 'Next →'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
