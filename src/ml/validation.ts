import type {
  BatteryDiagnosticsInput,
  CsvValidationSummary,
  ValidationRowError,
} from './types.ts';

export const REQUIRED_COLUMNS = [
  'charge_cycles',
  'avg_temperature',
  'age_months',
  'fast_charge_share',
] as const;

export const OPTIONAL_TARGET_COLUMN = 'battery_health';

export function parseCsvText(csvText: string): {
  headers: string[];
  rows: Record<string, string>[];
} {
  const lines: string[] = [];
  let current = '';
  let inQuotes = false;

  const cleaned = csvText.replace(/^\uFEFF/, '');
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '"') {
      if (inQuotes && cleaned[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && cleaned[i + 1] === '\n') i++;
      if (current.trim().length > 0) lines.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) lines.push(current);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const splitRow = (line: string): string[] => {
    const cols: string[] = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (quoted && line[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (ch === ',' && !quoted) {
        cols.push(cell.trim());
        cell = '';
      } else {
        cell += ch;
      }
    }
    cols.push(cell.trim());
    return cols;
  };

  const headers = splitRow(lines[0]);
  const rows: Record<string, string>[] = [];

  for (let r = 1; r < lines.length; r++) {
    const values = splitRow(lines[r]);
    const rowObj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rowObj[h] = values[idx] ?? '';
    });
    rows.push(rowObj);
  }

  return { headers, rows };
}

export function autoDetectColumnMapping(headers: string[]): Record<string, string> {
  const aliases: Record<string, string[]> = {
    charge_cycles: ['charge_cycles', 'cycles', 'cycle_count', 'charging_cycles', 'chargecycles'],
    avg_temperature: ['avg_temperature', 'temperature', 'temp', 'avg_temp', 'temp_c', 'temperature_c'],
    age_months: ['age_months', 'age', 'phone_age', 'device_age', 'months'],
    fast_charge_share: ['fast_charge_share', 'fast_charge', 'fast_charging_share', 'fast_charge_pct'],
    battery_health: ['battery_health', 'health', 'soh', 'actual_health', 'battery_health_pct'],
  };

  const normalized = headers.map((h) => ({
    original: h,
    clean: h.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_'),
  }));

  const mapping: Record<string, string> = {};
  for (const [target, candidates] of Object.entries(aliases)) {
    const exact = normalized.find((n) => n.clean === target);
    if (exact) {
      mapping[target] = exact.original;
      continue;
    }
    const match = normalized.find((n) =>
      candidates.some((c) => n.clean === c || n.clean.includes(c))
    );
    if (match) {
      mapping[target] = match.original;
    }
  }
  return mapping;
}

export function validateCsvRows(
  rows: Record<string, string>[],
  mapping: Record<string, string>
): CsvValidationSummary {
  const validRecords: CsvValidationSummary['validRecords'] = [];
  const invalidRecords: ValidationRowError[] = [];
  const seenSignatures = new Set<string>();

  let duplicateCount = 0;
  let missingValueCount = 0;
  let outOfRangeCount = 0;

  const hasTargetMapping = Boolean(mapping[OPTIONAL_TARGET_COLUMN]);
  let hasActualTarget = false;

  rows.forEach((rawRow, idx) => {
    const rowIndex = idx + 1;
    const reasons: string[] = [];

    const rawCycles = rawRow[mapping.charge_cycles] ?? '';
    const rawTemp = rawRow[mapping.avg_temperature] ?? '';
    const rawAge = rawRow[mapping.age_months] ?? '';
    const rawFast = rawRow[mapping.fast_charge_share] ?? '';

    const missingFields: string[] = [];
    if (rawCycles === '') missingFields.push('charge_cycles');
    if (rawTemp === '') missingFields.push('avg_temperature');
    if (rawAge === '') missingFields.push('age_months');
    if (rawFast === '') missingFields.push('fast_charge_share');

    if (missingFields.length > 0) {
      missingValueCount++;
      reasons.push(`Missing value(s): ${missingFields.join(', ')}`);
    }

    const charge_cycles = Number(rawCycles);
    const avg_temperature = Number(rawTemp);
    const age_months = Number(rawAge);
    const fast_charge_share = Number(rawFast);

    if (rawCycles !== '' && !Number.isFinite(charge_cycles)) {
      reasons.push(`Invalid numeric value for charge_cycles ("${rawCycles}")`);
    } else if (rawCycles !== '' && (charge_cycles < 0 || charge_cycles > 1500)) {
      outOfRangeCount++;
      reasons.push(`charge_cycles (${charge_cycles}) outside valid range [0, 1500]`);
    }

    if (rawTemp !== '' && !Number.isFinite(avg_temperature)) {
      reasons.push(`Invalid numeric value for avg_temperature ("${rawTemp}")`);
    } else if (rawTemp !== '' && (avg_temperature < 15 || avg_temperature > 50)) {
      outOfRangeCount++;
      reasons.push(`avg_temperature (${avg_temperature}°C) outside valid range [15, 50]`);
    }

    if (rawAge !== '' && !Number.isFinite(age_months)) {
      reasons.push(`Invalid numeric value for age_months ("${rawAge}")`);
    } else if (rawAge !== '' && (age_months < 0 || age_months > 48)) {
      outOfRangeCount++;
      reasons.push(`age_months (${age_months}) outside valid range [0, 48]`);
    }

    if (rawFast !== '' && !Number.isFinite(fast_charge_share)) {
      reasons.push(`Invalid numeric value for fast_charge_share ("${rawFast}")`);
    } else if (rawFast !== '' && (fast_charge_share < 0 || fast_charge_share > 100)) {
      outOfRangeCount++;
      reasons.push(`fast_charge_share (${fast_charge_share}%) outside valid range [0, 100]`);
    }

    let actualTarget: number | undefined;
    if (hasTargetMapping) {
      const rawTarget = rawRow[mapping[OPTIONAL_TARGET_COLUMN]] ?? '';
      if (rawTarget !== '') {
        const parsedTarget = Number(rawTarget);
        if (Number.isFinite(parsedTarget) && parsedTarget >= 0 && parsedTarget <= 100) {
          actualTarget = parsedTarget;
          hasActualTarget = true;
        }
      }
    }

    const signature = `${rawCycles}|${rawTemp}|${rawAge}|${rawFast}`;
    if (seenSignatures.has(signature) && missingFields.length === 0) {
      duplicateCount++;
    } else {
      seenSignatures.add(signature);
    }

    if (reasons.length > 0) {
      invalidRecords.push({ rowIndex, rawRow, reasons });
    } else {
      const inputs: BatteryDiagnosticsInput = {
        charge_cycles,
        avg_temperature,
        age_months,
        fast_charge_share,
      };
      validRecords.push({
        rowIndex,
        inputs,
        actual_battery_health: actualTarget,
        originalRow: rawRow,
      });
    }
  });

  return {
    totalRows: rows.length,
    validCount: validRecords.length,
    invalidCount: invalidRecords.length,
    duplicateCount,
    missingValueCount,
    outOfRangeCount,
    hasActualTarget,
    validRecords,
    invalidRecords,
  };
}
