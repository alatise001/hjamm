'use server';

export async function createTeamMember(previousState, formData) {
  void previousState;
  void formData;
  return { ok: false, message: 'Not connected yet' };
}

export async function updateTeamMember(previousState, { profileId, formData }) {
  void previousState;
  void profileId;
  void formData;
  return { ok: false, message: 'Not connected yet' };
}

export async function approveTestimonial(formData) {
  void formData;
  return { ok: false, message: 'Not connected yet' };
}

export async function hideTestimonial(formData) {
  void formData;
  return { ok: false, message: 'Not connected yet' };
}
