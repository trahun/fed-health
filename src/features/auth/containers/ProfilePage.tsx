import { PageHeader, Panel } from '@/shared/ui/primitives';
import { ProfileCard } from '../components/ProfileCard';
import { useAuth } from '../model/hooks';

export default function ProfilePage() {
  const { user, profileRequest, saveProfile } = useAuth();
  if (!user) return null;
  return (
    <>
      <PageHeader title="Profile" subtitle="Your account details are visible to other members of your federation." />
      <Panel className="panel--narrow">
        <ProfileCard user={user} saving={profileRequest.status === 'loading'} error={profileRequest.error} saved={profileRequest.status === 'succeeded'} onSave={(p) => void saveProfile(p)} />
      </Panel>
    </>
  );
}
