import { useState, useMemo } from 'react';
import {
  Cat,
  Dog,
  Bird,
  Sparkles,
  Hash,
  Layers,
  Turtle,
} from 'lucide-react';
import Layout from '@/components/Layout';
import PostCard from '@/components/PostCard';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const speciesTabs = [
  { id: 'all', label: '全部', icon: Layers },
  { id: 'cat', label: '猫咪', icon: Cat },
  { id: 'dog', label: '狗狗', icon: Dog },
  { id: 'bird', label: '鸟类', icon: Bird },
  { id: 'reptile', label: '爬宠', icon: Turtle },
  { id: 'other', label: '其他', icon: Sparkles },
] as const;

type SpeciesId = typeof speciesTabs[number]['id'];

const speciesTagMapping: Record<string, string[]> = {
  cat: ['布偶猫', '英短', '美短', '橘猫', '狸花猫', '加菲猫', '暹罗猫', '无毛猫', '折耳猫', '波斯猫', '猫咪日常', '猫咪美容', '猫咪训练', '猫咪健康'],
  dog: ['柴犬', '金毛', '哈士奇', '边牧', '柯基', '泰迪', '比熊', '博美', '拉布拉多', '萨摩耶', '狗狗日常', '狗狗美容', '狗狗训练', '狗狗健康'],
  bird: ['鹦鹉', '八哥', '画眉', '百灵', '金丝雀', '鸟类日常', '鸟类训练', '鸟类健康'],
  reptile: ['蜥蜴', '蛇类', '乌龟', '守宫', '爬宠日常', '爬宠健康'],
  other: ['仓鼠', '兔子', '龙猫', '荷兰猪', '其他萌宠', '萌宠日常', '宠物美容', '宠物训练', '宠物健康'],
};

const tagCloudColors = [
  { bg: 'bg-primary-100', text: 'text-primary-700', hoverBg: 'hover:bg-primary-200', ring: 'focus:ring-primary-300' },
  { bg: 'bg-accent-100', text: 'text-accent-700', hoverBg: 'hover:bg-accent-200', ring: 'focus:ring-accent-300' },
  { bg: 'bg-pink-100', text: 'text-pink-700', hoverBg: 'hover:bg-pink-200', ring: 'focus:ring-pink-300' },
  { bg: 'bg-purple-100', text: 'text-purple-700', hoverBg: 'hover:bg-purple-200', ring: 'focus:ring-purple-300' },
  { bg: 'bg-blue-100', text: 'text-blue-700', hoverBg: 'hover:bg-blue-200', ring: 'focus:ring-blue-300' },
  { bg: 'bg-green-100', text: 'text-green-700', hoverBg: 'hover:bg-green-200', ring: 'focus:ring-green-300' },
  { bg: 'bg-amber-100', text: 'text-amber-700', hoverBg: 'hover:bg-amber-200', ring: 'focus:ring-amber-300' },
  { bg: 'bg-rose-100', text: 'text-rose-700', hoverBg: 'hover:bg-rose-200', ring: 'focus:ring-rose-300' },
  { bg: 'bg-warm-200', text: 'text-warm-800', hoverBg: 'hover:bg-warm-300', ring: 'focus:ring-warm-400' },
  { bg: 'bg-teal-100', text: 'text-teal-700', hoverBg: 'hover:bg-teal-200', ring: 'focus:ring-teal-300' },
];

