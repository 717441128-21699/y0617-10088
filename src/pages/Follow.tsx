import { useState } from 'react';
import Layout from '@/components/Layout';
import { useAppStore } from '@/store/useAppStore';
import { UserPlus, UserCheck, Heart, MessageCircle, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Follow() {
  const { currentUser, users, follows, followUser } = useAppStore();
  const [activeTab, setActiveTab] = useState<'following' | 'followers' | 'recommend'>('following');
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser) return null;

  const followingIds = follows.filter(f => f.followerId === currentUser.id).map(f => f.followingId);
  const followerIds = follows.filter(f => f.followingId === currentUser.id).map(f => f.followerId);

  const followingUsers = users.filter(u => followingIds.includes(u.id));
  const followerUsers = users.filter(u => followerIds.includes(u.id));
  const recommendUsers = users.filter(u => 
    u.id !== currentUser.id && !followingIds.includes(u.id)
  );

  const filteredUsers = (list: typeof users) => list.filter(u =>
    !searchQuery || u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getDisplayList = () => {
    switch (activeTab) {
      case 'following': return filteredUsers(followingUsers);
      case 'followers': return filteredUsers(followerUsers);
      case 'recommend': return filteredUsers(recommendUsers);
    }
  };

  const displayList = getDisplayList();
  const counts = { following: followingUsers.length, followers: followerUsers.length, recommend: recommendUsers.length };
  const tabLabels = [
    { key: 'following', label: '我的关注', icon: UserCheck },
    { key: 'followers', label: '我的粉丝', icon: Heart },
    { key: 'recommend', label: '推荐关注', icon: UserPlus },
  ] as const;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div className="card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display font-bold text-2xl text-warm-900 mb-1">
                社交关系
              </h1>
              <p className="text-warm-600 text-sm">
                管理你的关注和粉丝，发现更多有趣的铲屎官
              </p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-500" />
              <input
                type="text"
                placeholder="搜索用户..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="input pl-10 w-full sm:w-64"
              />
            </div>
          </div>

          <div className="flex gap-2 p-1 bg-warm-50 rounded-2xl mb-6">
            {tabLabels.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === tab.key
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-warm-600 hover:text-warm-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.key ? 'bg-primary-100 text-primary-700' : 'bg-warm-200 text-warm-700'
                  }`}>
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>

          {displayList.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-warm-100 to-warm-200 flex items-center justify-center mx-auto mb-4">
                <UserPlus className="w-10 h-10 text-warm-500" />
              </div>
              <p className="text-warm-700 font-medium mb-1">
                {activeTab === 'following' ? '还没有关注的铲屎官' :
                 activeTab === 'followers' ? '还没有粉丝哦' : '暂无推荐用户'}
              </p>
              <p className="text-warm-500 text-sm">
                {activeTab === 'following' ? '去广场发现更多有趣的主人吧～' :
                 activeTab === 'followers' ? '发布更多优质内容吸引粉丝吧～' : '搜索更多用户'}
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {displayList.map((user, idx) => {
                const isFollowing = followingIds.includes(user.id);
                const isFollower = followerIds.includes(user.id);
                return (
                  <div
                    key={user.id}
                    className="flex items-center gap-4 p-4 rounded-2xl hover:bg-warm-50 transition-all group animate-slide-up"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <Link to={`/user/${user.id}`} className="shrink-0">
                      <img
                        src={user.avatar}
                        alt={user.username}
                        className="w-14 h-14 avatar hover:scale-105 transition-transform"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <Link
                          to={`/user/${user.id}`}
                          className="font-semibold text-warm-900 hover:text-primary-600 transition-colors truncate"
                        >
                          {user.username}
                        </Link>
                        {user.isVet && (
                          <span className="tag-accent text-xs py-0.5 px-2">
                            🩺 执业兽医
                          </span>
                        )}
                      </div>
                      <p className="text-warm-600 text-sm truncate mb-1">
                        {user.bio || '这是一位神秘的铲屎官'}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-warm-500">
                        <span>🐾 {user.points} 积分</span>
                        {isFollower && (
                          <span className="px-2 py-0.5 rounded-full bg-accent-100 text-accent-700">
                            关注了你
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {activeTab !== 'recommend' && (
                        <button className="p-2.5 rounded-xl text-warm-500 hover:bg-warm-100 hover:text-primary-500 transition-colors">
                          <MessageCircle className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => followUser(currentUser.id, user.id)}
                        className={`px-4 py-2 rounded-xl font-medium transition-all ${
                          isFollowing
                            ? 'bg-warm-100 text-warm-700 hover:bg-warm-200'
                            : 'bg-primary-500 text-white hover:bg-primary-600 shadow-sm'
                        }`}
                      >
                        {isFollowing ? '已关注' : '+ 关注'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
