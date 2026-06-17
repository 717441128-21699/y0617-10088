import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Dog,
  Cat,
  Bird,
  Squirrel as SquirrelIcon,
  Sparkles,
  Cake,
  Calendar,
  Edit3,
  Images,
  FileText,
  HeartPulse,
  Star,
  Bath,
  Gift,
  Home,
  Syringe,
  Stethoscope,
  Scale,
  MoreHorizontal,
  ChevronRight,
  MapPin,
  Camera,
} from 'lucide-react';
import Layout from '@/components/Layout';
import PostCard from '@/components/PostCard';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { Pet, HealthRecord } from '@/shared/types';

const speciesConfig: Record<Pet['species'], { label: string; icon: any; color: string }> = {
  dog: { label: '狗狗', icon: Dog, color: 'primary' },
  cat: { label: '猫咪', icon: Cat, color: 'accent' },
  bird: { label: '鸟类', icon: Bird, color: 'primary' },
  reptile: { label: '爬行', icon: Stethoscope, color: 'warm' },
  other: { label: '其他', icon: Sparkles, color: 'warm' },
};

const speciesColorClasses = {
  primary: {
    bg: 'bg-primary-100',
    text: 'text-primary-700',
    border: 'border-primary-200',
    gradient: 'from-primary-400 to-primary-600',
    cover: 'from-primary-200 via-primary-100 to-accent-100',
  },
  accent: {
    bg: 'bg-accent-100',
    text: 'text-accent-700',
    border: 'border-accent-200',
    gradient: 'from-accent-400 to-accent-600',
    cover: 'from-accent-200 via-accent-100 to-primary-100',
  },
  warm: {
    bg: 'bg-warm-200',
    text: 'text-warm-800',
    border: 'border-warm-300',
    gradient: 'from-warm-500 to-warm-700',
    cover: 'from-warm-200 via-warm-100 to-primary-50',
  },
} as const;

