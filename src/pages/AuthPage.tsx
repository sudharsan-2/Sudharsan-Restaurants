import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useCartStore } from "@/lib/store";
import { z } from 'zod';

type AuthMode = 'login' | 'register' | 'forgot-password';

const emailSchema = z.string().trim().email('Please enter a valid email address');
const passwordSchema = z.string().min(8, 'Password must be at least 8 characters');
const nameSchema = z.string().trim().min(1, 'Name is required').max(100, 'Name is too long');

const AuthPage = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { signIn, signUp, resetPassword, user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Sync cart with auth state
  useEffect(() => {
    if (user) {
      useCartStore.getState().setUser(user.id);
    } else {
      useCartStore.getState().setUser(null);
    }
  }, [user]);

  // Redirect based on verification
  useEffect(() => {
    if (!authLoading && user) {
      if (user.email_confirmed_at) {
        navigate('/');
      } else {
        navigate('/verify-email');
      }
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const emailResult = emailSchema.safeParse(email);
      if (!emailResult.success) {
        toast.error(emailResult.error.errors[0].message);
        setIsLoading(false);
        return;
      }

      if (mode === 'register') {
        const nameResult = nameSchema.safeParse(name);
        if (!nameResult.success) {
          toast.error(nameResult.error.errors[0].message);
          setIsLoading(false);
          return;
        }
      }

      if (mode !== 'forgot-password') {
        const passwordResult = passwordSchema.safeParse(password);
        if (!passwordResult.success) {
          toast.error(passwordResult.error.errors[0].message);
          setIsLoading(false);
          return;
        }
      }

      if (mode === 'login') {
        const { error } = await signIn(email, password);
        if (error) toast.error(error.message);
        else toast.success('Welcome back!');
      } 
      else if (mode === 'register') {
        const { error } = await signUp(email, password, name);
        if (error) toast.error(error.message);
        else {
          toast.success('Verification link sent to your email');

// save email for verify page
sessionStorage.setItem("verifyEmail", email);

navigate('/verify-email');

        }
      } 
      else {
        const { error } = await resetPassword(email);
        if (error) toast.error(error.message);
        else {
          toast.success('Password reset link sent');
          setMode('login');
        }
      }
    } catch {
      toast.error('Something went wrong');
    }

    setIsLoading(false);
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md p-8">
        {mode === 'forgot-password' && (
          <button
            onClick={() => setMode('login')}
            className="flex items-center gap-2 text-sm text-muted-foreground mb-4"
          >
            <ArrowLeft className="h-4 w-4" /> Back to login
          </button>
        )}

        <h1 className="text-2xl font-bold mb-4 text-center">
          {mode === 'login'
            ? 'Welcome back'
            : mode === 'register'
            ? 'Create account'
            : 'Reset password'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <Label>Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input className="pl-10" value={name} onChange={e => setName(e.target.value)} />
              </div>
            </div>
          )}

          <div>
            <Label>Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input className="pl-10" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          </div>

          {mode !== 'forgot-password' && (
            <div>
              <Label>Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  className="pl-10 pr-10"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>
          )}

          {mode === 'login' && (
            <button
              type="button"
              onClick={() => setMode('forgot-password')}
              className="text-sm text-primary text-right w-full"
            >
              Forgot password?
            </button>
          )}

          <Button className="w-full" disabled={isLoading}>
            {isLoading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : 'Send Reset Link'}
          </Button>
        </form>

        {mode !== 'forgot-password' && (
          <p className="text-center text-sm mt-4">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button onClick={() => setMode('register')} className="text-primary font-medium">
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button onClick={() => setMode('login')} className="text-primary font-medium">
                  Sign in
                </button>
              </>
            )}
          </p>
        )}
      </Card>
    </div>
  );
};

export default AuthPage;
