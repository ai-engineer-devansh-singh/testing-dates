import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { authAPI, setAuthToken } from '../lib/api';

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);

  // Get phone number from URL params and normalize it
  const phoneFromUrl = searchParams.get('phone') || '';
  // Add + prefix if missing (for numbers without encoding)
  const normalizedPhone = phoneFromUrl && !phoneFromUrl.startsWith('+') 
    ? `+${phoneFromUrl}` 
    : phoneFromUrl;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      phoneNumber: normalizedPhone,
      email: '',
      password: '',
      confirmPassword: ''
    }
  });

  const password = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = data;
      const response = await authAPI.register(registerData);

      if (response.data.success) {
        // Store token
        setAuthToken(response.data.data.token);
        
        toast.success('Registration successful! Welcome aboard! 🎉');
        
        // Redirect to dashboard
        setTimeout(() => {
          navigate('/dashboard');
        }, 500);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
          <p className="mt-2 text-gray-600">Complete your registration to get started</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Phone Number"
              type="text"
              disabled={!!normalizedPhone}
              error={errors.phoneNumber?.message}
              placeholder="+91XXXXXXXXXX"
              {...register('phoneNumber', {
                required: 'Phone number is required',
                pattern: {
                  value: /^\+91[6-9]\d{9}$/,
                  message: 'Please enter a valid Indian phone number (+91XXXXXXXXXX)'
                }
              })}
            />

            <Input
              label="Email"
              type="email"
              error={errors.email?.message}
              placeholder="your@email.com"
              required
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Please enter a valid email address'
                }
              })}
            />

            <Input
              label="Password"
              type="password"
              error={errors.password?.message}
              placeholder="••••••••"
              required
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters'
                }
              })}
            />

            <Input
              label="Confirm Password"
              type="password"
              error={errors.confirmPassword?.message}
              placeholder="••••••••"
              required
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (value) =>
                  value === password || 'Passwords do not match'
              })}
            />

            <Button
              type="submit"
              className="w-full"
              loading={loading}
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-700"
              >
                Sign in
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
