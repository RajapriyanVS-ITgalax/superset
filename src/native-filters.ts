import * as rison from 'rison';

interface SettingsJsonFilter {
  filterId?: string;
  column?: string;
  operator?: string;
  allowedValues?: unknown;
}

interface SettingsJsonPayload {
  filters?: SettingsJsonFilter[];
}

interface SupersetNativeFilterEntry {
  extraFormData: {
    filters: Array<{
      col: string;
      op: string;
      val: string[];
    }>;
  };
}

const DEBUG_PREFIX = '[superset-widget/native-filters]';

export function buildNativeFiltersFromSettingsJson(settingsJson: string): string {
  if (!settingsJson || typeof settingsJson !== 'string') {
    return '';
  }

  try {
    const parsed = JSON.parse(settingsJson) as SettingsJsonPayload;

    if (!parsed?.filters?.length) {
      return '';
    }

    const filterObject: Record<string, SupersetNativeFilterEntry> = {};

    for (const filter of parsed.filters) {
      if (!filter?.filterId || !filter?.column) continue;

      const values = Array.isArray(filter.allowedValues)
        ? filter.allowedValues
            .filter((v): v is string => typeof v === 'string')
            .map(v => v.trim())
            .filter(Boolean)
        : [];

      if (!values.length) continue;

      filterObject[filter.filterId] = {
        extraFormData: {
          filters: [
            {
              col: filter.column,
              op: (filter.operator || 'IN').toUpperCase(),
              val: values,
            },
          ],
        },
      };
    }

    if (!Object.keys(filterObject).length) {
      return '';
    }

    const encoded = rison.encode(filterObject);

    console.log(`${DEBUG_PREFIX} encoded rison`, encoded);

    return encoded;
  } catch (err) {
    console.warn(`${DEBUG_PREFIX} failed`, err);
    return '';
  }
}