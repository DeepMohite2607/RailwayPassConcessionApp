const appVariant = (process.env.EXPO_PUBLIC_APP_VARIANT || '').toLowerCase();

export const isStudentVariant = appVariant === 'student';
