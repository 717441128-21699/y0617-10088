import { useState, useMemo } from 'react';
import {
  MapPin,
  Search,
  Star,
  ChevronDown,
  X,
  Plus,
  Send,
  MessageCircle,
  Home as HomeIcon,
  Stethoscope,
  Heart,
  Building2,
  Phone,
  StarHalf,
} from 'lucide-react';
import Layout from '@/components/Layout';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { Place } from '@/shared/types';

const cities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉'];

const typeFilters = [
  { key: 'all', label: '全部', icon: MapPin },
  { key: 'boarding', label: '寄养', icon: HomeIcon },
  { key: 'hospital', label: '医院', icon: Stethoscope },
  { key: 'friendly', label: '友好场所', icon: Heart },
];

const placeTypeMap: Record<string, { label: string; color: string }> = {
  boarding: { label: '宠物寄养', color: 'bg-primary-100 text-primary-700' },
  hospital: { label: '宠物医院', color: 'bg-accent-100 text-accent-700' },
  friendly: { label: '友好场所', color: 'bg-green-100 text-green-700' },
};

const cityMockMap: Record<string, number[]> = {
  北京: [1, 2, 3],
  上海: [4, 5],
  广州: [1, 4],
  深圳: [2, 5],
  杭州: [3, 1],
  成都: [5, 2, 3],
  武汉: [4, 1],
};

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN');
}

function renderStars(rating: number, size: 'sm' | 'md' = 'sm') {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  const sizeClass = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(<Star key={i} className={cn(sizeClass, 'fill-amber-400 text-amber-400')} />);
    } else if (i === fullStars && hasHalf) {
      stars.push(
        <div key={i} className="relative">
          <Star className={cn(sizeClass, 'text-warm-300')} />
          <StarHalf className={cn('absolute inset-0', sizeClass, 'fill-amber-400 text-amber-400')} />
        </div>
      );
    } else {
      stars.push(<Star key={i} className={cn(sizeClass, 'text-warm-300')} />);
    }
  }
  return stars;
}

function StarRatingInput({
  rating,
  onChange,
  interactive = true,
}: {
  rating: number;
  onChange?: (r: number) => void;
  interactive?: boolean;
}) {
  const [hoverRating, setHoverRating] = useState(0);
  const displayRating = hoverRating || rating;

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(i)}
          onMouseEnter={() => interactive && setHoverRating(i)}
          onMouseLeave={() => interactive && setHoverRating(0)}
          className={cn(interactive && 'cursor-pointer transition-transform hover:scale-110')}
        >
          <Star
            className={cn(
              'w-6 h-6 transition-colors',
              i <= displayRating ? 'fill-amber-400 text-amber-400' : 'text-warm-300'
            )}
          />
        </button>
      ))}
    </div>
  );
}

