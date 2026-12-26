export {
  formatSubmissionTime,
} from '@/lib/date';
export {
  getAdminDashboardData,
  getAdminSubmission,
} from '@/lib/data/admin/dashboard';

export function shortId(id) {
  return String(id).slice(-4).toUpperCase();
}
