import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Save } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { interactionService } from '../../services/interactionService';
import { changePasswordSchema, profileSchema } from '../../validation/schemas';
import { getErrorMessage } from '../../api/axios';
import { SEMESTERS } from '../../utils/formatters';
import { Card } from '../../components/common/CardBadge';
import { Input, Select } from '../../components/common/FormFields';
import { Button } from '../../components/common/Button';

export function ProfileSettingsPage() {
  const { user, updateUser, taxonomies } = useAuth();
  const branches = taxonomies?.branches || [];

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: savingProfile },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      college: user?.college || '',
      branch: user?.branch || 'Computer Science & Engineering',
      semester: user?.semester || 1,
      avatar: user?.avatar || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: savingPassword },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSaveProfile = async (values) => {
    try {
      const res = await interactionService.updateProfile(values);
      updateUser(res.data.user);
      toast.success('Profile updated successfully.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const onChangePassword = async (values) => {
    try {
      await interactionService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password updated successfully.');
      resetPasswordForm();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Keep your academic details and security credentials up to date.
        </p>
      </div>

      {/* Profile Form */}
      <Card className="p-6 sm:p-8">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Personal & Academic Details
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Email: {user?.email} • Role: {user?.role}
        </p>

        <form onSubmit={handleProfileSubmit(onSaveProfile)} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              label="Full Name"
              error={profileErrors.name?.message}
              {...registerProfile('name')}
            />
            <Input
              label="College / University"
              error={profileErrors.college?.message}
              {...registerProfile('college')}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Select
              label="Branch"
              error={profileErrors.branch?.message}
              {...registerProfile('branch')}
            >
              {branches.length > 0 ? (
                branches.map((b) => (
                  <option key={b._id || b.name} value={b.name}>
                    {b.name}
                  </option>
                ))
              ) : (
                <option value={user?.branch}>{user?.branch}</option>
              )}
            </Select>

            <Select
              label="Semester"
              error={profileErrors.semester?.message}
              {...registerProfile('semester')}
            >
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </Select>
          </div>

          <Input
            label="Avatar URL (Optional)"
            placeholder="https://..."
            error={profileErrors.avatar?.message}
            {...registerProfile('avatar')}
          />

          <div className="flex justify-end">
            <Button type="submit" loading={savingProfile}>
              <Save className="h-4 w-4" />
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* Change Password Form */}
      <Card className="p-6 sm:p-8">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Change Password
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Changing your password revokes older refresh sessions automatically.
        </p>

        <form onSubmit={handlePasswordSubmit(onChangePassword)} className="mt-6 space-y-5">
          <Input
            label="Current Password"
            type="password"
            error={passwordErrors.currentPassword?.message}
            {...registerPassword('currentPassword')}
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              label="New Password"
              type="password"
              error={passwordErrors.newPassword?.message}
              {...registerPassword('newPassword')}
            />
            <Input
              label="Confirm New Password"
              type="password"
              error={passwordErrors.confirmNewPassword?.message}
              {...registerPassword('confirmNewPassword')}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="secondary" loading={savingPassword}>
              <KeyRound className="h-4 w-4" />
              Update Password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