export default function Tags() {
  const { posts, pets } = useAppStore();
  const [activeSpecies, setActiveSpecies] = useState<SpeciesId>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const allAvailableTags = useMemo(() => {
    if (activeSpecies === 'all') {
      const tagSet = new Set<string>();
      posts.forEach((p) => p.tags.forEach((t) => tagSet.add(t)));
      pets.forEach((p) => tagSet.add(p.breed));
      return Array.from(tagSet);
    }
    return speciesTagMapping[activeSpecies] || [];
  }, [activeSpecies, posts, pets]);

  const speciesPostMapping: Record<string, number[]> = useMemo(() => {
    const mapping: Record<string, number[]> = {
      cat: [],
      dog: [],
      bird: [],
      reptile: [],
      other: [],
    };
    posts.forEach((post) => {
      const postPets = pets.filter((p) => post.petIds.includes(p.id));
      if (postPets.length === 0) {
        mapping.other.push(post.id);
      } else {
        postPets.forEach((pet) => {
          if (pet.species === 'cat') mapping.cat.push(post.id);
          else if (pet.species === 'dog') mapping.dog.push(post.id);
          else if (pet.species === 'bird') mapping.bird.push(post.id);
          else if (pet.species === 'reptile') mapping.reptile.push(post.id);
          else mapping.other.push(post.id);
        });
      }
    });
    return mapping;
  }, [posts, pets]);

  const tagStats = useMemo(() => {
    const stats: Record<string, number> = {};
    allAvailableTags.forEach((tag) => {
      stats[tag] = posts.filter(
        (p) => p.tags.includes(tag) || p.petIds.some((pid) => pets.find((pet) => pet.id === pid)?.breed === tag)
      ).length;
    });
    return stats;
  }, [allAvailableTags, posts, pets]);

  const filteredPosts = useMemo(() => {
    let result = posts;

    if (activeSpecies !== 'all') {
      const postIds = new Set(speciesPostMapping[activeSpecies] || []);
      result = result.filter((p) => postIds.has(p.id));
    }

    if (selectedTag) {
      result = result.filter(
        (p) =>
          p.tags.includes(selectedTag) ||
          p.petIds.some((pid) => pets.find((pet) => pet.id === pid)?.breed === selectedTag)
      );
    }

    return [...result].sort((a, b) => b.likes - a.likes);
  }, [posts, activeSpecies, selectedTag, speciesPostMapping, pets]);

  const getTagColor = (index: number) => {
    return tagCloudColors[index % tagCloudColors.length];
  };

  const getTagSize = (count: number) => {
    if (count >= 5) return 'text-lg px-5 py-2.5';
    if (count >= 3) return 'text-base px-4 py-2';
    if (count >= 1) return 'text-sm px-3 py-1.5';
    return 'text-xs px-2.5 py-1';
  };

  return (
    <Layout>
      <div className="space-y-4">
        <div className="card overflow-hidden animate-slide-up">
          <div className="flex flex-col lg:flex-row">
            <div className="lg:w-56 shrink-0 border-b lg:border-b-0 lg:border-r border-warm-100 p-2">
              <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible scrollbar-hide">
                {speciesTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeSpecies === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveSpecies(tab.id);
                        setSelectedTag(null);
                      }}
                      className={cn(
                        'flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 shrink-0',
                        isActive
                          ? 'bg-primary-50 text-primary-700 shadow-sm'
                          : 'text-warm-700 hover:bg-warm-50 hover:text-warm-900'
                      )}
                    >
                      <Icon className={cn('w-5 h-5', isActive ? 'text-primary-500' : 'text-warm-500')} />
                      <span className="whitespace-nowrap">{tab.label}</span>
                      {isActive && (
                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 p-5 sm:p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display font-bold text-xl text-warm-900">
                    {activeSpecies === 'all'
                      ? '全部话题'
                      : `${speciesTabs.find((s) => s.id === activeSpecies)?.label}话题`}
                  </h2>
                  <p className="text-sm text-warm-500 mt-1">
                    共 {allAvailableTags.length} 个标签，{filteredPosts.length} 条相关动态
                  </p>
                </div>
                {selectedTag && (
                  <button
                    onClick={() => setSelectedTag(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-warm-600 hover:bg-warm-100 transition-colors"
                  >
                    清除筛选
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {allAvailableTags.length === 0 ? (
                  <div className="w-full py-8 text-center text-warm-500">
                    <Sparkles className="w-8 h-8 mx-auto mb-2 text-warm-300" />
                    <p className="text-sm">暂无相关标签</p>
                  </div>
                ) : (
                  allAvailableTags.map((tag, index) => {
                    const colors = getTagColor(index);
                    const count = tagStats[tag] || 0;
                    const sizeClass = getTagSize(count);
                    const isSelected = selectedTag === tag;

                    return (
                      <button
                        key={tag}
                        onClick={() => setSelectedTag(isSelected ? null : tag)}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full font-medium transition-all duration-200 focus:outline-none focus:ring-2',
                          sizeClass,
                          colors.bg,
                          colors.text,
                          colors.hoverBg,
                          colors.ring,
                          isSelected && 'ring-2 ring-offset-2 ring-warm-900/20 scale-105 shadow-md',
                          'hover:scale-105 hover:shadow-sm'
                        )}
                      >
                        <Hash className="w-3.5 h-3.5 opacity-70" />
                        <span>{tag}</span>
                        {count > 0 && (
                          <span className={cn(
                            'inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                            isSelected ? 'bg-white/40' : 'bg-white/60'
                          )}>
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="card p-12 text-center animate-slide-up">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
                <Hash className="w-8 h-8 text-warm-400" />
              </div>
              <p className="text-warm-600 font-medium">
                {selectedTag ? `"${selectedTag}" 暂无相关内容` : '该分类下暂无帖子'}
              </p>
              <p className="text-warm-500 text-sm mt-1">快来发布第一条相关动态吧～</p>
            </div>
          ) : (
            filteredPosts.map((post, index) => (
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
      </div>
    </Layout>
  );
}
