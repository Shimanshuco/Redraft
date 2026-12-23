import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useForm } from '../../hooks/useForm';
import { Alert, Button, Input } from '../ui';

export function LoginForm() {
  const { signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const { field, message, saving, handleSubmit } = useForm({ email: '', password: '' }, signIn);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {message && <Alert type="error">{message}</Alert>}
      <Input label="Email" type="email" autoComplete="username" {...field('email')} />
      <div className="relative">
        <Input label="Password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" className="pr-12" {...field('password')} />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          className="absolute top-8 right-1 rounded-md p-2.5 text-muted hover:text-ink"
        >
          {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      </div>
      <Button type="submit" loading={saving} className="w-full">Sign in</Button>
    </form>
  );
}
