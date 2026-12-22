import InviteUserForm from '@/components/admin/inviteUserForm';

export const metadata = {
  title: 'Invite dashboard user | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default function InviteUserPage() {
  return <InviteUserForm />;
}
