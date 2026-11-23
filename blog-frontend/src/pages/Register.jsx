import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Helmet } from 'react-helmet-async';
import { UserPlus, User, Mail, Lock, AlertCircle, Sparkles, AtSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { getErrorMessage } from '../utils/helpers';
import toast from 'react-hot-toast';

const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(40, 'Max 40 characters'),
  lastName: z.string().min(1, 'Last name is required').max(40, 'Max 40 characters'),
  username: z.string().min(3, 'Min 3 characters').max(15, 'Max 15 characters'),
  email: z.string().email('Invalid email').max(40, 'Max 40 characters'),
  password: z.string().min(6, 'Min 6 characters').max(20, 'Max 20 characters'),
});

export default function Register() {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data) => {
    setServerError('');
    setLoading(true);
    try {
      await authRegister(data);
      toast.success('Account created! Please log in.');
      navigate('/login');
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign Up — Inkwell</title>
      </Helmet>

      <div
        className="min-h-[calc(100vh-var(--navbar-height))] flex items-center justify-center py-16 px-4 relative overflow-hidden noise-overlay"
        style={{
          background: 'linear-gradient(145deg, var(--color-bg) 0%, var(--color-bg-alt) 50%, var(--color-bg) 100%)',
        }}
      >
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div
            className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full animate-float opacity-30"
            style={{ background: 'radial-gradient(circle, var(--color-accent-glow) 0%, transparent 70%)' }}
          />
          <div
            className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full animate-float-delayed opacity-20"
            style={{ background: 'radial-gradient(circle, var(--color-accent-glow) 0%, transparent 70%)' }}
          />
        </div>

        <div
          className="w-full max-w-lg relative rounded-2xl p-10 md:p-12"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-2xl), var(--shadow-glow)',
          }}
        >
          {/* Accent line at top */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1 rounded-full"
            style={{
              background: 'linear-gradient(90deg, transparent, var(--color-accent), transparent)',
            }}
          />

          {/* Header */}
          <div className="text-center mb-10">
            <div
              className="w-14 h-14 rounded-2xl mx-auto mb-5 flex items-center justify-center text-xl font-bold relative"
              style={{
                background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-hover))',
                color: 'white',
                fontFamily: 'var(--font-display)',
                boxShadow: '0 8px 24px rgba(193, 127, 36, 0.3)',
              }}
            >
              I
              <Sparkles
                size={14}
                className="absolute -top-1 -right-1"
                style={{ color: 'var(--color-accent)' }}
              />
            </div>
            <h1
              className="text-3xl font-bold mb-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Create your account
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Join the Inkwell community of writers and readers
            </p>
          </div>

          {serverError && (
            <div
              className="flex items-start gap-3 p-4 rounded-xl mb-6 text-sm"
              style={{
                backgroundColor: 'var(--color-error-bg)',
                color: 'var(--color-error)',
                border: '1px solid color-mix(in srgb, var(--color-error) 20%, transparent)',
              }}
            >
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                icon={User}
                placeholder="John"
                error={errors.firstName?.message}
                {...register('firstName')}
              />
              <Input
                label="Last Name"
                icon={User}
                placeholder="Doe"
                error={errors.lastName?.message}
                {...register('lastName')}
              />
            </div>

            <Input
              label="Username"
              icon={AtSign}
              placeholder="johndoe"
              error={errors.username?.message}
              {...register('username')}
            />

            <Input
              label="Email"
              type="email"
              icon={Mail}
              placeholder="john@example.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button
              type="submit"
              variant="accent"
              size="lg"
              loading={loading}
              className="w-full mt-3"
              icon={UserPlus}
            >
              Create Account
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-8">
            <div className="flex-1 h-px" style={{ backgroundColor: 'var(--color-border)' }} />
            <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--color-text-tertiary)' }}>or</span>
            <div className="flex-1 h-px" style={{ backgroundColor: 'var(--color-border)' }} />
          </div>

          <p className="text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold transition-colors hover:underline"
              style={{ color: 'var(--color-accent)' }}
            >
              Log in →
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
