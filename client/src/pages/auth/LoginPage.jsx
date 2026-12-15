import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { loginSchema } from '../../validation/schemas';
import { getErrorMessage } from '../../api/axios';
import { Logo } from '../../components/common/Logo';
import { Card } from '../../components/common/CardBadge';
import { Input } from '../../components/common/FormFields';
import { Button } from '../../components/common/Button';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const fromPath = location.state?.from?.pathname;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (values) => {
    try {
      const loggedInUser = await login(values);
      toast.success(`Welcome back, ${loggedInUser.name}!`);
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else {
        navigate(loggedInUser.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Invalid credentials.'));
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <Logo />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Sign in to your account
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Access your academic repository, bookmarks, and uploads.
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="student@university.edu"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />

            <div>
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  error={errors.password?.message}
                  className="pr-10"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-9 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                {...register('rememberMe')}
              />
              Keep me signed in for 7 days
            </label>

            <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
              <LogIn className="h-4 w-4" />
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            New to EduVault?{' '}
            <Link
              to="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              Create a student account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
