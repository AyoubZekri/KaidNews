import React from 'react';
import { DateInput } from './DateInput';

type Kind = 'time' | 'date' | 'datetime-local';

interface PickerFieldProps {
  type: Kind;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  'aria-label'?: string;
  /** false: no calendar button */
  picker?: boolean;
}

/**
 * A date / time field taking and giving its value as a string: our own field (typed year first, Western digits,
 * French hints, the calendar button opening the phone's / browser's picker), the same on the phone and the computer.
 */
export const PickerField: React.FC<PickerFieldProps> = ({ type, value, onChange, className = 'tk-input', 'aria-label': label, picker }) => (
  <DateInput className={className} type={type} value={value} onChange={e => onChange(e.target.value)} aria-label={label} picker={picker} />
);
