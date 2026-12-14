import type { BatteryCondition } from '../ml/types.ts';

export function formatTemp(celsius: number, unit: 'C' | 'F'): string {
  if (unit === 'F') {
    const f = (celsius * 9) / 5 + 32;
    return `${f.toFixed(1)} °F`;
  }
  return `${celsius.toFixed(1)} °C`;
}

export function toCelsius(value: number, unit: 'C' | 'F'): number {
  if (unit === 'F') {
    return ((value - 32) * 5) / 9;
  }
  return value;
}

export function fromCelsius(celsius: number, unit: 'C' | 'F'): number {
  if (unit === 'F') {
    return Math.round(((celsius * 9) / 5 + 32) * 10) / 10;
  }
  return Math.round(celsius * 10) / 10;
}

export function getConditionMeta(condition: BatteryCondition): {
  label: string;
  textClass: string;
  accentHex: string;
  rangeLabel: string;
} {
  switch (condition) {
    case 'Excellent':
      return {
        label: 'Excellent',
        textClass: 'text-[#176B52] dark:text-[#6EE7B7]',
        accentHex: '#176B52',
        rangeLabel: '90% – 100%',
      };
    case 'Good':
      return {
        label: 'Good',
        textClass: 'text-[#218565] dark:text-[#86EFAC]',
        accentHex: '#218565',
        rangeLabel: '80% – 89.99%',
      };
    case 'Fair':
      return {
        label: 'Fair',
        textClass: 'text-[#B99A57] dark:text-[#D5B66F]',
        accentHex: '#B99A57',
        rangeLabel: '70% – 79.99%',
      };
    case 'Poor':
      return {
        label: 'Poor',
        textClass: 'text-[#B91C1C] dark:text-[#FCA5A5]',
        accentHex: '#B91C1C',
        rangeLabel: 'Below 70%',
      };
  }
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
