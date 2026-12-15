import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { registerSchema } from '../../validation/schemas';
import { getErrorMessage } from '../../api/axios';
import { SEMESTERS, getPasswordStrength } from '../../utils/formatters';
import { Logo } from '../../components/common/Logo';
import { Card } from '../../components/common/CardBadge';
import { Input, Select } from '../../components/common/FormFields';
import { Button } from '../../components/common/Button';

export function RegisterPage() {
  const { register: registerUser, taxonomies } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const branches = taxonomies?.branches || [];

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      college: '',
      branch: 'Computer Science & Engineering',
      semester: 1,
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const passwordValue = watch('password');
  const strength = getPasswordStrength(passwordValue);

  const onSubmit = async (values) => {
    try {
      const { confirmPassword: _c, acceptTerms: _t, ...payload } = values;
      await registerUser(payload);
      toast.success('Account created! Welcome to EduVault.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Registration failed.'));
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <Logo />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Create your student account
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Join EduVault to share, bookmark, and download verified academic materials.
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Full Name *"
                placeholder="Aarav Sharma"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Email Address *"
                type="email"
                placeholder="aarav@college.edu"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <Input
              label="College / University *"
              placeholder="e.g. National Institute of Technology"
              error={errors.college?.message}
              {...register('college')}
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Select label="Branch *" error={errors.branch?.message} {...register('branch')}>
                {branches.length > 0 ? (
                  branches.map((b) => (
                    <option key={b._id || b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Computer Science & Engineering">
                      Computer Science & Engineering
                    </option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics & Communication">Electronics & Communication</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </>
                )}
              </Select>

              <Select label="Semester *" error={errors.semester?.message} {...register('semester')}>
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <div className="relative">
                  <Input
                    label="Password *"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 8 characters"
                    error={errors.password?.message}
                    className="pr-10"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-9 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {passwordValue && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            lvl <= strength.score
                              ? strength.color
                              : 'bg-slate-200 dark:bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    <p className={`mt-1 text-[11px] font-medium ${strength.text}`}>
                      Strength: {strength.label}
                    </p>
                  </div>
                )}
              </div>

              <Input
                label="Confirm Password *"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
            </div>

            <div>
              <label className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  {...register('acceptTerms')}
                />
                <span>
                  I agree to upload only legitimate academic materials and follow EduVault&apos;s
                  academic integrity guidelines.
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.acceptTerms.message}
                </p>
              )}
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
              <UserPlus className="h-4 w-4" />
              Create Student Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              Sign in here
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
