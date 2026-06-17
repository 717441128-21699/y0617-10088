import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import {
  Home,
  Grid3X3,
  Hash,
  Heart,
  MapPin,
  UserRound,
  Menu,
  X,
  Search,
  Sparkles,
  ChevronRight,
  Stethoscope,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', icon: Home, label: '首页' },
  { to: '/square', icon: Grid3X3, label: '广场' },
  { to: '/tags', icon: Hash, label: '话题' },
  { to: '/follow', icon: Heart, label: '关注' },
  { to: '/qa', icon: Stethoscope, label: '问诊' },
  { to: '/city', icon: MapPin, label: '同城' },
];

interface LayoutProps {
  children?: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { users, pets, follows, currentUser } = useAppStore();
  const location = useLocation();

  const myPets = currentUser ? pets.filter((p) => p.userId === currentUser.id) : [];

  const suggestions = users
    .filter((u) => u.id !== currentUser?.id)
    .slice(0, 3)
    .map((u) => ({
      ...u,
      followersCount: follows.filter((f) => f.followingId === u.id).length,
    }));

  const followersCount = currentUser
    ? follows.filter((f) => f.followingId === currentUser.id).length
    : 0;
  const followingCount = currentUser
    ? follows.filter((f) => f.followerId === currentUser.id).length
    : 0;

  return (
    <div className="min-h-screen bg-warm-50 text-warm-900 font-sans antialiased">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-warm-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 via-primary-400 to-accent-400 flex items-center justify-center shadow-soft group-hover:shadow-soft-lg transition-shadow duration-300">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent tracking-tight hidden sm:block">
              宠圈
            </span>
          </Link>

          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-400" />
              <input
                type="text"
                placeholder="搜索毛孩子、话题、宠友..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-warm-50 border border-warm-200 text-sm placeholder:text-warm-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button className="md:hidden p-2 rounded-xl hover:bg-warm-100 transition-colors text-warm-600">
              <Search className="w-5 h-5" />
            </button>

            <Link
              to={currentUser ? `/user/${currentUser.id}` : '/user/1'}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-warm-100 transition-colors"
            >
              {currentUser?.avatar ? (
                <img src={currentUser.avatar} alt="" className="w-8 h-8 avatar" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white text-sm font-bold">
                  {currentUser?.username?.[0] || 'U'}
                </div>
              )}
              <span className="text-sm font-medium text-warm-700 hidden lg:block">
                {currentUser?.username || '登录'}
              </span>
            </Link>

            <button
              className="lg:hidden p-2 rounded-xl hover:bg-warm-100 transition-colors text-warm-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="切换菜单"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <nav
          className={cn(
            'lg:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-warm-100 bg-white',
            mobileMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
          )}
        >
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors',
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-warm-600 hover:bg-warm-100 hover:text-warm-900'
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex gap-6">
        <aside className="hidden lg:block w-52 shrink-0">
          <div className="sticky top-20 space-y-4">
            <nav className="card p-2 space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                      isActive
                        ? 'bg-primary-50 text-primary-700 shadow-soft'
                        : 'text-warm-600 hover:bg-warm-100 hover:text-warm-900'
                    )
                  }
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {myPets.length > 0 && (
              <div className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-warm-900 text-sm">我的毛孩子</h3>
                  <ChevronRight className="w-4 h-4 text-warm-400" />
                </div>
                <div className="space-y-2">
                  {myPets.map((pet) => (
                    <Link
                      key={pet.id}
                      to={`/pet/${pet.id}`}
                      className="flex items-center gap-3 p-2 rounded-xl hover:bg-warm-50 transition-colors -mx-2"
                    >
                      {pet.avatar ? (
                        <img src={pet.avatar} alt={pet.name} className="w-10 h-10 avatar" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-accent-100 flex items-center justify-center text-accent-700 text-sm font-bold">
                          {pet.name?.[0]}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-warm-800 truncate">
                          {pet.name}
                        </p>
                        <p className="text-xs text-warm-500 truncate">{pet.breed}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        <main className="flex-1 min-w-0 pb-20 lg:pb-0">
          {children ?? <Outlet />}
        </main>

        <aside className="hidden xl:block w-72 shrink-0">
          <div className="sticky top-20 space-y-4">
            {currentUser && (
              <div className="card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <Link to={`/user/${currentUser.id}`}>
                    {currentUser.avatar ? (
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.username}
                        className="w-12 h-12 avatar"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold text-lg">
                        {currentUser.username?.[0] || 'U'}
                      </div>
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/user/${currentUser.id}`}
                      className="font-bold text-warm-900 hover:text-primary-600 transition-colors block truncate"
                    >
                      {currentUser.username}
                    </Link>
                    {currentUser.isVet && (
                      <p className="text-xs text-primary-600 font-medium mt-0.5">执业兽医</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center border-t border-warm-100 pt-4">
                  <div>
                    <div className="font-bold text-warm-900 tabular-nums">
                      {followersCount}
                    </div>
                    <div className="text-xs text-warm-500 mt-0.5">粉丝</div>
                  </div>
                  <div>
                    <div className="font-bold text-warm-900 tabular-nums">
                      {followingCount}
                    </div>
                    <div className="text-xs text-warm-500 mt-0.5">关注</div>
                  </div>
                  <div>
                    <div className="font-bold text-primary-600 tabular-nums">
                      {currentUser.points || 0}
                    </div>
                    <div className="text-xs text-warm-500 mt-0.5">积分</div>
                  </div>
                </div>
              </div>
            )}

            {suggestions.length > 0 && (
              <div className="card p-4">
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="font-bold text-warm-900 text-sm">推荐宠友</h3>
                  <Link
                    to="/follow"
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                  >
                    查看全部
                  </Link>
                </div>
                <div className="space-y-1">
                  {suggestions.map((u) => (
                    <Link
                      key={u.id}
                      to={`/user/${u.id}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-warm-50 transition-colors -mx-1"
                    >
                      {u.avatar ? (
                        <img src={u.avatar} alt={u.username} className="w-10 h-10 avatar" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-200 to-accent-200 flex items-center justify-center text-warm-700 text-sm font-bold">
                          {u.username?.[0]}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-warm-800 truncate">
                            {u.username}
                          </p>
                          {u.isVet && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-primary-50 text-primary-700 text-[10px] font-bold">
                              <Stethoscope className="w-3 h-3" />
                              兽医
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-warm-500 tabular-nums">
                          {u.followersCount} 粉丝
                        </p>
                      </div>
                      <UserRound className="w-4 h-4 text-warm-400" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="text-center text-xs text-warm-400 py-4 space-y-1">
              <p>© 2025 宠圈 · 毛孩子的快乐星球</p>
              <p className="flex items-center justify-center gap-1.5">
                用 <Heart className="w-3 h-3 fill-rose-400 text-rose-400" /> 为毛孩子搭建
              </p>
            </div>
          </div>
        </aside>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-lg border-t border-warm-100 shadow-soft-lg">
        <div className="max-w-md mx-auto px-2 h-16 grid grid-cols-6">
          {navItems.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors relative',
                  isActive ? 'text-primary-600' : 'text-warm-500'
                )}
              >
                <item.icon
                  className={cn(
                    'w-5 h-5 transition-transform duration-200',
                    isActive && 'scale-110'
                  )}
                />
                {item.label}
                {isActive && (
                  <span className="absolute top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary-500" />
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
