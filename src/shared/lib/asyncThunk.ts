import { createAsyncThunk } from '@reduxjs/toolkit';
import { toErrorMessage } from './errors';

/**
 * Dependency injection for thunks. Each feature declares ONLY the services it needs
 * (`Extra`); the store provides a superset at runtime (see app/store.ts). Features therefore
 * never import the app layer, and every thunk can be tested with a fake service object.
 */
export function createApiThunkFactory<Extra>() {
  return function createApiThunk<Returned, Arg = void>(
    typePrefix: string,
    call: (arg: Arg, services: Extra) => Promise<Returned>,
  ) {
    return createAsyncThunk<Returned, Arg, { extra: Extra; rejectValue: string }>(
      typePrefix,
      async (arg, { extra, rejectWithValue }) => {
        try {
          return await call(arg, extra);
        } catch (error) {
          return rejectWithValue(toErrorMessage(error));
        }
      },
    );
  };
}
