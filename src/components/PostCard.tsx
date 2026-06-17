import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Clock,
  Squirrel,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { Post } from '@/shared/types';

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;

  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const { users, pets, likes, currentUser, toggleLike } = useAppStore();
  const [showMore, setShowMore] = useState(false);
  const [likedAnim, setLikedAnim] = useState(false);

  const author = users.find((u) => u.id === post.userId);
  const postPets = pets.filter((p) => post.petIds.includes(p.id));
  const isLiked = currentUser
    ? likes.some(
        (l) => l.userId === currentUser.id && l.targetId === post.id && l.targetType === 'post'
      )
    : false;

  const handleLike = () => {
    if (!currentUser) return;
    setLikedAnim(true);
    setTimeout(() => setLikedAnim(false), 500);
    toggleLike(post.id, 'post', currentUser.id);
  };

  const renderImages = () => {
    if (post.images.length === 0) return null;

    if (post.images.length === 1) {
      return (
        <div className="mt-3 rounded-2xl overflow-hidden bg-warm-50">
          <img
            src={post.images[0]}
            alt=""
            className="w-full max-h-96 object-cover"
            loading="lazy"
          />
        </div>
      );
    }

    if (post.images.length === 2) {
      return (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {post.images.slice(0, 2).map((img, i) => (
            <div key={i} className="aspect-square rounded-2xl overflow-hidden bg-warm-50">
              <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="mt-3 grid grid-cols-3 gap-2">
        {post.images.slice(0, 3).map((img, i) => (
          <div
            key={i}
            className={cn(
              'aspect-square rounded-2xl overflow-hidden bg-warm-50 relative',
              i === 2 && post.images.length > 3 && 'after:absolute after:inset-0 after:bg-black/40 after:flex after:items-center after:justify-center after:text-white after:font-bold after:text-xl'
            )}
          >
            <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
            {i === 2 && post.images.length > 3 && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white font-bold text-xl">
                +{post.images.length - 3}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const shouldTruncate = post.content.length > 150;
  const displayContent =
    shouldTruncate && !showMore ? post.content.slice(0, 150) + '...' : post.content;

  return (
    <article className="card p-4 sm:p-5 animate-slide-up hover:shadow-card transition-shadow duration-300">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Link to={`/user/${post.userId}`} className="shrink-0">
            {author?.avatar ? (
              <img src={author.avatar} alt={author.username} className="w-11 h-11 avatar" />
            ) : (
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold shadow-soft">
                {author?.username?.[0] || 'U'}
              </div>
            )}
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/user/${post.userId}`}
                className="font-semibold text-warm-900 hover:text-primary-600 transition-colors truncate"
              >
                {author?.username || '未知用户'}
              </Link>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-warm-500 mt-0.5">
              <Clock className="w-3 h-3" />
              <span>{formatTime(post.createdAt)}</span>
            </div>
          </div>
        </div>
        <button className="p-2 rounded-xl hover:bg-warm-100 text-warm-500 transition-colors shrink-0">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </header>

      {postPets.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {postPets.map((pet) => (
            <Link
              key={pet.id}
              to={`/pet/${pet.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-50 text-accent-700 text-xs font-medium hover:bg-accent-100 transition-colors border border-accent-100"
            >
              <Squirrel className="w-3.5 h-3.5" />
              <span>{pet.name}</span>
              <span className="text-accent-600/70">· {pet.breed}</span>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-3">
        <p className="text-warm-800 leading-relaxed whitespace-pre-wrap break-words">
          {displayContent}
        </p>
        {shouldTruncate && (
          <button
            onClick={() => setShowMore(!showMore)}
            className="text-primary-600 text-sm font-medium hover:text-primary-700 mt-1"
          >
            {showMore ? '收起' : '展开全文'}
          </button>
        )}
      </div>

      {renderImages()}

      {post.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Link
              key={tag}
              to={`/tag/${encodeURIComponent(tag)}`}
              className="text-sm text-primary-600 hover:text-primary-700 hover:underline font-medium"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-warm-100 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={handleLike}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-200',
              isLiked
                ? 'text-primary-600 bg-primary-50 hover:bg-primary-100'
                : 'text-warm-600 hover:text-primary-600 hover:bg-warm-100',
              likedAnim && 'animate-bounce-soft'
            )}
          >
            <Heart
              className={cn('w-5 h-5 transition-transform', isLiked && 'fill-current')}
            />
            <span className="text-sm font-medium tabular-nums">{post.likes}</span>
          </button>

          <button
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-warm-600 hover:text-accent-700 hover:bg-warm-100 transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-sm font-medium tabular-nums">{post.comments}</span>
          </button>
        </div>

        <button
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-warm-600 hover:text-warm-800 hover:bg-warm-100 transition-colors"
        >
          <Share2 className="w-5 h-5" />
          <span className="text-sm font-medium hidden sm:inline">分享</span>
        </button>
      </div>
    </article>
  );
}
