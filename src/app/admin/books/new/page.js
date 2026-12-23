import { createBook } from '@/lib/adminBooksActions';
import BooksForm from '@/components/admin/booksForm';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Add book | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function NewBookPage() {
  await requireUser();
  return <BooksForm action={createBook} />;
}
