'use server';

export async function createEvent(previousState, formData) {
  void previousState;
  void formData;
  return { ok: false, message: 'Not connected yet' };
}

export async function archiveEvent(eventId) {
  void eventId;
  return { ok: false, message: 'Not connected yet' };
}

export async function unpublishEvent(eventId) {
  void eventId;
  return { ok: false, message: 'Not connected yet' };
}

export async function moveEventToDeleted(eventId) {
  void eventId;
  return { ok: false, message: 'Not connected yet' };
}
