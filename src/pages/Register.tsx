import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PawPrint,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  Stethoscope,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

export default function Register() {
  const navigate = useNavigate();
  const { users, setCurrentUser } = useAppStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isVet, setIsVet] = useState(false);
  const [vetCertification, setVetCertification] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const passwordStrength = (() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  })();

  const strengthLabels = ['弱', '一般', '良好', '强'];
  const strengthColors = [
    'bg-red-400',
    'bg-yellow-400',
    'bg-primary-400',
    'bg-green-500',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }
    if (username.length < 2 || username.length > 20) {
      setError('用户名长度应在 2-20 个字符之间');
      return;
    }
    if (!email.trim()) {
      setError('请输入邮箱');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('请输入有效的邮箱地址');
      return;
    }
    if (!password) {
      setError('请输入密码');
      return;
    }
    if (password.length < 6) {
      setError('密码至少需要 6 位');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    if (isVet && !vetCertification) {
      setError('请上传兽医执业资格证书');
      return;
    }

    setLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 800));

    setCurrentUser(users[0].id);
    navigate('/', { replace: true });

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-warm-50 via-primary-50 to-accent-50 flex items-center justify-center px-4 py-8 relative overflow-hidden">
      <div className="absolute top-10 -left-10 w-40 h-40 rounded-full bg-accent-200/30 blur-3xl" />
      <div className="absolute bottom-10 -right-10 w-56 h-56 rounded-full bg-primary-200/30 blur-3xl" />
      <div className="absolute top-1/3 right-1/5 opacity-10">
        <PawPrint className="w-28 h-28 text-primary-400 rotate-12" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="absolute -top-6 -left-6 opacity-20">
          <PawPrint className="w-14 h-14 text-accent-500 -rotate-12" />
        </div>

        <div className="card p-8 shadow-card animate-fade-in">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                <PawPrint className="w-7 h-7 text-white" />
              </div>
              <div className="text-left">
                <h1 className="font-display font-bold text-2xl text-warm-900">
                  宠圈
                </h1>
                <p className="font-display font-semibold text-xs text-primary-500">
                  PetCircle
                </p>
              </div>
            </Link>
            <h2 className="font-display font-bold text-2xl text-warm-900 mb-2">
              加入宠圈 🐾
            </h2>
            <p className="text-warm-600 text-sm">
              注册账号，开启你与毛孩子的精彩旅程
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-400 group-focus-within:text-primary-500 transition-colors">
                <User className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="用户名 (2-20个字符)"
                className={cn(
                  'w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-warm-100 bg-warm-50/50 text-warm-900 placeholder-warm-500 text-sm',
                  'focus:outline-none focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50 transition-all duration-300'
                )}
              />
            </div>

            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-400 group-focus-within:text-primary-500 transition-colors">
                <Mail className="w-5 h-5" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="邮箱地址"
                className={cn(
                  'w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-warm-100 bg-warm-50/50 text-warm-900 placeholder-warm-500 text-sm',
                  'focus:outline-none focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50 transition-all duration-300'
                )}
              />
            </div>

            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-400 group-focus-within:text-primary-500 transition-colors">
                <Lock className="w-5 h-5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="密码 (至少6位)"
                className={cn(
                  'w-full pl-12 pr-12 py-3.5 rounded-2xl border-2 border-warm-100 bg-warm-50/50 text-warm-900 placeholder-warm-500 text-sm',
                  'focus:outline-none focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50 transition-all duration-300'
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-warm-400 hover:text-warm-600 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>

            {password && (
              <div className="space-y-1.5 -mt-1">
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-1.5 flex-1 rounded-full transition-all duration-300',
                        i < passwordStrength
                          ? strengthColors[passwordStrength - 1] || 'bg-warm-200'
                          : 'bg-warm-100'
                      )}
                    />
                  ))}
                </div>
                <p className="text-xs text-warm-500">
                  密码强度：
                  <span
                    className={cn(
                      'font-medium',
                      passwordStrength >= 3
                        ? 'text-green-600'
                        : passwordStrength >= 2
                        ? 'text-primary-600'
                        : passwordStrength >= 1
                        ? 'text-yellow-600'
                        : 'text-red-500'
                    )}
                  >
                    {passwordStrength > 0 ? strengthLabels[passwordStrength - 1] : '请输入密码'}
                  </span>
                </p>
              </div>
            )}

            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-400 group-focus-within:text-primary-500 transition-colors">
                <Lock className="w-5 h-5" />
              </div>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="确认密码"
                className={cn(
                  'w-full pl-12 pr-12 py-3.5 rounded-2xl border-2 border-warm-100 bg-warm-50/50 text-warm-900 placeholder-warm-500 text-sm',
                  'focus:outline-none focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50 transition-all duration-300',
                  confirmPassword &&
                    password === confirmPassword &&
                    'border-green-300 bg-green-50/50'
                )}
              />
              {confirmPassword && password === confirmPassword && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500">
                  <Check className="w-5 h-5" />
                </div>
              )}
              {!confirmPassword || password === confirmPassword ? null : (
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-warm-400 hover:text-warm-600 transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              )}
            </div>

            <div
              className={cn(
                'p-4 rounded-2xl border-2 transition-all duration-300 cursor-pointer',
                isVet
                  ? 'border-primary-300 bg-primary-50'
                  : 'border-warm-100 bg-warm-50/50 hover:border-warm-200'
              )}
              onClick={() => setIsVet(!isVet)}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 shrink-0',
                    isVet
                      ? 'bg-primary-500 border-primary-500'
                      : 'border-warm-300 bg-white'
                  )}
                >
                  {isVet && <Check className="w-3.5 h-3.5 text-white" />}
                </div>
                <div className="flex items-center gap-2">
                  <Stethoscope
                    className={cn(
                      'w-5 h-5',
                      isVet ? 'text-primary-500' : 'text-warm-500'
                    )}
                  />
                  <span
                    className={cn(
                      'font-medium text-sm',
                      isVet ? 'text-primary-700' : 'text-warm-700'
                    )}
                  >
                    我是执业兽医
                  </span>
                </div>
              </div>
              <p className="text-xs text-warm-500 mt-2 ml-8">
                认证后可获得兽医专属标识，回答问题获得更高曝光
              </p>
            </div>

            {isVet && (
              <div className="animate-slide-up">
                <label className="block">
                  <div
                    className={cn(
                      'border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-300',
                      vetCertification
                        ? 'border-primary-300 bg-primary-50'
                        : 'border-warm-200 bg-warm-50 hover:border-primary-300 hover:bg-primary-50/50'
                    )}
                  >
                    {vetCertification ? (
                      <div className="space-y-2">
                        <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center mx-auto">
                          <Check className="w-6 h-6 text-primary-600" />
                        </div>
                        <p className="text-sm font-medium text-primary-700">
                          {vetCertification.name}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setVetCertification(null);
                          }}
                          className="text-xs text-warm-500 hover:text-red-500"
                        >
                          重新上传
                        </button>
                      </div>
                    ) : (
                        <div className="space-y-2">
                          <svg
                            className="w-10 h-10 text-warm-400 mx-auto"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                            />
                          </svg>
                          <p className="text-sm text-warm-700 font-medium">
                            点击上传兽医执业资格证书
                          </p>
                          <p className="text-xs text-warm-500">
                            支持 JPG、PNG、PDF 格式，最大 10MB
                          </p>
                        </div>
                      )}
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setVetCertification(file);
                    }}
                  />
                </label>
              </div>
            )}

            <label className="flex items-start gap-2 cursor-pointer text-sm text-warm-700">
              <input
                type="checkbox"
                className="w-4 h-4 mt-0.5 rounded border-warm-200 text-primary-500 focus:ring-primary-400"
              />
              <span>
                我已阅读并同意{' '}
                <a href="#" className="text-primary-600 hover:underline">
                  用户协议
                </a>{' '}
                和{' '}
                <a href="#" className="text-primary-600 hover:underline">
                  隐私政策
                </a>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className={cn(
                'w-full py-3.5 rounded-2xl font-display font-semibold text-white text-base shadow-lg transition-all duration-300',
                'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 hover:shadow-xl hover:-translate-y-0.5',
                'active:translate-y-0 active:shadow-md',
                'disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0'
              )}
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg
                    className="animate-spin w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  注册中...
                </span>
              ) : (
                '创建账号'
              )}
            </button>
          </form>

          <p className="text-center text-sm text-warm-600 mt-6">
            已有账号？{' '}
            <Link
              to="/login"
              className="text-primary-600 hover:text-primary-700 font-semibold hover:underline"
            >
              立即登录 →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
