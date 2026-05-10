import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function IsStrongPassword(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isStrongPassword',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (typeof value !== 'string') return false;
          const hasLower = /[a-z]/.test(value);
          const hasUpper = /[A-Z]/.test(value);
          const hasNumber = /\d/.test(value);
          return value.length >= 8 && hasLower && hasUpper && hasNumber;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} minimal 8 karakter, harus mengandung huruf besar, huruf kecil, dan angka`;
        },
      },
    });
  };
}
