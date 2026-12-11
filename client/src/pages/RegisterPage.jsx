import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft } from 'lucide-react';
import { AmbientBackground } from '../components/layout/AmbientBackground';
import { FocusLogo } from '../components/common/FocusLogo';
import { ThemeSwitcher } from '../components/common/ThemeSwitcher';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    password: z.string().min(6, 'Password must be at least 6 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values) => {
    try {
      setServerError('');
      await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      showToast('Your study space is ready.');
      navigate('/');
    } catch (err) {
      setServerError(err.message || 'Unable to create account.');
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col text-[var(--text-graphite)] px-4">
      <AmbientBackground />
      <div className="relative z-10 flex flex-col flex-1">
        <div className="flex items-center justify-between max-w-5xl w-full mx-auto h-16">
          <Link to="/" className="transition-opacity hover:opacity-85">
            <FocusLogo size={26} />
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-graphite)] hover:border-[var(--border-strong)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <ThemeSwitcher />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center py-10">
          <div className="w-full max-w-sm rounded-2xl atelier-surface p-7 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-graphite)]">
                Create account
              </h1>
              <p className="mt-1 text-sm text-[var(--text-olive)]">
                Set up your personal Focus study space.
              </p>
            </div>

            {serverError && (
              <div className="mb-4 rounded-xl border border-[var(--accent-pink)] px-3.5 py-2.5 text-xs text-[var(--text-graphite)]">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="Elena Rostova"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Email"
                type="email"
                placeholder="you@university.edu"
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
                label="Password"
                type="password"
                placeholder="At least 6 characters"
                error={errors.password?.message}
                {...register('password')}
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Repeat password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
              <Button type="submit" className="w-full mt-2" disabled={isSubmitting}>
                {isSubmitting ? 'Creating account...' : 'Create account'}
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-[var(--text-olive)]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[var(--text-graphite)] underline underline-offset-4"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