function calculateAge(birthdayStr: string): { years: number; months: number; display: string } {
  const birthday = new Date(birthdayStr);
  const now = new Date();

  let years = now.getFullYear() - birthday.getFullYear();
  let months = now.getMonth() - birthday.getMonth();

  if (now.getDate() < birthday.getDate()) {
    months--;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  let display: string;
  if (years === 0) {
    display = months <= 0 ? '不足1个月' : `${months}个月`;
  } else if (months === 0) {
    display = `${years}岁`;
  } else {
    display = `${years}岁${months}个月`;
  }

  return { years, months, display };
}

const healthRecordConfig: Record<HealthRecord['type'], { label: string; icon: any; color: string }> = {
  vaccine: { label: '疫苗接种', icon: Syringe, color: 'bg-green-100 text-green-700' },
  deworm: { label: '驱虫记录', icon: Stethoscope, color: 'bg-blue-100 text-blue-700' },
  weight: { label: '体重记录', icon: Scale, color: 'bg-purple-100 text-purple-700' },
};

interface MilestonePhoto {
  date: string;
  title: string;
  image: string;
  badge?: { label: string; icon: any; color: string };
}

const tabItems = [
  { id: 'gallery', label: '成长相册', icon: Images },
  { id: 'posts', label: '日常动态', icon: FileText },
  { id: 'health', label: '健康记录', icon: HeartPulse },
] as const;

type TabId = typeof tabItems[number]['id'];

export default function PetProfile() {
  const { id } = useParams<{ id: string }>();
  const petId = Number(id);
  const { pets, users, posts, healthRecords, currentUser } = useAppStore();
  const [activeTab, setActiveTab] = useState<TabId>('gallery');

  const pet = pets.find((p) => p.id === petId);
  const owner = pet ? users.find((u) => u.id === pet.userId) : null;
  const age = pet ? calculateAge(pet.birthday) : null;
  const config = pet ? speciesConfig[pet.species] || speciesConfig.other : speciesConfig.other;
  const SpeciesIcon = config.icon;
  const colors = pet ? speciesColorClasses[config.color] : speciesColorClasses.primary;
  const isOwner = currentUser && pet && currentUser.id === pet.userId;

  const petPosts = useMemo(() => {
    if (!pet) return [];
    return posts
      .filter((p) => p.petIds.includes(pet.id))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [posts, pet]);

  const petHealthRecords = useMemo(() => {
    if (!pet) return [];
    return healthRecords
      .filter((r) => r.petId === pet.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [healthRecords, pet]);

  const milestonePhotos = useMemo<MilestonePhoto[]>(() => {
    if (!pet) return [];

    const photos: MilestonePhoto[] = [];
    const birthdayDate = new Date(pet.birthday);

    photos.push({
      date: pet.birthday,
      title: '第一天来到新家',
      image: pet.avatar || `https://picsum.photos/seed/${pet.id}first/600/600`,
      badge: { label: '第一天', icon: Home, color: 'bg-primary-500' },
    });

    const firstBathDate = new Date(birthdayDate);
    firstBathDate.setMonth(firstBathDate.getMonth() + 2);
    photos.push({
      date: firstBathDate.toISOString().split('T')[0],
      title: '第一次洗澡',
      image: `https://picsum.photos/seed/${pet.id}bath/600/600`,
      badge: { label: '第一次洗澡', icon: Bath, color: 'bg-accent-500' },
    });

    if (age && age.years >= 1) {
      const firstBirthday = new Date(birthdayDate);
      firstBirthday.setFullYear(firstBirthday.getFullYear() + 1);
      photos.push({
        date: firstBirthday.toISOString().split('T')[0],
        title: '一岁生日',
        image: `https://picsum.photos/seed/${pet.id}bday1/600/600`,
        badge: { label: '生日快乐', icon: Gift, color: 'bg-pink-500' },
      });
    }

    if (age && age.years >= 2) {
      const secondBirthday = new Date(birthdayDate);
      secondBirthday.setFullYear(secondBirthday.getFullYear() + 2);
      photos.push({
        date: secondBirthday.toISOString().split('T')[0],
        title: '两岁生日',
        image: `https://picsum.photos/seed/${pet.id}bday2/600/600`,
        badge: { label: '生日快乐', icon: Cake, color: 'bg-purple-500' },
      });
    }

    const recentPosts = petPosts.filter((p) => p.images.length > 0).slice(0, 3);
    recentPosts.forEach((post, idx) => {
      photos.push({
        date: post.createdAt.split('T')[0],
        title: post.content.slice(0, 20) + (post.content.length > 20 ? '...' : ''),
        image: post.images[0],
      });
    });

    return photos.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [pet, age, petPosts]);

  if (!pet) {
    return (
      <Layout>
        <div className="card p-12 text-center animate-slide-up">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-warm-400" />
          </div>
          <p className="text-warm-600 font-medium">找不到这只宠物</p>
          <p className="text-warm-500 text-sm mt-1">它可能已经被删除了～</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-4">
        <div className="card overflow-hidden animate-slide-up">
          <div className={cn('relative h-48 sm:h-56 bg-gradient-to-br', colors.cover)}>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

            {isOwner && (
              <button className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-sm text-warm-800 text-sm font-medium hover:bg-white transition-colors shadow-sm">
                <Edit3 className="w-4 h-4" />
                编辑资料
              </button>
            )}

            <div className="absolute -bottom-12 sm:-bottom-14 left-4 sm:left-8">
              <div className="relative">
                {pet.avatar ? (
                  <img
                    src={pet.avatar}
                    alt={pet.name}
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover border-4 border-white shadow-card"
                  />
                ) : (
                  <div
                    className={cn(
                      'w-28 h-28 sm:w-32 sm:h-32 rounded-3xl flex items-center justify-center text-white shadow-card bg-gradient-to-br border-4 border-white',
                      colors.gradient
                    )}
                  >
                    <SpeciesIcon className="w-14 h-14 sm:w-16 sm:h-16" />
                  </div>
                )}
                <div
                  className={cn(
                    'absolute -bottom-1 -right-1 w-8 h-8 rounded-xl flex items-center justify-center border-2 border-white shadow-sm',
                    colors.bg,
                    colors.text
                  )}
                >
                  <SpeciesIcon className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-16 sm:pt-20 px-5 sm:px-8 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display font-bold text-2xl sm:text-3xl text-warm-900">
                    {pet.name}
                  </h1>
                  {pet.gender === 'male' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-600 text-xs font-medium">
                      ♂ 公
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-100 text-pink-600 text-xs font-medium">
                      ♀ 母
                    </span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                  <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full', colors.bg, colors.text)}>
                    <SpeciesIcon className="w-3.5 h-3.5" />
                    {config.label}
                  </span>
                  <span className="text-warm-700 font-medium">{pet.breed}</span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-warm-600">
                  <div className="flex items-center gap-2">
                    <Cake className="w-4 h-4 text-primary-500" />
                    <Calendar className="w-4 h-4 text-warm-400 -ml-3" />
                    <span className="tabular-nums">{pet.birthday}</span>
                    <span className="px-2 py-0.5 rounded-md bg-primary-100 text-primary-700 text-xs font-medium">
                      {age?.display}
                    </span>
                  </div>
                </div>
              </div>

              {owner && (
                <Link
                  to={`/user/${owner.id}`}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-warm-50 hover:bg-warm-100 transition-colors shrink-0 self-start"
                >
                  {owner.avatar ? (
                    <img
                      src={owner.avatar}
                      alt={owner.username}
                      className="w-10 h-10 avatar"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-300 to-accent-500 flex items-center justify-center text-white font-bold">
                      {owner.username?.[0]}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs text-warm-500">铲屎官</div>
                    <div className="font-medium text-warm-900 text-sm truncate">{owner.username}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-warm-400" />
                </Link>
              )}
            </div>
          </div>

          <div className="border-t border-warm-100 px-2 sm:px-4">
            <div className="flex overflow-x-auto scrollbar-hide">
              {tabItems.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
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
                    {tab.id === 'gallery' && (
                      <span className={cn(
                        'px-1.5 py-0.5 rounded-full text-xs',
                        isActive ? 'bg-primary-100' : 'bg-warm-100'
                      )}>
                        {milestonePhotos.length}
                      </span>
                    )}
                    {tab.id === 'posts' && (
                      <span className={cn(
                        'px-1.5 py-0.5 rounded-full text-xs',
                        isActive ? 'bg-primary-100' : 'bg-warm-100'
                      )}>
                        {petPosts.length}
                      </span>
                    )}
                    {tab.id === 'health' && (
                      <span className={cn(
                        'px-1.5 py-0.5 rounded-full text-xs',
                        isActive ? 'bg-primary-100' : 'bg-warm-100'
                      )}>
                        {petHealthRecords.length}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary-500 rounded-t-full" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {activeTab === 'gallery' && (
          <div className="space-y-0">
            {milestonePhotos.length === 0 ? (
              <div className="card p-12 text-center animate-slide-up">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
                  <Camera className="w-8 h-8 text-warm-400" />
                </div>
                <p className="text-warm-600 font-medium">暂无成长照片</p>
                <p className="text-warm-500 text-sm mt-1">发布带照片的动态，自动生成成长相册～</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-5 sm:left-8 top-4 bottom-4 w-0.5 bg-gradient-to-b from-primary-300 via-accent-300 to-warm-200" />

                {milestonePhotos.map((photo, index) => (
                  <div
                    key={index}
                    className="relative pl-14 sm:pl-20 pb-8 last:pb-0 animate-slide-up"
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <div className="absolute left-2 sm:left-5 top-6 w-6 h-6 rounded-full bg-white border-2 border-primary-400 flex items-center justify-center shadow-sm z-10">
                      <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />
                    </div>

                    <div className="card overflow-hidden hover:shadow-card transition-all duration-300">
                      <div className="relative">
                        <div className="aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-warm-50">
                          <img
                            src={photo.image}
                            alt={photo.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>

                        {photo.badge && (
                          <div className={cn(
                            'absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-xs font-bold shadow-lg',
                            photo.badge.color
                          )}>
                            <photo.badge.icon className="w-3.5 h-3.5" />
                            {photo.badge.label}
                          </div>
                        )}

                        <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium">
                          <Calendar className="w-3 h-3" />
                          {photo.date}
                        </div>
                      </div>

                      <div className="p-4">
                        <p className="text-warm-800 font-medium">{photo.title}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'posts' && (
          <div className="space-y-4">
            {petPosts.length === 0 ? (
              <div className="card p-12 text-center animate-slide-up">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-warm-400" />
                </div>
                <p className="text-warm-600 font-medium">还没有相关动态</p>
                <p className="text-warm-500 text-sm mt-1">快来分享 {pet.name} 的日常吧～</p>
              </div>
            ) : (
              petPosts.map((post, index) => (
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

        {activeTab === 'health' && (
          <div className="space-y-3">
            {petHealthRecords.length === 0 ? (
              <div className="card p-12 text-center animate-slide-up">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
                  <HeartPulse className="w-8 h-8 text-warm-400" />
                </div>
                <p className="text-warm-600 font-medium">暂无健康记录</p>
                <p className="text-warm-500 text-sm mt-1">定期记录毛孩子的健康状况～</p>
              </div>
            ) : (
              petHealthRecords.map((record, index) => {
                const recordConfig = healthRecordConfig[record.type];
                const RecordIcon = recordConfig.icon;
                return (
                  <div
                    key={record.id}
                    className="card p-4 sm:p-5 animate-slide-up hover:shadow-card transition-all duration-300"
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        'w-12 h-12 rounded-2xl flex items-center justify-center shrink-0',
                        recordConfig.color
                      )}>
                        <RecordIcon className="w-6 h-6" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-warm-900">
                                {record.name || recordConfig.label}
                              </h3>
                              <span className={cn(
                                'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                                recordConfig.color
                              )}>
                                {recordConfig.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs text-warm-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {record.date}
                              </span>
                              {record.nextDate && (
                                <span className="flex items-center gap-1 text-blue-600">
                                  <MoreHorizontal className="w-3 h-3" />
                                  下次: {record.nextDate}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {record.note && (
                          <p className="mt-3 text-sm text-warm-700 leading-relaxed">
                            {record.note}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
