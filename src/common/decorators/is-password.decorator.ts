import {
  ValidationArguments,
  ValidationOptions,
  ValidateBy,
} from 'class-validator';

const PASSWORD_MIN_LENGTH = 6;

export function IsPassword(validationOptions?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'isPassword',
      constraints: [],
      validator: {
        validate: (value: unknown): boolean =>
          typeof value === 'string' && value.length >= PASSWORD_MIN_LENGTH,
        defaultMessage: (args: ValidationArguments) => {
          if (typeof args.value !== 'string') {
            return 'La contraseña debe ser un texto';
          }
          return `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`;
        },
      },
    },
    validationOptions,
  );
}
