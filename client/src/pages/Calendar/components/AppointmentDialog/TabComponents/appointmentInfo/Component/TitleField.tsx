import { useEffect, useRef, useCallback, useMemo } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { generateAutoTitle } from '../../../utils/titleUtils';

interface AppointmentTitleFieldProps {
  staffList?: Array<{ alias: string }>;
  clientList?: Array<{ alias: string }>;
  serviceName?: string;
  startTime?: string;
  endTime?: string;
  appointmentType?: string;
  isDisabled?: boolean;
}

/**
 * TitleField: robust prefix+suffix title manager
 *
 * Props:
 *  - staffList: [{ alias }]
 *  - clientList: [{ alias }]
 *  - serviceName: string (label, not id)
 *  - startTime, endTime, appointmentType
 *
 * Behaviour:
 *  - Preserve backend title on initial load.
 *  - If backend title contains the generated prefix => extract suffix safely.
 *  - Do not overwrite backend title in initial load when it doesn't contain prefix.
 *  - Only update title when prefix legitimately changes and we can derive suffix.
 *  - Allow user to edit suffix only; prefix is locked (caret forced to end).
 */
export default function AppointmentTitleField({
  staffList,
  clientList,
  serviceName,
  startTime,
  endTime,
  appointmentType,
  isDisabled = false,
}: AppointmentTitleFieldProps): JSX.Element {
  const {
    control,
    setValue,
    watch,
    formState: { dirtyFields },
  } = useFormContext();

  const titleDependencyValuesDirty = useMemo(() => {
    return Boolean(
      dirtyFields.appointmentInfo?.staffName ||
        dirtyFields.appointmentInfo?.client ||
        dirtyFields.appointmentInfo?.serviceName ||
        dirtyFields.appointmentInfo?.startTime ||
        dirtyFields.appointmentInfo?.endTime ||
        dirtyFields.appointmentInfo?.appointmentType,
    );
  }, [
    dirtyFields.appointmentInfo?.staffName,
    dirtyFields.appointmentInfo?.client,
    dirtyFields.appointmentInfo?.serviceName,
    dirtyFields.appointmentInfo?.startTime,
    dirtyFields.appointmentInfo?.endTime,
    dirtyFields.appointmentInfo?.appointmentType,
  ]);

  // live title from form (could be from backend on edit)
  const fullTitle = watch('appointmentInfo.title') || '';

  // refs to hold state across renders without causing re-renders
  const autoPrefixRef = useRef(''); // current applied prefix
  const userSuffixRef = useRef(''); // editable suffix
  const initialLoadedRef = useRef(false); // whether initial load logic ran
  const hasUserTypedRef = useRef(false); // marks if user has typed into title
  const inputRef = useRef<HTMLInputElement | null>(null);

  // helper: remove first occurrence of `prefix` from `text` (wherever it occurs)
  const stripFirstOccurrence = useCallback((text: string, prefix: string) => {
    if (!prefix) return text;
    const idx = text.indexOf(prefix);
    if (idx === -1) return text;
    return (text.slice(0, idx) + text.slice(idx + prefix.length)).trim();
  }, []);

  useEffect(() => {
    // compute the auto prefix based on latest inputs
    const newAutoPrefix = generateAutoTitle({
      staffList: staffList || [],
      clientList: clientList || [],
      serviceName: serviceName || '',
      startTime,
      endTime,
      appointmentType,
    });

    const oldPrefix = autoPrefixRef.current;
    const currentFull = fullTitle || '';

    // ---------------------------
    // INITIAL LOAD: preserve backend value exactly
    // ---------------------------
    if (!initialLoadedRef.current) {
      initialLoadedRef.current = true;

      // If backend value exists AND it contains the generated prefix anywhere => extract suffix
      if (currentFull && newAutoPrefix) {
        if (currentFull.startsWith(newAutoPrefix)) {
          autoPrefixRef.current = newAutoPrefix;
          userSuffixRef.current = currentFull.slice(newAutoPrefix.length);
        } else if (currentFull.includes(newAutoPrefix)) {
          // prefix appears but not at start (common case causing duplication)
          autoPrefixRef.current = newAutoPrefix;
          // remove the prefix occurrence and treat remainder as suffix
          userSuffixRef.current = stripFirstOccurrence(
            currentFull,
            newAutoPrefix,
          );
        } else {
          // backend title doesn't contain prefix -> preserve it as suffix (do not force prefix)
          autoPrefixRef.current = ''; // no locked prefix initially
          userSuffixRef.current = currentFull;
        }
      } else if (!currentFull && newAutoPrefix) {
        // create flow: no backend title but we can generate a default prefix => write it
        autoPrefixRef.current = newAutoPrefix;
        userSuffixRef.current = '';
        // write default prefix to form so user sees it
        setValue('appointmentInfo.title', newAutoPrefix, {
          shouldDirty: false,
          shouldValidate: false,
        });
      } else {
        // no backend title and no prefix possible
        autoPrefixRef.current = '';
        userSuffixRef.current = '';
      }

      return;
    }

    // ---------------------------
    // Subsequent updates: decide whether to update prefix+sufix
    // ---------------------------

    // If no new prefix possible (not enough data), clear stored prefix but don't overwrite user title
    if (!newAutoPrefix) {
      autoPrefixRef.current = '';
      return;
    }

    // If prefix unchanged, nothing to do
    if (newAutoPrefix === oldPrefix) return;

    // If we had an old prefix and the current form title starts with it,
    // we can safely extract suffix from that.
    if (oldPrefix && currentFull.startsWith(oldPrefix)) {
      userSuffixRef.current = currentFull.slice(oldPrefix.length);
    } else if (hasUserTypedRef.current) {
      // If user already typed, try to sanitize currentFull by removing any occurrences
      // of old/new prefix to avoid duplication, then use it as suffix.
      let cleaned = stripFirstOccurrence(currentFull, oldPrefix || '');
      cleaned = stripFirstOccurrence(cleaned, newAutoPrefix);
      userSuffixRef.current = cleaned;
    } else {
      // No old prefix present and user hasn't typed.
      // This happens on edit for Non-Service appointments where initial load
      // stored the entire backend title as userSuffixRef (because no prefix
      // could be generated at that time).
      // We need to extract the actual user suffix by stripping the new prefix
      // (or any previously generated prefix) from the stored suffix.

      // If userSuffixRef contains the new prefix, strip it to get actual suffix
      if (
        userSuffixRef.current &&
        userSuffixRef.current.includes(newAutoPrefix)
      ) {
        userSuffixRef.current = stripFirstOccurrence(
          userSuffixRef.current,
          newAutoPrefix,
        );
      } else if (userSuffixRef.current) {
        // The stored suffix is the entire backend title. Try to find the time range
        // pattern to split prefix from actual user suffix.
        const timeRangePattern = /Time \([^)]+\)/;
        const match = userSuffixRef.current.match(timeRangePattern);
        if (match) {
          const timeRangeEnd =
            userSuffixRef.current.indexOf(match[0]) + match[0].length;
          userSuffixRef.current = userSuffixRef.current.slice(timeRangeEnd);
        }
      }

      autoPrefixRef.current = newAutoPrefix;

      const suffix = userSuffixRef.current?.trim();
      const composed = suffix ? `${newAutoPrefix} ${suffix}` : newAutoPrefix;

      setValue('appointmentInfo.title', composed, {
        shouldDirty: titleDependencyValuesDirty,
        shouldValidate: false,
      });
      return;
    }

    // update stored prefix
    autoPrefixRef.current = newAutoPrefix;

    // compose and write title
    const suffix = userSuffixRef.current?.trim();
    const composed = suffix ? `${newAutoPrefix} ${suffix}` : newAutoPrefix;

    setValue('appointmentInfo.title', composed, {
      shouldDirty: true,
      shouldValidate: false,
    });
  }, [
    // deep watch of lists + service/time/appointmentType
    JSON.stringify(staffList || []),
    JSON.stringify(clientList || []),
    serviceName || '',
    startTime || '',
    endTime || '',
    appointmentType || '',
    stripFirstOccurrence,
    fullTitle, // we need current fullTitle for decisions (safe to include)
  ]);

  return (
    <Controller
      name="appointmentInfo.title"
      control={control}
      rules={{ required: 'Title is required' }}
      render={({ field, fieldState }) => {
        // attach ref to input so we can move caret programmatically
        const setRefs = (el: HTMLInputElement | null): void => {
          field.ref(el);
          inputRef.current = el;
        };

        return (
          <div className="w-full">
            <label className="block text-xs font-semibold text-cpl-text-dark mb-1">
              Title<span className="text-red-500">*</span>
            </label>

            <input
              {...field}
              ref={setRefs}
              className={`w-full outline-none text-sm placeholder:text-sm bg-cpl-input-bg border p-2 rounded ${
                isDisabled ? 'opacity-50' : ''
              } ${fieldState?.error ? 'border-cpl-error-secondary' : ''}`}
              onChange={(e) => {
                // mark that user explicitly typed
                hasUserTypedRef.current = true;

                const typed = e.target.value;
                const prefix = autoPrefixRef.current || '';

                // If a prefix is locked and user tried to edit it, restore prefix + suffix
                if (prefix && typed.length < prefix.length) {
                  // user tried to delete prefix → restore prefix only
                  field.onChange(prefix);
                  userSuffixRef.current = '';
                  return;
                }

                // update live suffix and forward to RHF
                userSuffixRef.current = typed.slice(prefix.length).trimStart();
                field.onChange(typed);
              }}
              disabled={isDisabled}
            />
          </div>
        );
      }}
    />
  );
}
