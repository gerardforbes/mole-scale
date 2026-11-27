import { useReducer } from 'react';
import { CompareToggle } from './components/CompareToggle';
import { HelpButton, IntroCard } from './components/IntroCard';
import { LabScene } from './components/LabScene';
import { SwitchDialog } from './components/SwitchDialog';
import { hasSeenIntro, rememberIntroSeen } from './state/introStorage';
import { labReducer, startingState } from './state/labState';

export default function App() {
  const [state, dispatch] = useReducer(labReducer, undefined, () => startingState(hasSeenIntro()));

  const closeIntro = () => {
    rememberIntroSeen();
    dispatch({ type: 'closeIntro' });
  };

  return (
    <div className="app">
      <LabScene state={state} dispatch={dispatch} />
      <div className="toolbar">
        <CompareToggle on={state.compare} onToggle={() => dispatch({ type: 'toggleCompare' })} />
        <HelpButton onClick={() => dispatch({ type: 'openIntro' })} />
      </div>
      <SwitchDialog pending={state.pendingSwitch} dispatch={dispatch} />
      <IntroCard open={state.introOpen} onClose={closeIntro} />
    </div>
  );
}
