import { useReducer } from 'react';
import { LabScene } from './components/LabScene';
import { SwitchDialog } from './components/SwitchDialog';
import { initialLabState, labReducer } from './state/labState';

export default function App() {
  const [state, dispatch] = useReducer(labReducer, initialLabState);

  return (
    <div className="app">
      <LabScene state={state} dispatch={dispatch} />
      <SwitchDialog pending={state.pendingSwitch} dispatch={dispatch} />
    </div>
  );
}
