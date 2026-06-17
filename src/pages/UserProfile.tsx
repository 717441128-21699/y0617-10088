import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  User,
  Users,
  PawPrint,
  FileText,
  MessageCircleQuestion,
  Star,
  Squirrel,
  Sparkles,
  Stethoscope,
  Award,
  Mail,
  UserPlus,
  UserCheck,
  Image,
  ChevronRight,
  MoreHorizontal,
  Heart,
  MessageCircle,
  TrendingUp,
  ThumbsUp,
  CheckCircle2,
} from 'lucide-react';
import Layout from '@/components/Layout';
import PetCard from '@/components/PetCard';
import PostCard from '@/components/PostCard';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const tabItems = [
  { id: 'pets', label: '宠物', icon: PawPrint },
  { id: 'posts', label: '动态', icon: FileText },
  { id: 'qa', label: '问答', icon: MessageCircleQuestion },
  { id: 'reviews', label: '评价', icon: Star },
] as const;

type TabId = typeof tabItems[number]['id'];

export default function UserProfile() {
  const { id } = useParams<{ id: string }>();
  const userId = Number(id);
  const {
    users,
    pets,
    posts,
    questions,
    answers,
    placeReviews,
    follows,
    currentUser,
    followUser,
  } = useAppStore();
  const [activeTab, setActiveTab] = useState<TabId>('pets');

  const user = users.find((u) => u.id === userId);
  const isVet = user ? user.isVet : false;
  const isSelf = currentUser && currentUser.id === userId;

  const userPets = useMemo(() => {
    if (!user) return [];
    return pets.filter((p) => p.userId === user.id);
  }, [pets, user]);

  const userPosts = useMemo(() => {
    if (!user) return [];
    return posts
      .filter((p) => p.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [posts, user]);

  const userQuestions = useMemo(() => {
    if (!user) return [];
    return questions
      .filter((q) => q.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [questions, user]);

  const userAnswers = useMemo(() => {
    if (!user) return [];
    return answers
      .filter((a) => a.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [answers, user]);

  const userReviews = useMemo(() => {
    if (!user) return [];
    return placeReviews
      .filter((r) => r.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [placeReviews, user]);

  const isFollowing = useMemo(() => {
    if (!currentUser || !user) return false;
    return follows.some(
      (f) => f.followerId === currentUser.id && f.followingId === user.id
    );
  }, [follows, currentUser, user]);

  const followersCount = useMemo(() => {
    if (!user) return 0;
    return follows.filter((f) => f.followingId === user.id).length;
  }, [follows, user]);

  const followingCount = useMemo(() => {
    if (!user) return 0;
    return follows.filter((f) => f.followerId === user.id).length;
  }, [follows, user]);

  const statCards = [
    {
      label: '粉丝',
      value: followersCount,
      icon: Users,
      color: 'from-primary-400 to-primary-600',
      bgColor: 'bg-primary-50',
      textColor: 'text-primary-600',
    },
    {
      label: '关注',
      value: followingCount,
      icon: User,
      color: 'from-accent-400 to-accent-600',
      bgColor: 'bg-accent-50',
      textColor: 'text-accent-600',
    },
    {
      label: '宠物',
      value: userPets.length,
      icon: PawPrint,
      color: 'from-pink-400 to-pink-600',
      bgColor: 'bg-pink-50',
      textColor: 'text-pink-600',
    },
    {
      label: '帖子',
      value: userPosts.length,
      icon: FileText,
      color: 'from-purple-400 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
  ];

  const userPoints = useMemo(() => {
    if (!user) return 0;
    let points = 0;
    points += userPosts.length * 10;
    points += userQuestions.length * 5;
    points += userAnswers.length * 15;
    points += userPosts.reduce((sum, p) => sum + p.likes, 0);
    points += userReviews.length * 8;
    return points + (isVet ? 500 : 0);
  }, [user, userPosts, userQuestions, userAnswers, userReviews, isVet]);

  if (!user) {
    return (
      <Layout>
        <div className="card p-12 text-center animate-slide-up">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
            <User className="w-8 h-8 text-warm-400" />
          </div>
          <p className="text-warm-600 font-medium">找不到这个用户</p>
          <p className="text-warm-500 text-sm mt-1">TA可能已经注销了～</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-4">
        <div className="card overflow-hidden animate-slide-up">
          <div className="relative h-40 sm:h-52 bg-gradient-to-br from-primary-300 via-accent-200 to-primary-200 overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/cover/1200/400')] bg-cover bg-center opacity-30 mix-blend-overlay" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

            {!isSelf && currentUser && (
              <button className="absolute top-4 right-4 p-2 rounded-xl bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 transition-colors">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            )}

            <div className="absolute -bottom-14 sm:-bottom-16 left-5 sm:left-8">
              <div className="relative">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.username}
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover border-4 border-white shadow-card"
                  />
                ) : (
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow-card">
                    {user.username[0]}
                  </div>
                )}

                {isVet && (
                  <div className="absolute -bottom-1 -right-1 w-9 h-9 rounded-xl bg-green-500 flex items-center justify-center border-2 border-white shadow-sm">
                    <Stethoscope className="w-4.5 h-4.5 text-white" />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-18 sm:pt-20 px-5 sm:px-8 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display font-bold text-2xl sm:text-3xl text-warm-900">
                    {user.username}
                  </h1>

                  {isVet && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold border border-green-200">
                      <Stethoscope className="w-3.5 h-3.5" />
                      认证兽医
                    </span>
                  )}

                  {userPoints >= 500 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-100 to-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
                      <Award className="w-3.5 h-3.5" />
                      Lv.{Math.floor(userPoints / 200) + 1}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-warm-600 text-sm leading-relaxed max-w-xl">
                  {user.bio || '这个铲屎官还没有介绍自己呢～'}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 text-xs font-bold border border-amber-200">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>积分 {userPoints.toLocaleString()}</span>
                  </span>

                  {isVet && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-medium border border-blue-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      专业认证
                    </span>
                  )}
                </div>
              </div>

              {!isSelf && currentUser && (
                <div className="flex items-center gap-2 shrink-0 self-start">
                  <button
                    onClick={() => followUser(currentUser.id, user.id)}
                    className={cn(
                      'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-sm',
                      isFollowing
                        ? 'bg-warm-100 text-warm-800 hover:bg-warm-200'
                        : 'bg-primary-500 text-white hover:bg-primary-600'
                    )}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="w-4.5 h-4.5" />
                        已关注
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4.5 h-4.5" />
                        关注
                      </>
                    )}
                  </button>

                  <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium bg-warm-100 text-warm-800 hover:bg-warm-200 transition-all duration-200">
                    <Mail className="w-4.5 h-4.5" />
                    <span className="hidden sm:inline">私信</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="px-5 sm:px-8 pb-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {statCards.map((stat, index) => {
              const StatIcon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className={cn(
                    'p-4 rounded-2xl border transition-all duration-200 hover:shadow-sm animate-slide-up',
                    stat.bgColor,
                    'border-transparent'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm bg-gradient-to-br',
                      stat.color
                    )}>
                      <StatIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className={cn('text-xl sm:text-2xl font-bold tabular-nums', stat.textColor)}>
                        {stat.value.toLocaleString()}
                      </div>
                      <div className="text-xs text-warm-600 mt-0.5">{stat.label}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-warm-100 px-2 sm:px-4">
            <div className="flex overflow-x-auto scrollbar-hide">
              {tabItems.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                let count = 0;
                if (tab.id === 'pets') count = userPets.length;
                if (tab.id === 'posts') count = userPosts.length;
                if (tab.id === 'qa') count = userQuestions.length + userAnswers.length;
                if (tab.id === 'reviews') count = userReviews.length;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'relative flex items-center gap-2 px-4 sm:px-6 py-4 text-sm font-medium transition-all duration-200 shrink-0',
                      isActive ? 'text-primary-600' : 'text-warm-600 hover:text-warm-900'
                    )}
                  >
                    <Icon className={cn('w-4.5 h-4.5', isActive && 'text-primary-500')} />
                    {tab.label}
                    <span className={cn(
                      'px-1.5 py-0.5 rounded-full text-xs',
                      isActive ? 'bg-primary-100' : 'bg-warm-100'
                    )}>
                      {count}
                    </span>
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary-500 rounded-t-full" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {activeTab === 'pets' && (
          <div>
            {userPets.length === 0 ? (
              <div className="card p-12 text-center animate-slide-up">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
                  <Squirrel className="w-8 h-8 text-warm-400" />
                </div>
                <p className="text-warm-600 font-medium">还没有添加宠物</p>
                <p className="text-warm-500 text-sm mt-1">快来添加毛孩子的档案吧～</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {userPets.map((pet, index) => (
                  <div
                    key={pet.id}
                    style={{ animationDelay: `${index * 60}ms` }}
                    className="animate-slide-up"
                  >
                    <PetCard pet={pet} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'posts' && (
          <div className="space-y-4">
            {userPosts.length === 0 ? (
              <div className="card p-12 text-center animate-slide-up">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-warm-400" />
                </div>
                <p className="text-warm-600 font-medium">还没有发布动态</p>
                <p className="text-warm-500 text-sm mt-1">快来分享生活中的精彩时刻吧～</p>
              </div>
            ) : (
              userPosts.map((post, index) => (
                <div
                  key={post.id}
                  style={{ animationDelay: `${index * 50}ms` }}
                  className="animate-slide-up"
                >
                  <PostCard post={post} />
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'qa' && (
          <div className="space-y-4">
            {userQuestions.length === 0 && userAnswers.length === 0 ? (
              <div className="card p-12 text-center animate-slide-up">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
                  <MessageCircleQuestion className="w-8 h-8 text-warm-400" />
                </div>
                <p className="text-warm-600 font-medium">还没有参与问答</p>
                <p className="text-warm-500 text-sm mt-1">有问题就提，有经验就分享～</p>
              </div>
            ) : (
              <>
                {userQuestions.length > 0 && (
                  <div className="card p-5 animate-slide-up">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-xl bg-primary-100 flex items-center justify-center">
                        <MessageCircleQuestion className="w-4.5 h-4.5 text-primary-600" />
                      </div>
                      <h3 className="font-display font-bold text-lg text-warm-900">
                        提问 ({userQuestions.length})
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {userQuestions.map((q, index) => (
                        <div
                          key={q.id}
                          style={{ animationDelay: `${index * 50}ms` }}
                          className="group p-4 rounded-xl bg-warm-50 hover:bg-warm-100 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-semibold text-warm-900 group-hover:text-primary-600 transition-colors">
                                {q.title}
                              </h4>
                              <p className="text-sm text-warm-600 mt-1 line-clamp-2">
                                {q.content}
                              </p>
                              <div className="flex items-center gap-4 mt-3 text-xs text-warm-500">
                                <span className="inline-flex items-center gap-1">
                                  <TrendingUp className="w-3 h-3 text-accent-500" />
                                  {q.views} 浏览
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MessageCircle className="w-3 h-3 text-primary-500" />
                                  {q.answers} 回答
                                </span>
                                {q.acceptedAnswerId && (
                                  <span className="inline-flex items-center gap-1 text-green-600">
                                    <CheckCircle2 className="w-3 h-3" />
                                    已解决
                                  </span>
                                )}
                              </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-warm-400 shrink-0 mt-1 group-hover:text-primary-500 transition-colors" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {userAnswers.length > 0 && (
                  <div className="card p-5 animate-slide-up">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-xl bg-accent-100 flex items-center justify-center">
                        <ThumbsUp className="w-4.5 h-4.5 text-accent-600" />
                      </div>
                      <h3 className="font-display font-bold text-lg text-warm-900">
                        回答 ({userAnswers.length})
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {userAnswers.map((a, index) => {
                        const question = questions.find((q) => q.id === a.questionId);
                        return (
                          <div
                            key={a.id}
                            style={{ animationDelay: `${index * 50}ms` }}
                            className="group p-4 rounded-xl bg-warm-50 hover:bg-warm-100 transition-colors"
                          >
                            {question && (
                              <div className="text-xs text-primary-600 font-medium mb-1.5">
                                Q: {question.title}
                              </div>
                            )}
                            <p className="text-sm text-warm-700 line-clamp-3">
                              {a.content}
                            </p>
                            <div className="flex items-center gap-4 mt-3 text-xs text-warm-500">
                              <span className="inline-flex items-center gap-1">
                                <Heart className="w-3 h-3 text-pink-500" />
                                {a.likes} 赞
                              </span>
                              {a.isAccepted && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                                  <CheckCircle2 className="w-3 h-3" />
                                  最佳回答
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {userReviews.length === 0 ? (
              <div className="card p-12 text-center animate-slide-up">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
                  <Star className="w-8 h-8 text-warm-400" />
                </div>
                <p className="text-warm-600 font-medium">还没有评价</p>
                <p className="text-warm-500 text-sm mt-1">分享你去过的宠物店体验吧～</p>
              </div>
            ) : (
              userReviews.map((review, index) => (
                <div
                  key={review.id}
                  style={{ animationDelay: `${index * 60}ms` }}
                  className="card p-4 sm:p-5 animate-slide-up hover:shadow-card transition-all duration-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white shrink-0 overflow-hidden">
                        <Image className="w-6 h-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-warm-900 truncate">
                          爱宠动物医院
                        </h4>
                        <div className="flex items-center gap-1 mt-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={cn(
                                'w-3.5 h-3.5',
                                s <= review.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-warm-300'
                              )}
                            />
                          ))}
                          <span className="ml-1 text-xs text-warm-500 tabular-nums">
                            {review.rating}.0
                          </span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-warm-400 shrink-0 mt-1" />
                  </div>

                  <p className="mt-4 text-sm text-warm-700 leading-relaxed">
                    {review.content}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-xs text-warm-500">
                      {new Date(review.createdAt).toLocaleDateString('zh-CN')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
