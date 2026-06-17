import { useState, useMemo } from 'react';
import {
  ImagePlus,
  X,
  Flame,
  Clock,
  Squirrel,
  Send,
  Hash,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import Layout from '@/components/Layout';
import PostCard from '@/components/PostCard';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const speciesTags = [
  { id: 'cat', label: '猫咪', color: 'accent' },
  { id: 'dog', label: '狗狗', color: 'primary' },
  { id: 'bird', label: '鸟类', color: 'primary' },
  { id: 'reptile', label: '爬宠', color: 'warm' },
  { id: 'daily', label: '萌宠日常', color: 'accent' },
  { id: 'health', label: '健康', color: 'accent' },
];

const tagColorClasses: Record<string, { bg: string; text: string; border: string; activeBg: string; activeText: string }> = {
  primary: {
    bg: 'bg-primary-50',
    text: 'text-primary-700',
    border: 'border-primary-200',
    activeBg: 'bg-primary-500',
    activeText: 'text-white',
  },
  accent: {
    bg: 'bg-accent-50',
    text: 'text-accent-700',
    border: 'border-accent-200',
    activeBg: 'bg-accent-500',
    activeText: 'text-white',
  },
  warm: {
    bg: 'bg-warm-100',
    text: 'text-warm-800',
    border: 'border-warm-300',
    activeBg: 'bg-warm-700',
    activeText: 'text-white',
  },
};

export default function Square() {
  const { posts, currentUser, pets, createPost } = useAppStore();
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedPetIds, setSelectedPetIds] = useState<number[]>([]);
  const [petDropdownOpen, setPetDropdownOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'hot' | 'new'>('hot');
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const userPets = currentUser
    ? pets.filter((p) => p.userId === currentUser.id)
    : [];

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    posts.forEach((p) => p.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    let result = [...posts];

    if (filterTag) {
      result = result.filter((p) => p.tags.includes(filterTag));
    }

    if (sortBy === 'hot') {
      result.sort((a, b) => b.likes - a.likes);
    } else {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [posts, sortBy, filterTag]);

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  const togglePet = (petId: number) => {
    setSelectedPetIds((prev) =>
      prev.includes(petId) ? prev.filter((id) => id !== petId) : [...prev, petId]
    );
  };

  const handleImageUpload = () => {
    const seed = Math.random().toString(36).substring(7);
    const placeholderImages = [
      `https://picsum.photos/seed/${seed}1/600/600`,
      `https://picsum.photos/seed/${seed}2/600/600`,
      `https://picsum.photos/seed/${seed}3/600/600`,
    ];
    const randomImage = placeholderImages[Math.floor(Math.random() * placeholderImages.length)];
    if (uploadedImages.length < 9) {
      setUploadedImages([...uploadedImages, randomImage]);
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages(uploadedImages.filter((_, i) => i !== index));
  };

  const handlePublish = () => {
    if (!currentUser || !content.trim()) return;

    createPost({
      userId: currentUser.id,
      content: content.trim(),
      images: uploadedImages,
      petIds: selectedPetIds,
      tags: selectedTags,
    });

    setContent('');
    setSelectedTags([]);
    setSelectedPetIds([]);
    setUploadedImages([]);
  };

  const canPublish = content.trim().length > 0 && currentUser;

  return (
    <Layout>
      <div className="space-y-4">
        <div className="card p-5 animate-slide-up">
          <div className="flex items-start gap-3">
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.username}
                className="w-11 h-11 avatar shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold shrink-0">
                {currentUser?.username?.[0] || 'U'}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-primary-500" />
                <h2 className="font-display font-bold text-lg text-warm-900">发布日常</h2>
              </div>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="分享你和毛孩子的精彩时刻..."
                className="w-full px-0 py-2 border-none outline-none resize-none text-warm-800 placeholder-warm-500 bg-transparent text-base leading-relaxed min-h-[80px]"
                rows={3}
              />

              {uploadedImages.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {uploadedImages.map((img, index) => (
                    <div
                      key={index}
                      className="relative aspect-square rounded-xl overflow-hidden bg-warm-50 group"
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {speciesTags.map((tag) => {
                    const colors = tagColorClasses[tag.color];
                    const isActive = selectedTags.includes(tag.label);
                    return (
                      <button
                        key={tag.id}
                        onClick={() => toggleTag(tag.label)}
                        className={cn(
                          'inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-200',
                          isActive
                            ? cn(colors.activeBg, colors.activeText, 'border-transparent shadow-sm')
                            : cn(colors.bg, colors.text, colors.border, 'hover:shadow-sm')
                        )}
                      >
                        <Hash className="w-3.5 h-3.5" />
                        {tag.label}
                      </button>
                    );
                  })}
                </div>

                {userPets.length > 0 && (
                  <div className="relative">
                    <button
                      onClick={() => setPetDropdownOpen(!petDropdownOpen)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-warm-200 bg-warm-50 text-warm-700 text-sm font-medium hover:bg-warm-100 transition-colors"
                    >
                      <Squirrel className="w-4 h-4 text-accent-600" />
                      <span>
                        关联宠物
                        {selectedPetIds.length > 0 && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-accent-100 text-accent-700 text-xs">
                            {selectedPetIds.length}
                          </span>
                        )}
                      </span>
                      <ChevronDown className={cn('w-4 h-4 transition-transform', petDropdownOpen && 'rotate-180')} />
                    </button>

                    {petDropdownOpen && (
                      <div className="absolute left-0 top-full mt-2 w-72 card p-2 z-10 animate-fade-in shadow-card">
                        {userPets.map((pet) => {
                          const isSelected = selectedPetIds.includes(pet.id);
                          return (
                            <button
                              key={pet.id}
                              onClick={() => togglePet(pet.id)}
                              className={cn(
                                'w-full flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200',
                                isSelected
                                  ? 'bg-accent-50 ring-2 ring-accent-200'
                                  : 'hover:bg-warm-50'
                              )}
                            >
                              {pet.avatar ? (
                                <img
                                  src={pet.avatar}
                                  alt={pet.name}
                                  className="w-10 h-10 rounded-xl object-cover"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-300 to-accent-500 flex items-center justify-center text-white">
                                  <Squirrel className="w-5 h-5" />
                                </div>
                              )}
                              <div className="text-left flex-1 min-w-0">
                                <div className="font-medium text-warm-900 text-sm truncate">{pet.name}</div>
                                <div className="text-xs text-warm-500 truncate">{pet.breed}</div>
                              </div>
                              {isSelected && (
                                <div className="w-5 h-5 rounded-full bg-accent-500 flex items-center justify-center shrink-0">
                                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                  </svg>
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-warm-100">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleImageUpload}
                      disabled={uploadedImages.length >= 9}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                        uploadedImages.length >= 9
                          ? 'text-warm-400 cursor-not-allowed'
                          : 'text-accent-700 hover:bg-accent-50'
                      )}
                    >
                      <ImagePlus className="w-5 h-5" />
                      <span className="hidden sm:inline">
                        上传图片
                        {uploadedImages.length > 0 && ` (${uploadedImages.length}/9)`}
                      </span>
                    </button>
                  </div>

                  <button
                    onClick={handlePublish}
                    disabled={!canPublish}
                    className={cn(
                      'inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-200',
                      canPublish
                        ? 'bg-primary-500 text-white hover:bg-primary-600 shadow-sm hover:shadow-md'
                        : 'bg-warm-200 text-warm-500 cursor-not-allowed'
                    )}
                  >
                    <Send className="w-4 h-4" />
                    发布
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-4 animate-slide-up">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1 sm:pb-0">
              <button
                onClick={() => setFilterTag(null)}
                className={cn(
                  'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border',
                  filterTag === null
                    ? 'bg-primary-500 text-white border-transparent shadow-sm'
                    : 'bg-warm-50 text-warm-700 border-warm-200 hover:bg-warm-100'
                )}
              >
                <Hash className="w-4 h-4" />
                全部
              </button>
              {allTags.slice(0, 10).map((tag) => (
                <button
                  key={tag}
                  onClick={() => setFilterTag(tag === filterTag ? null : tag)}
                  className={cn(
                    'shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border',
                    filterTag === tag
                      ? 'bg-primary-500 text-white border-transparent shadow-sm'
                      : 'bg-warm-50 text-warm-700 border-warm-200 hover:bg-warm-100'
                  )}
                >
                  #{tag}
                </button>
              ))}
            </div>

            <div className="flex items-center p-1 bg-warm-100 rounded-xl shrink-0 self-start sm:self-auto">
              <button
                onClick={() => setSortBy('hot')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
                  sortBy === 'hot'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-warm-600 hover:text-warm-800'
                )}
              >
                <Flame className="w-4 h-4" />
                最热
              </button>
              <button
                onClick={() => setSortBy('new')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
                  sortBy === 'new'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-warm-600 hover:text-warm-800'
                )}
              >
                <Clock className="w-4 h-4" />
                最新
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
                <Hash className="w-8 h-8 text-warm-400" />
              </div>
              <p className="text-warm-600 font-medium">暂无相关帖子</p>
              <p className="text-warm-500 text-sm mt-1">换个标签看看吧～</p>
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
