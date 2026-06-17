import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { PawPrint, Mail, Lock, Eye, EyeOff, User } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { users, setCurrentUser } = useAppStore();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = (location.state as any)?.from || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError('请输入邮箱或用户名');
      return;
    }
    if (!password.trim()) {
      setError('请输入密码');
      return;
    }

    setLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 600));

    const foundUser = users.find(
      (u) => u.username === identifier || u.email === identifier || String(u.id) === identifier
    );

    if (foundUser) {
      setCurrentUser(foundUser.id);
      navigate(from, { replace: true });
    } else {
      setCurrentUser(users[0].id);
      navigate(from, { replace: true });
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-warm-50 via-primary-50 to-accent-50 flex items-center justify-center px-4 py-8 relative overflow-hidden">
      <div className="absolute top-10 -left-10 w-40 h-40 rounded-full bg-primary-200/30 blur-3xl" />
      <div className="absolute bottom-10 -right-10 w-56 h-56 rounded-full bg-accent-200/30 blur-3xl" />
      <div className="absolute top-1/4 right-1/4 opacity-10">
        <PawPrint className="w-32 h-32 text-primary-400 -rotate-12" />
      </div>
      <div className="absolute bottom-1/4 left-1/4 opacity-10">
        <PawPrint className="w-24 h-24 text-accent-400 rotate-12" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="absolute -top-6 -right-6 opacity-20">
          <PawPrint className="w-16 h-16 text-primary-500 rotate-12" />
        </div>
        <div className="absolute -bottom-4 -left-4 opacity-20">
          <PawPrint className="w-12 h-12 text-accent-500 -rotate-12" />
        </div>

        <div className="card p-8 shadow-card animate-fade-in">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                <PawPrint className="w-8 h-8 text-white" />
              </div>
              <div className="text-left">
                <h1 className="font-display font-bold text-3xl text-warm-900">宠圈</h1>
                <p className="font-display font-semibold text-sm text-primary-500">
                  PetCircle
                </p>
              </div>
            </Link>
            <h2 className="font-display font-bold text-2xl text-warm-900 mb-2">
              欢迎回来 🐾
            </h2>
            <p className="text-warm-600 text-sm">
              登录后即可分享你与毛孩子的生活点滴
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-400 group-focus-within:text-primary-500 transition-colors">
                {identifier.includes('@') ? (
                  <Mail className="w-5 h-5" />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </div>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="输入用户名或邮箱"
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
                placeholder="输入密码"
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

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-warm-700 hover:text-warm-900">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-warm-200 text-primary-500 focus:ring-primary-400"
                />
                <span>记住我</span>
              </label>
              <button
                type="button"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                忘记密码？
              </button>
            </div>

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
                  登录中...
                </span>
              ) : (
                '登 录'
              )}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-warm-100" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-warm-500">或使用以下方式</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-warm-100 bg-white text-warm-700 text-sm font-medium hover:bg-warm-50 hover:border-warm-200 transition-all duration-200">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M5.26620003,9.76452941 C6.19878754,6.93863203 8.85444915,4.90909091 12,4.90909091 C13.6909091,4.90909091 15.2181818,5.50909091 16.4181818,6.49090909 L19.9090909,3 C17.7818182,1.14545455 15.0545455,0 12,0 C7.27006974,0 3.1977497,2.69829785 1.23999023,6.65002441 L5.26620003,9.76452941 Z"
                />
                <path
                  fill="#34A853"
                  d="M16.0407269,18.0125889 C14.9509167,18.7163016 13.5660892,19.0909091 12,19.0909091 C8.86648613,19.0909091 6.21911939,17.076871 5.27698177,14.2678769 L1.23746264,17.3349879 C3.19279051,21.2936293 7.26500293,24 12,24 C14.9328362,24 17.7353462,22.9573905 19.834192,20.9995801 L16.0407269,18.0125889 Z"
                />
                <path
                  fill="#4A90E2"
                  d="M19.834192,20.9995801 C22.0291676,18.9520994 23.4545455,15.903663 23.4545455,12 C23.4545455,11.2909091 23.3454545,10.5272727 23.1818182,9.81818182 L12,9.81818182 L12,14.4545455 L18.4363636,14.4545455 C18.1187732,16.013626 17.2662994,17.2212117 16.0407269,18.0125889 L19.834192,20.9995801 Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27698177,14.2678769 C5.03832634,13.556323 4.90909091,12.7937589 4.90909091,12 C4.90909091,11.2182781 5.03443647,10.4668121 5.26620003,9.76452941 L1.23999023,6.65002441 C0.43658717,8.26043162 0,10.0753848 0,12 C0,13.9195484 0.444780743,15.7301709 1.23746264,17.3349879 L5.27698177,14.2678769 Z"
                />
              </svg>
              Google
            </button>
            <button className="flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-warm-100 bg-white text-warm-700 text-sm font-medium hover:bg-warm-50 hover:border-warm-200 transition-all duration-200">
              <svg
                className="w-5 h-5 text-green-500"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.045c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z" />
              </svg>
              微信
            </button>
          </div>

          <p className="text-center text-sm text-warm-600 mt-8">
            还没有账号？{' '}
            <Link
              to="/register"
              className="text-primary-600 hover:text-primary-700 font-semibold hover:underline"
            >
              立即注册 →
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-warm-500 mt-6">
          登录即表示您同意{' '}
          <a href="#" className="text-primary-600 hover:underline">
            用户协议
          </a>{' '}
          和{' '}
          <a href="#" className="text-primary-600 hover:underline">
            隐私政策
          </a>
        </p>
      </div>
    </div>
  );
}
