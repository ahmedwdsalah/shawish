import { Redirect } from 'expo-router';

import { useSession } from '@/data/store';

export default function Index() {
  const session = useSession((state) => state.session);
  const onboarded = useSession((state) => state.onboarded);

  if (!session) return <Redirect href="/welcome" />;
  if (session.role === 'student') {
    return onboarded ? <Redirect href="/student" /> : <Redirect href="/onboarding" />;
  }
  if (session.role === 'staff') return <Redirect href="/staff" />;
  return <Redirect href="/admin" />;
}
