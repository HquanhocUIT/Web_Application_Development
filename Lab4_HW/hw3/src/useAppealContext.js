import { useContext } from 'react';
import { AppealContext } from './appealContext.js';

export default function useAppealContext() {
  const context = useContext(AppealContext);
  if (!context) throw new Error('useAppealContext must be used within AppealProvider.');
  return context;
}
