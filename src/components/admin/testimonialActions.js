import { Button } from '@/components/ui/button';
import { approveTestimonial, hideTestimonial } from '@/lib/adminTeamActions';

export default function TestimonialActions({ id, status }) {
  return (
    <div className="flex items-center gap-3">
      {status !== 'APPROVED' && (
        <form action={approveTestimonial}>
          <input type="hidden" name="id" value={id} />
          <Button
            type="submit"
            variant="admin-outline"
            size="sm"
            className="px-2 py-[5px] text-[12px]"
          >
            Approve
          </Button>
        </form>
      )}
      {status !== 'REJECTED' && (
        <form action={hideTestimonial}>
          <input type="hidden" name="id" value={id} />
          <Button
            type="submit"
            variant="admin-outline"
            size="sm"
            className="px-2 py-[5px] text-[12px]"
          >
            Hide
          </Button>
        </form>
      )}
    </div>
  );
}