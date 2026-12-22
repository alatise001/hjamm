import { notFound } from 'next/navigation';

import { getAdminBook } from '@/lib/adminBooks';
import { updateBook } from '@/lib/adminBooksActions';
import BooksForm from '@/components/admin/booksForm';

export const metadata = {
  title: 'Edit book | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function EditBookPage({ params }) {
  const { id } = await params;
  const entry = await getAdminBook(id);

  if (!entry) {
    notFound();
  }

  return <BooksForm entry={entry} action={updateBook} />;
}
