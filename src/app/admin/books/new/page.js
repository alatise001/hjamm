import { createBook } from '@/lib/adminBooksActions';
import BooksForm from '@/components/admin/booksForm';

export const metadata = {
  title: 'Add book | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default function NewBookPage() {
  return <BooksForm action={createBook} />;
}
