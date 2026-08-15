import { showSnackbar } from './Snacpar';

// Helper functions to replace GetUtils
const isEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
const isPhoneNumber = (val: string) => /^\+?[0-9]{7,15}$/.test(val);
const isNum = (val: string) => !isNaN(Number(val)) && val.trim() !== '';

export function validInput(
  val: string,
  min: number,
  max: number,
  type: string,
  empty: boolean = false
): string | null {
  if (!val && empty) {
    return null;
  }

  if (type === 'email' || type === 'Email') {
    if (!isEmail(val)) {
      return "Not a valid email";
    }
  }

  if (type === 'phone') {
    if (!isPhoneNumber(val)) {
      return "Not a valid phone number";
    }
  }

  if (type === 'number') {
    if (!isNum(val)) {
      return "Not a valid number";
    }
  }

  if (type === 'integer') {
    if (!Number.isInteger(Number(val))) {
      return "Not a valid integer";
    }
  }

  if (type === 'decimal') {
    if (!isNum(val)) {
      return "Not a valid decimal";
    }
  }

  if (!val || val.trim().length === 0) {
    return "Can't be empty";
  }

  if (val.length > max) {
    return `Can't be larger than ${max}`;
  }

  if (val.length < min) {
    return `Can't be less than ${min}`;
  }

  return null;
}

export function validInputsnak(
  val: string,
  min: number,
  max: number,
  type: string
): boolean {
  if (!val || val.trim().length === 0) {
    showSnackbar("Error", "Field cannot be empty", "red");
    return false;
  }

  if (val.length > max) {
    showSnackbar("Error", `Field max length is ${max}`, "red");
    return false;
  }

  if (val.length < min) {
    showSnackbar("Error", `Field min length is ${min}`, "red");
    return false;
  }

  if (type === 'email' && !isEmail(val)) {
    showSnackbar("Error", "Invalid email address", "red");
    return false;
  }

  if (type === 'phone' && !isPhoneNumber(val)) {
    showSnackbar("Error", "Invalid phone number", "red");
    return false;
  }

  return true;
}
