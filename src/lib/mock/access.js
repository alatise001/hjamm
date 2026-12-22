const PAGE_SIZE = 5;
const ROLES = ['ADMIN', 'EDITOR'];

export const users = [
  {
    id: 'us-00000001',
    name: 'Sample Admin One',
    email: 'admin-one@example.test',
    username: 'admin-one',
    role: 'ADMIN',
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
    passwordHash: '',
  },
  {
    id: 'us-00000002',
    name: 'Sample Editor One',
    email: 'editor-one@example.test',
    username: 'editor-one',
    role: 'EDITOR',
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40),
    passwordHash: '',
  },
  {
    id: 'us-00000003',
    name: 'Sample Editor Two',
    email: 'editor-two@example.test',
    username: 'editor-two',
    role: 'EDITOR',
    isActive: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
    passwordHash: '',
  },
];

export const getAdminUsers = async (filters) => {
  const { search = '', role = '', page = 1 } = filters;
  const safeRole = ROLES.includes(role) ? role : '';
  const query = String(search ?? '').trim();
  const pageNumber = Math.max(1, Number(page) || 1);

  let filtered = users.filter((row) => {
    const needle = query.toLowerCase();
    const matchesSearch =
      !query ||
      (row.name ?? '').toLowerCase().includes(needle) ||
      row.email.toLowerCase().includes(needle) ||
      (row.username ?? '').toLowerCase().includes(needle);
    const matchesRole = !safeRole || row.role === safeRole;
    return matchesSearch && matchesRole;
  });

  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(pageNumber, pageCount);

  const entries = filtered
    .slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    .map((row) => ({
      id: row.id,
      name: row.name ?? row.username ?? row.email,
      email: row.email,
      role: row.role,
      isActive: row.isActive,
      createdAt: row.createdAt,
    }));

  return {
    entries,
    total,
    totalCount: users.length,
    pageCount,
    currentPage,
    role: safeRole,
    search: query,
  };
};

export const getAdminUserById = async (id) => {
  const row = users.find((r) => r.id === id);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name ?? row.username ?? row.email,
    email: row.email,
    role: row.role,
    isActive: row.isActive,
    createdAt: row.createdAt,
  };
};
