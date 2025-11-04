import { SignupForm } from "@/components/auth/signup-form";
import AuthLayout from "@/layouts/AuthLayout";
export default function SignupPage() {
  return (
    <AuthLayout>
      <SignupForm />
    </AuthLayout>
  );
}
