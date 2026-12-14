import { lazy } from 'react';

/** UI entry points of the feature, lazy-loaded so each feature becomes its own bundle chunk. */
export const LoginPage = lazy(() => import('./containers/LoginPage'));
export const ProfilePage = lazy(() => import('./containers/ProfilePage'));
