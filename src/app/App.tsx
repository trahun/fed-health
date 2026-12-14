import { useApplyTheme } from '@/features/settings';
import { AppRoutes } from './routes';

export function App() {
  useApplyTheme();
  return <AppRoutes />;
}
