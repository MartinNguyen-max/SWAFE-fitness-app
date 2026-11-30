// Shared input rules. The server actions always check these (the browser checks can be bypassed),
// and the forms use the same limits in their HTML attributes so most mistakes are caught early.

// Our group's prefix in the shared backend (see docs/api.md and docs/decisions.md D15)
export const GROUP_PREFIX = "g10";

// Max lengths come from the backend's DTOs (docs/api.md). The number ranges are our own,
// because the backend accepts anything – even "-1 sets".
export const LIMITS = {
  firstName: 64,
  lastName: 32,
  email: 254,
  passwordMin: 4,
  passwordMax: 60,
  programName: 64,
  description: 4096,
  exerciseName: 64,
  time: 32,
  setsMax: 50,
  repsMax: 500,
};

// name@domain.tld – no spaces, exactly one "@", and a top-level domain of at least 2 letters
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

// The same rule for the HTML "pattern" attribute, so the browser can check it before sending
export const EMAIL_PATTERN = "[^\\s@]+@[^\\s@]+\\.[A-Za-z]{2,}";

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

// The backend returns users from every group, so our trainers are recognised by the "g10_" email prefix
export function hasGroupPrefix(email: string): boolean {
  return email.toLowerCase().startsWith(`${GROUP_PREFIX}_`);
}

// Returns an error message, or null when the fields are fine
export function checkUserFields(u: { firstName: string; lastName: string; email: string }): string | null {
  if (!u.firstName || !u.lastName || !u.email) return "First name, last name and email are required.";
  if (u.firstName.length > LIMITS.firstName) return `First name can be at most ${LIMITS.firstName} characters.`;
  if (u.lastName.length > LIMITS.lastName) return `Last name can be at most ${LIMITS.lastName} characters.`;
  if (u.email.length > LIMITS.email || !isValidEmail(u.email)) return "Enter a valid email address, e.g. anna@fit.dk.";
  return null;
}

export function checkNewPassword(password: string): string | null {
  if (password.length < LIMITS.passwordMin) return `The password must be at least ${LIMITS.passwordMin} characters.`;
  if (password.length > LIMITS.passwordMax) return `The password can be at most ${LIMITS.passwordMax} characters.`;
  if (password.trim() !== password) return "The password can't start or end with a space.";
  return null;
}

// The backend's "Email address all ready registered" in plain English
export function friendlyUserError(message: string): string {
  return /registered/i.test(message) ? "This email is already in use." : message;
}
