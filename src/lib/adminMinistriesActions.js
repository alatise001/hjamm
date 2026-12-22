'use server';

export async function createMinistry(previousState, formData) {
  void previousState;
  void formData;
  return { ok: false, message: 'Not connected yet' };
}

export async function updateMinistry(previousState, { ministryId, formData }) {
  void previousState;
  void ministryId;
  void formData;
  return { ok: false, message: 'Not connected yet' };
}
