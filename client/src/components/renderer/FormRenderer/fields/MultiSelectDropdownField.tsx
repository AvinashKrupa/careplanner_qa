import { MultiSelectDropdown } from '@/components/ui/multi-select';
import { MultiSelectDropdownFieldProps } from '@/pages/Calendar/components/AppointmentDialog/TabComponents/documents/documentForms/types';
import { ReactElement, useMemo, useState } from 'react';

const MultiSelectDropdownField = ({
  label,
  required,
  addButtonLabel,
  options = [],
  value = [],
  onChange,
  error,
  disabled,
  ...props
}: MultiSelectDropdownFieldProps): ReactElement => {
  const [searchedValue, setSearchValue] = useState<string>('');
  const [selectedOptions, setselectedOptions] = useState([]);

  // ✅ Local filtering
  const filteredOptions = useMemo(() => {
    if (!searchedValue.trim()) return options;
    const search = searchedValue.toLowerCase();
    return options.filter(
      (opt) =>
        opt.label?.toLowerCase().includes(search) ||
        opt.value?.toLowerCase().includes(search),
    );
  }, [options, searchedValue]);

  // ✅ Extract only selected IDs from current value (for UI state)
  const selectedIds = useMemo(() => {
    if (Array.isArray(value)) {
      // If value contains objects {id, staffName}, extract IDs
      if (value.length > 0 && typeof value[0] === 'object') {
        return value.map((v) => v?.id);
      }
      // Otherwise, assume it's an array of string IDs
      return value as string[];
    }
    return [];
  }, [value]);

  const uniqueOptions = useMemo(() => {
    const map = new Map<string, unknown>();

    [...selectedOptions, ...filteredOptions].forEach((opt) => {
      map.set(opt.value, opt);
    });

    return Array.from(map.values());
  }, [selectedOptions, filteredOptions]);

  // ✅ When user selects new IDs, emit enriched objects
  const handleSelectionChange = (ids: string[]): void => {
    const selectedObjects = options.filter((opt) => ids.includes(opt.value));
    setselectedOptions((prev) => [...prev, ...selectedObjects]);
    onChange?.(selectedObjects.map((option) => option.value));
  };

  return (
    <>
      <MultiSelectDropdown
        label={label}
        addButtonLabel={addButtonLabel}
        options={uniqueOptions}
        searchedValue={searchedValue}
        setSearchValue={setSearchValue}
        value={selectedIds}
        onChange={handleSelectionChange} // ✅ custom handler
        error={error || ''}
        required={required}
        showErrorMessage={false}
        disabled={disabled}
        {...props}
      />
    </>
  );
};

export default MultiSelectDropdownField;
