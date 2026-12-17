import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { MOCK_USERS, type UserRole } from '@/data';
import { GraduationCap, Mail, LogIn, AlertCircle, Lock, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const DEMO_PASSWORD = 'college123';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) { setError('Please enter your email'); return; }
    if (!password) { setError('Please enter your password'); return; }
    if (password !== DEMO_PASSWORD) { setError('Incorrect password'); return; }

    // Find matching user by email
    const matchedRole = (Object.keys(MOCK_USERS) as UserRole[]).find(
      role => MOCK_USERS[role].email.toLowerCase() === trimmed
    );

    if (matchedRole) {
      login(matchedRole);
    } else {
      setError('No account found with this email');
    }
  };

  // Show available demo emails for reference
  const demoAccounts = (Object.keys(MOCK_USERS) as UserRole[]).map(role => ({
    role,
    email: MOCK_USERS[role].email,
    name: MOCK_USERS[role].name,
  }));

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
            <GraduationCap className="h-4 w-4" />
            AttendPro
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in with your college email</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(''); }}
                placeholder="your.email@college.edu"
                className="pl-10"
                autoFocus
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="Enter your password"
                className="pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <Button type="submit" className="w-full gap-2">
            <LogIn className="h-4 w-4" /> Sign In
          </Button>
        </form>

        {/* Demo accounts hint */}
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Demo Accounts <span className="normal-case">(password: <code className="bg-muted px-1.5 py-0.5 rounded text-foreground">college123</code>)</span></p>
          <div className="space-y-2">
            {demoAccounts.map(acc => (
              <button
                key={acc.role}
                onClick={() => { setEmail(acc.email); setPassword(DEMO_PASSWORD); setError(''); }}
                className="w-full flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent/50"
              >
                <div>
                  <span className="font-medium text-foreground">{acc.name}</span>
                  <span className="text-muted-foreground ml-2 text-xs">{acc.email}</span>
                </div>
                <span className="text-xs text-muted-foreground capitalize">{acc.role.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
