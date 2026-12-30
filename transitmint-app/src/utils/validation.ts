export interface RegistrationInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export type RegistrationField =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'password'
  | 'confirmPassword'
  | 'acceptedTerms';

export type RegistrationErrors = Partial<Record<RegistrationField, string>>;

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

export function sanitizeName(value: string): string {
  return value.replace(/\s+/g, ' ').trimStart();
}

export function sanitizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function sanitizePhone(value: string): string {
  return value.replace(/[^\d+]/g, '').slice(0, 13);
}

export function validateFullName(value: string): string | undefined {
  const cleaned = value.trim();
  if (!cleaned) {
    return 'Full name is required.';
  }
  if (cleaned.length < 2) {
    return 'Name must be at least 2 characters.';
  }
  if (cleaned.length > 60) {
    return 'Name must be 60 characters or fewer.';
  }
  if (!/^[A-Za-z][A-Za-z\s'-]*$/.test(cleaned)) {
    return 'Use letters, spaces, hyphens, or apostrophes only.';
  }
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const cleaned = sanitizeEmail(value);
  if (!cleaned) {
    return 'Email address is required.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(cleaned)) {
    return 'Enter a valid email address (e.g. name@example.com).';
  }
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const digits = value.replace(/\D/g, '');
  if (!digits) {
    return 'Mobile number is required.';
  }
  if (digits.length < 10 || digits.length > 13) {
    return 'Enter a valid 10–13 digit mobile number.';
  }
  return undefined;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  if (!password) {
    return { score: 0, label: 'Too weak', checks };
  }
  if (passedCount <= 2) {
    return { score: 1, label: 'Weak', checks };
  }
  if (passedCount === 3) {
    return { score: 2, label: 'Fair', checks };
  }
  if (passedCount === 4) {
    return { score: 3, label: 'Good', checks };
  }
  return { score: 4, label: 'Strong', checks };
}

export function validatePassword(value: string): string | undefined {
  if (!value) {
    return 'Password is required.';
  }
  if (value.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (/\s/.test(value)) {
    return 'Password cannot contain spaces.';
  }
  const { checks } = evaluatePasswordStrength(value);
  if (!checks.hasUpper || !checks.hasLower || !checks.hasNumber || !checks.hasSpecial) {
    return 'Include uppercase, lowercase, a number, and a special character.';
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): string | undefined {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return undefined;
}

export function validateRegistrationForm(input: RegistrationInput): {
  errors: RegistrationErrors;
  isValid: boolean;
} {
  const errors: RegistrationErrors = {};

  const nameErr = validateFullName(input.fullName);
  if (nameErr) errors.fullName = nameErr;

  const emailErr = validateEmail(input.email);
  if (emailErr) errors.email = emailErr;

  const phoneErr = validatePhone(input.phone);
  if (phoneErr) errors.phone = phoneErr;

  const passwordErr = validatePassword(input.password);
  if (passwordErr) errors.password = passwordErr;

  const confirmErr = validateConfirmPassword(input.password, input.confirmPassword);
  if (confirmErr) errors.confirmPassword = confirmErr;

  if (!input.acceptedTerms) {
    errors.acceptedTerms = 'Please accept the Terms & Privacy Policy to continue.';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
