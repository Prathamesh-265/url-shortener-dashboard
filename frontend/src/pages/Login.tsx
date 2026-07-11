import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { Link2 } from "lucide-react";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { loginFormSchema, LoginFormValues } from "../lib/validators";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../hooks/useToast";
import { getApiErrorMessage } from "../api/client";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginFormSchema) });

  async function onSubmit(values: LoginFormValues) {
    try {
      await login(values.email, values.password);
      navigate("/");
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="w-full max-w-md">
        <div className="mb-10 flex flex-col items-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-mint/10 text-mint">
            <Link2 size={32} />
          </div>
          <h1 className="font-display text-3xl font-semibold text-text">
            Sign in to Snip
          </h1>
          <p className="text-base text-muted">
            Your team's link and analytics dashboard
          </p>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-8 shadow-card"
        >
          <Input
            id="email"
            type="email"
            label="Email"
            placeholder="you@company.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            id="password"
            type="password"
            label="Password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register("password")}
          />
          <Button
            type="submit"
            isLoading={isSubmitting}
            className="mt-3 w-full"
          >
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}