function PlaceCard({ place, reviewsCount, onClick }: { place: Place; reviewsCount: number; onClick: () => void }) {
  const typeInfo = placeTypeMap[place.type] || { label: '其他', color: 'bg-warm-100 text-warm-700' };

  return (
    <div
      onClick={onClick}
      className="card overflow-hidden hover:shadow-card transition-all duration-300 cursor-pointer group"
    >
      <div className="relative h-44 overflow-hidden">
        {place.images[0] ? (
          <img
            src={place.images[0]}
            alt={place.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-warm-100 to-warm-200 flex items-center justify-center">
            <Building2 className="w-12 h-12 text-warm-400" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className={cn('tag text-xs', typeInfo.color)}>
            {typeInfo.label}
          </span>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-display font-semibold text-lg text-warm-900 mb-2 line-clamp-1 group-hover:text-primary-600 transition-colors">
          {place.name}
        </h3>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-0.5">{renderStars(place.rating)}</div>
          <span className="text-sm font-semibold text-warm-900">{place.rating}</span>
          <span className="text-xs text-warm-500">({reviewsCount}条评价)</span>
        </div>

        <div className="flex items-start gap-1.5 text-sm text-warm-600 line-clamp-2">
          <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-warm-400" />
          <span>{place.address}</span>
        </div>

        {place.phone && (
          <div className="flex items-center gap-1.5 text-sm text-warm-600 mt-1.5">
            <Phone className="w-4 h-4 shrink-0 text-warm-400" />
            <span>{place.phone}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function City() {
  const { places, placeReviews, users, currentUser, addPlaceReview, createPlace } =
    useAppStore();
  const [currentCity, setCurrentCity] = useState('北京');
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activeType, setActiveType] = useState('all');
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState('');

  const [newPlace, setNewPlace] = useState({
    name: '',
    type: 'boarding' as Place['type'],
    address: '',
    phone: '',
    description: '',
  });

  const getReviewsCount = (placeId: number) =>
    placeReviews.filter((r) => r.placeId === placeId).length;

  const filteredPlaces = useMemo(() => {
    const cityPlaceIds = cityMockMap[currentCity] || [];
    let result = places.filter((p) => cityPlaceIds.includes(p.id));

    if (searchText) {
      const lower = searchText.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          p.address.toLowerCase().includes(lower)
      );
    }

    if (activeType === 'boarding') {
      result = result.filter((p) => p.type === 'boarding');
    } else if (activeType === 'hospital') {
      result = result.filter((p) => p.type === 'hospital');
    } else if (activeType === 'friendly') {
      result = result.filter((p) => p.type === 'friendly');
    }

    return result;
  }, [places, currentCity, searchText, activeType]);

  const selectedPlaceReviews = useMemo(() => {
    if (!selectedPlace) return [];
    return placeReviews
      .filter((r) => r.placeId === selectedPlace.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [placeReviews, selectedPlace]);

  const handleSubmitReview = () => {
    if (!currentUser) {
      alert('请先登录');
      return;
    }
    if (!reviewContent.trim()) {
      alert('请输入评价内容');
      return;
    }
    if (selectedPlace) {
      addPlaceReview({
        placeId: selectedPlace.id,
        userId: currentUser.id,
        rating: reviewRating,
        content: reviewContent.trim(),
      });
      setReviewRating(5);
      setReviewContent('');
    }
  };

  const handleCreatePlace = () => {
    if (!currentUser) {
      alert('请先登录');
      return;
    }
    if (!newPlace.name.trim() || !newPlace.address.trim()) {
      alert('请填写场所名称和地址');
      return;
    }
    createPlace({
      userId: currentUser.id,
      name: newPlace.name.trim(),
      type: newPlace.type,
      address: `${currentCity}${newPlace.address.trim()}`,
      city: currentCity,
      phone: newPlace.phone.trim(),
      images: [],
      description: newPlace.description.trim(),
    });
    setShowCreateModal(false);
    setNewPlace({
      name: '',
      type: 'boarding',
      address: '',
      phone: '',
      description: '',
    });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-400 via-rose-400 to-primary-400 p-8 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <MapPin className="w-7 h-7" />
              </div>
              <h1 className="font-display font-bold text-3xl">同城服务</h1>
            </div>
            <p className="text-white/90 text-lg mb-6 max-w-xl">
              发现身边靠谱的宠物服务，宠物医院、寄养酒店、友好场所一网打尽
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-3xl">
              <div className="relative sm:w-40">
                <button
                  onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3.5 rounded-xl bg-white text-warm-900 shadow-lg hover:shadow-xl transition-shadow"
                >
                  <MapPin className="w-4 h-4 text-primary-500 shrink-0" />
                  <span className="font-medium">{currentCity}</span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-warm-500 shrink-0 transition-transform',
                      cityDropdownOpen && 'rotate-180'
                    )}
                  />
                </button>
                {cityDropdownOpen && (
                  <div className="absolute z-20 top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-card border border-warm-100 overflow-hidden animate-fade-in">
                    {cities.map((city) => (
                      <button
                        key={city}
                        onClick={() => {
                          setCurrentCity(city);
                          setCityDropdownOpen(false);
                        }}
                        className={cn(
                          'w-full text-left px-4 py-2.5 text-sm hover:bg-warm-50 transition-colors',
                          currentCity === city
                            ? 'text-primary-600 bg-primary-50 font-medium'
                            : 'text-warm-800'
                        )}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-500" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索场所名称、地址..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-warm-900 placeholder-warm-500 outline-none shadow-lg"
                />
              </div>

              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-warm-900 hover:bg-warm-800 text-white font-medium shadow-lg transition-all duration-200"
              >
                <Plus className="w-5 h-5" />
                提交新场所
              </button>
            </div>
          </div>
        </div>

        <div className="card p-2 flex items-center gap-1 overflow-x-auto scrollbar-hide">
          {typeFilters.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveType(tab.key)}
              className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium shrink-0 transition-all duration-200',
                activeType === tab.key
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'text-warm-700 hover:bg-warm-100'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {filteredPlaces.length === 0 ? (
          <div className="card p-16 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-warm-100 flex items-center justify-center">
              <MapPin className="w-10 h-10 text-warm-500" />
            </div>
            <h3 className="font-display font-semibold text-xl text-warm-900 mb-2">
              暂无相关场所
            </h3>
            <p className="text-warm-600 mb-6">
              切换城市或试试其他搜索关键词，或者提交一个新场所
            </p>
            <button onClick={() => setShowCreateModal(true)} className="btn-primary">
              <Plus className="w-4 h-4 mr-2" />
              提交新场所
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredPlaces.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                reviewsCount={getReviewsCount(place.id)}
                onClick={() => setSelectedPlace(place)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedPlace && (
        <div
          className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4 bg-warm-900/50 backdrop-blur-sm animate-fade-in"
          onClick={() => {
            setSelectedPlace(null);
            setReviewRating(5);
            setReviewContent('');
          }}
        >
          <div
            className="bg-white rounded-t-3xl md:rounded-3xl shadow-card w-full md:max-w-3xl max-h-[90vh] overflow-y-auto animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 md:h-72 overflow-hidden">
              {selectedPlace.images[0] ? (
                <img
                  src={selectedPlace.images[0]}
                  alt={selectedPlace.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary-200 via-accent-200 to-purple-200 flex items-center justify-center">
                  <Building2 className="w-16 h-16 text-white/80" />
                </div>
              )}
              <button
                onClick={() => {
                  setSelectedPlace(null);
                  setReviewRating(5);
                  setReviewContent('');
                }}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-white transition-colors"
              >
                <X className="w-5 h-5 text-warm-700" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6 pt-16">
                <span
                  className={cn(
                    'tag text-xs mb-2',
                    placeTypeMap[selectedPlace.type]?.color || 'bg-warm-100 text-warm-700'
                  )}
                >
                  {placeTypeMap[selectedPlace.type]?.label || '其他'}
                </span>
                <h2 className="font-display font-bold text-2xl text-white">
                  {selectedPlace.name}
                </h2>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex flex-wrap gap-4 -mt-2">
                <div className="flex items-center gap-2 bg-warm-50 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-0.5">{renderStars(selectedPlace.rating, 'md')}</div>
                  <span className="font-bold text-xl text-warm-900">{selectedPlace.rating}</span>
                  <span className="text-sm text-warm-600">({selectedPlaceReviews.length}条)</span>
                </div>
                {selectedPlace.phone && (
                  <a
                    href={`tel:${selectedPlace.phone}`}
                    className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 rounded-xl px-4 py-3 hover:bg-primary-100 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span className="font-medium">{selectedPlace.phone}</span>
                  </a>
                )}
              </div>

              <div className="flex items-start gap-3 p-4 bg-warm-50 rounded-2xl">
                <MapPin className="w-5 h-5 text-primary-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-warm-900 mb-0.5">地址</div>
                  <div className="text-warm-700">{selectedPlace.address}</div>
                </div>
              </div>

              {selectedPlace.description && (
                <div className="flex items-start gap-3 p-4 bg-warm-50 rounded-2xl">
                  <MessageCircle className="w-5 h-5 text-primary-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-medium text-warm-900 mb-0.5">简介</div>
                    <div className="text-warm-700">{selectedPlace.description}</div>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-warm-100">
                <h3 className="font-display font-bold text-lg text-warm-900 mb-4 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-primary-500" />
                  用户评价
                  <span className="text-base font-normal text-warm-600">
                    ({selectedPlaceReviews.length})
                  </span>
                </h3>

                {currentUser && (
                  <div className="bg-warm-50 rounded-2xl p-4 mb-4">
                    <div className="flex items-center gap-3 mb-3">
                      {currentUser.avatar ? (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.username}
                          className="w-10 h-10 avatar"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold">
                          {currentUser.username?.[0] || 'U'}
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-warm-900">{currentUser.username}</div>
                        <StarRatingInput rating={reviewRating} onChange={setReviewRating} />
                      </div>
                    </div>
                    <textarea
                      value={reviewContent}
                      onChange={(e) => setReviewContent(e.target.value)}
                      placeholder="分享你的体验和感受..."
                      rows={3}
                      className="input resize-none bg-white"
                    />
                    <div className="flex justify-end mt-3">
                      <button
                        onClick={handleSubmitReview}
                        className="btn-primary"
                        disabled={!reviewContent.trim()}
                      >
                        <Send className="w-4 h-4 mr-2" />
                        提交评价
                      </button>
                    </div>
                  </div>
                )}

                {selectedPlaceReviews.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-warm-600">暂无评价，快来写下第一条评价吧～</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedPlaceReviews.map((review) => {
                      const author = users.find((u) => u.id === review.userId);
                      return (
                        <div
                          key={review.id}
                          className="p-4 bg-white border border-warm-100 rounded-2xl"
                        >
                          <div className="flex items-start gap-3 mb-3">
                            {author?.avatar ? (
                              <img
                                src={author.avatar}
                                alt={author.username}
                                className="w-10 h-10 avatar"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-300 to-accent-500 flex items-center justify-center text-white font-bold">
                                {author?.username?.[0] || 'U'}
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <div className="font-medium text-warm-900">
                                  {author?.username || '匿名用户'}
                                </div>
                                <div className="text-xs text-warm-500 shrink-0">
                                  {formatDate(review.createdAt)}
                                </div>
                              </div>
                              <div className="flex items-center gap-0.5 mt-1">
                                {renderStars(review.rating)}
                              </div>
                            </div>
                          </div>
                          <p className="text-warm-700 leading-relaxed">
                            {review.content}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-warm-900/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-card w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-warm-100 px-6 py-4 flex items-center justify-between rounded-t-3xl">
              <h2 className="font-display font-bold text-xl text-warm-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary-500" />
                提交新场所
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-xl hover:bg-warm-100 transition-colors"
              >
                <X className="w-5 h-5 text-warm-600" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  所在城市
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
                  <input
                    type="text"
                    value={currentCity}
                    disabled
                    className="input pl-10 bg-warm-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  场所名称 *
                </label>
                <input
                  type="text"
                  value={newPlace.name}
                  onChange={(e) => setNewPlace({ ...newPlace, name: e.target.value })}
                  placeholder="例如：爱宠动物医院"
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  场所类型
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(placeTypeMap) as Place['type'][]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewPlace({ ...newPlace, type: t })}
                      className={cn(
                        'px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                        newPlace.type === t
                          ? 'bg-primary-500 text-white shadow-md'
                          : 'bg-warm-100 text-warm-700 hover:bg-warm-200'
                      )}
                    >
                      {placeTypeMap[t].label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  详细地址 *
                </label>
                <input
                  type="text"
                  value={newPlace.address}
                  onChange={(e) => setNewPlace({ ...newPlace, address: e.target.value })}
                  placeholder="街道门牌号等（无需填写城市）"
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  联系电话
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-500" />
                  <input
                    type="tel"
                    value={newPlace.phone}
                    onChange={(e) => setNewPlace({ ...newPlace, phone: e.target.value })}
                    placeholder="联系电话（选填）"
                    className="input pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  简介
                </label>
                <textarea
                  value={newPlace.description}
                  onChange={(e) =>
                    setNewPlace({ ...newPlace, description: e.target.value })
                  }
                  placeholder="介绍一下这个场所的特色（选填）"
                  rows={3}
                  className="input resize-none"
                />
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-warm-100 px-6 py-4 flex items-center justify-end gap-3 rounded-b-3xl">
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary"
              >
                取消
              </button>
              <button onClick={handleCreatePlace} className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                提交场所
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
