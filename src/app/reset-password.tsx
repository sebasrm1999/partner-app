import { PasswordResetForm } from '@/features/auth';
import { BackButton } from '@/shared/ui/back-button';
import { FormScreen } from '@/shared/ui/form-screen';

export default function ResetPasswordScreen() {
  return (
    <FormScreen
      description="Te enviaremos un enlace para que crees otra."
      title="Recupera tu contraseña"
      top={<BackButton fallback="/sign-in" />}
    >
      <PasswordResetForm />
    </FormScreen>
  );
}
