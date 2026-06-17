import { useState, useMemo } from 'react';
import Layout from '@/components/Layout';
import PostCard from '@/components/PostCard';
import Empty from '@/components/Empty';
import PetCard from '@/components/PetCard';
import { useAppStore } from '@/store/useAppStore';
import { Image, Send, Squirrel, X, Smile, Hash, Users, Sparkles, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

type FilterTab = 'following' | 'recommend' | 'latest';

const filterTabs: { key: FilterTab; label: string; icon: any }[] = [
  { key: 'following', label: '关注', icon: Users },
  { key: 'recommend', label: '推荐', icon: Sparkles },
  { key: 'latest', label: '最新', icon: Clock },
];

export default function Home() {
  const { currentUser, posts, pets, follows, createPost } = useAppStore();
  const [activeTab, setActiveTab] = useState<FilterTab>('recommend');
  const [content, setContent] = useState('');
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [selectedPetIds, setSelectedPetIds] = useState<number[]>([]);
  const [showPetSelector, setShowPetSelector] = useState(false);

  const userPets = currentUser
    ? pets.filter((p) => p.userId === currentUser.id)
    : [];

  const filteredPosts = useMemo(() => {
    let result = [...posts];

    if (activeTab === 'following' && currentUser) {
      const followingIds = follows
        .filter((f) => f.followerId === currentUser.id)
        .map((f) => f.followingId);
      followingIds.push(currentUser.id);
      result = result.filter((p) => followingIds.includes(p.userId));
    } else if (activeTab === 'recommend') {
      result = result.sort((a, b) => b.likes + b.comments * 2 - (a.likes + a.comments * 2));
    } else if (activeTab === 'latest') {
      result = result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [posts, activeTab, follows, currentUser]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).slice(0, 9 - previewImages.length).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setPreviewImages((prev) => [...prev, ev.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const togglePet = (petId: number) => {
    setSelectedPetIds((prev) =>
      prev.includes(petId) ? prev.filter((id) => id !== petId) : [...prev, petId]
    );
  };

  const handlePublish = () => {
    if (!currentUser || !content.trim()) return;

    const tags = Array.from(content.matchAll(/#([^\s#]+)/g)).map((m) => m[1]);

    createPost({
      userId: currentUser.id,
      content: content.trim(),
      images: previewImages,
      petIds: selectedPetIds,
      tags,
    });

    setContent('');
    setPreviewImages([]);
    setSelectedPetIds([]);
    setShowPetSelector(false);
  };

  const canPublish = content.trim().length > 0 && currentUser;

  return (
    <Layout>
      <div className="space-y-4">
        <div className="card p-4 sm:p-5 animate-slide-up">
          <div className="flex gap-3">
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
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="分享你和毛孩子的故事..."
                className="w-full resize-none border-none outline-none bg-warm-50/50 rounded-2xl p-3.5 text-warm-900 placeholder-warm-500 text-sm leading-relaxed min-h-[100px] focus:bg-white focus:ring-2 focus:ring-primary-100 transition-all duration-300"
              />

              {selectedPetIds.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedPetIds.map((petId) => {
                    const pet = pets.find((p) => p.id === petId);
                    if (!pet) return null;
                    return (
                      <span
                        key={petId}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent-50 text-accent-700 text-xs font-medium border border-accent-100"
                      >
                        <Squirrel className="w-3 h-3" />
                        {pet.name}
                      </span>
                    );
                  })}
                </div>
              )}

              {previewImages.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {previewImages.map((img, i) => (
                    <div
                      key={i}
                      className="relative aspect-square rounded-xl overflow-hidden group bg-warm-100"
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => removeImage(i)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <label className="p-2.5 rounded-xl text-warm-500 hover:text-primary-600 hover:bg-primary-50 transition-all cursor-pointer">
                    <Image className="w-5 h-5" />
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleImageUpload}
                      disabled={previewImages.length >= 9}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPetSelector(!showPetSelector)}
                    className={cn(
                      'p-2.5 rounded-xl transition-all',
                      showPetSelector || selectedPetIds.length > 0
                        ? 'text-accent-600 bg-accent-50'
                        : 'text-warm-500 hover:text-accent-600 hover:bg-accent-50'
                    )}
                  >
                    <Squirrel className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    className="p-2.5 rounded-xl text-warm-500 hover:text-primary-600 hover:bg-primary-50 transition-all"
                  >
                    <Smile className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    className="p-2.5 rounded-xl text-warm-500 hover:text-primary-600 hover:bg-primary-50 transition-all"
                  >
                    <Hash className="w-5 h-5" />
                  </button>
                </div>
                <button
                  onClick={handlePublish}
                  disabled={!canPublish}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300',
                    canPublish
                      ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:from-primary-600 hover:to-primary-700'
                      : 'bg-warm-100 text-warm-400 cursor-not-allowed'
                  )}
                >
                  <Send className="w-4 h-4" />
                  发布
                </button>
              </div>

              {showPetSelector && userPets.length > 0 && (
                <div className="mt-3 p-3 rounded-2xl bg-warm-50 border border-warm-100 animate-fade-in">
                  <p className="text-xs text-warm-600 mb-2 font-medium">选择关联的宠物：</p>
                  <div className="flex flex-wrap gap-2">
                    {userPets.map((pet) => (
                      <button
                        key={pet.id}
                        onClick={() => togglePet(pet.id)}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all',
                          selectedPetIds.includes(pet.id)
                            ? 'bg-accent-500 text-white shadow-sm'
                            : 'bg-white text-warm-700 border border-warm-200 hover:border-accent-300 hover:text-accent-600'
                        )}
                      >
                        <Squirrel className="w-3 h-3" />
                        {pet.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:hidden card p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-warm-900 text-sm flex items-center gap-1.5">
              <Squirrel className="w-4 h-4 text-primary-500" />
              我的宠物
            </h3>
            <span className="text-xs text-warm-500">{userPets.length}只</span>
          </div>
          {userPets.length > 0 ? (
            <div className="space-y-2">
              {userPets.map((pet) => (
                <PetCard key={pet.id} pet={pet} />
              ))}
            </div>
          ) : (
            <div className="py-6 text-center">
              <p className="text-sm text-warm-500">还没有添加宠物</p>
            </div>
          )}
        </div>

        <div className="card p-1.5 inline-flex gap-1 mb-2">
          {filterTabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                activeTab === key
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'text-warm-600 hover:text-primary-600 hover:bg-warm-50'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => <PostCard key={post.id} post={post} />)
          ) : (
            <div className="card p-12">
              <Empty />
              <p className="text-center text-warm-500 mt-4 text-sm">
                {activeTab === 'following'
                  ? '还没有关注的人发布动态，去广场看看吧～'
                  : '暂时还没有动态，快来发布第一条吧！'}
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
