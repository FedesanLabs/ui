import { useId } from 'react';
import type { InputFieldProps } from './InputField.types';
import {
  Control,
  Field,
  FieldLabel,
  IconSlot,
  NativeInput,
  RequiredIndicator,
  SupportingText,
} from './InputField.styles';

/** Native input and associated label/supporting text. Validation stays with the host. */
export function InputField({
  type = 'text',
  variant = 'outline',
  size = 'md',
  fullWidth = true,
  disabled = false,
  readOnly = false,
  required = false,
  error = false,
  label,
  helperText,
  errorMessage,
  startIcon,
  endIcon,
  id,
  ref,
  'aria-describedby': externalDescription,
  'aria-invalid': externalInvalid,
  ...nativeProps
}: InputFieldProps) {
  const generatedId = useId();
  const inputId = id ?? `field-${generatedId}`;
  const supportingId = `${generatedId}-support`;
  const hasErrorMessage = Boolean(errorMessage?.trim());
  const externalError =
    externalInvalid === true ||
    externalInvalid === 'true' ||
    externalInvalid === 'grammar' ||
    externalInvalid === 'spelling';
  const hasError = error || hasErrorMessage || externalError;
  const invalid = externalError
    ? externalInvalid
    : hasError
      ? true
      : externalInvalid;
  const supportingText = hasErrorMessage ? errorMessage : helperText;
  const hasSupportingText = Boolean(supportingText?.trim());
  const description =
    [
      ...new Set([
        ...(externalDescription?.split(/\s+/).filter(Boolean) ?? []),
        ...(hasSupportingText ? [supportingId] : []),
      ]),
    ].join(' ') || undefined;

  return (
    <Field $fullWidth={fullWidth}>
      {label && (
        <FieldLabel htmlFor={inputId}>
          {label}
          {required && (
            <RequiredIndicator aria-hidden="true">*</RequiredIndicator>
          )}
        </FieldLabel>
      )}
      <Control
        $variant={variant}
        $size={size}
        $hasError={hasError}
        $disabled={disabled}
        $readOnly={readOnly}
      >
        {startIcon !== undefined &&
          startIcon !== null &&
          startIcon !== false && (
            <IconSlot aria-hidden="true" inert>
              {startIcon}
            </IconSlot>
          )}
        <NativeInput
          {...nativeProps}
          as="input"
          ref={ref}
          id={inputId}
          type={type}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-describedby={description}
          aria-invalid={invalid}
        />
        {endIcon !== undefined && endIcon !== null && endIcon !== false && (
          <IconSlot aria-hidden="true" inert>
            {endIcon}
          </IconSlot>
        )}
        {hasError && (
          <IconSlot aria-hidden="true" inert $error={!disabled}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              focusable="false"
            >
              <path d="m12 3 10 18H2L12 3Z" />
              <path d="M12 9v5m0 3v1" />
            </svg>
          </IconSlot>
        )}
      </Control>
      {hasSupportingText && (
        <SupportingText id={supportingId} $hasError={hasErrorMessage}>
          {supportingText}
        </SupportingText>
      )}
    </Field>
  );
}
