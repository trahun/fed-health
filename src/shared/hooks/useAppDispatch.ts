import { useDispatch } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';

// Feature thunks declare only the services they need, so this hook is deliberately loose on
// State/Extra. That keeps features independent from the app layer's concrete store types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type FeatureDispatch = ThunkDispatch<any, any, UnknownAction>;
export const useAppDispatch = () => useDispatch<FeatureDispatch>();
