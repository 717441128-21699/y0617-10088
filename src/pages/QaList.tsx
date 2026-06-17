import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageCircleQuestion,
  Search,
  Plus,
  X,
  Eye,
  MessageSquare,
  CheckCircle2,
  Clock,
  ChevronDown,
  Tag,
  Send,
  HelpCircle,
} from 'lucide-react';
import Layout from '@/components/Layout';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { Question } from '@/shared/types';

const speciesOptions = [
  { value: '狗', label: '狗狗' },
  { value: '猫', label: '猫咪' },
  { value: '鸟', label: '鸟类' },
  { value: '爬宠', label: '爬宠' },
  { value: '其他', label: '其他' },
];

const filterTabs = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待解决' },
  { key: 'resolved', label: '已解决' },
  { key: 'mine', label: '我的提问' },
];

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  return date.toLocaleDateString('zh-CN');
}

function QuestionCard({ question }: { question: Question }) {
  const navigate = useNavigate();
  const { users, answers } = useAppStore();
  const author = users.find((u) => u.id === question.userId);
  const isResolved = !!question.acceptedAnswerId;
  const questionAnswers = answers.filter((a) => a.questionId === question.id);
  const latestAnswer = questionAnswers[questionAnswers.length - 1];
  const latestAnswerAuthor = latestAnswer
    ? users.find((u) => u.id === latestAnswer.userId)
    : null;
  const speciesTag = question.tags[0] || '其他';

  return (
    <div
      onClick={() => navigate(`/qa/${question.id}`)}
      className="card p-5 hover:shadow-card transition-all duration-300 cursor-pointer group"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="tag-primary text-xs">
              {speciesTag}
            </span>
            {isResolved ? (
              <span className="tag bg-accent-100 text-accent-700 text-xs flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                已解决
              </span>
            ) : (
              <span className="tag bg-amber-100 text-amber-700 text-xs flex items-center gap-1">
                <Clock className="w-3 h-3" />
                待解决
              </span>
            )}
            {question.tags.slice(1, 4).map((tag) => (
              <span key={tag} className="tag-warm text-xs">
                #{tag}
              </span>
            ))}
          </div>
          <h3 className="font-display font-semibold text-lg text-warm-900 group-hover:text-primary-600 transition-colors line-clamp-1">
            {question.title}
          </h3>
        </div>
      </div>

      <p className="text-sm text-warm-700 line-clamp-2 mb-4">
        {question.content}
      </p>

      {latestAnswer && (
        <div className="bg-warm-50 rounded-xl p-3 mb-4">
          <div className="flex items-center gap-2 mb-1">
            {latestAnswerAuthor?.avatar ? (
              <img
                src={latestAnswerAuthor.avatar}
                alt={latestAnswerAuthor.username}
                className="w-5 h-5 avatar"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-accent-300 flex items-center justify-center text-white text-xs font-semibold">
                {latestAnswerAuthor?.username?.[0] || 'U'}
              </div>
            )}
            <span className="text-xs font-medium text-warm-800">
              {latestAnswerAuthor?.username || '匿名用户'}
            </span>
            <span className="text-xs text-warm-500">的最新回答</span>
          </div>
          <p className="text-sm text-warm-700 line-clamp-1">
            {latestAnswer.content}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {author?.avatar ? (
            <img
              src={author.avatar}
              alt={author.username}
              className="w-7 h-7 avatar"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white text-xs font-semibold">
              {author?.username?.[0] || 'U'}
            </div>
          )}
          <div>
            <div className="text-sm font-medium text-warm-800">
              {author?.username || '匿名用户'}
            </div>
            <div className="text-xs text-warm-500">
              {formatDate(question.createdAt)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-warm-600">
          <span className="flex items-center gap-1">
            <Eye className="w-4 h-4" />
            {question.views}
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare className="w-4 h-4" />
            {question.answers}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function QaList() {
  const { questions, currentUser, createQuestion } = useAppStore();
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    species: '狗',
    tags: '',
  });
  const [speciesDropdownOpen, setSpeciesDropdownOpen] = useState(false);

  const filteredQuestions = useMemo(() => {
    let result = [...questions];
    if (searchText) {
      const lower = searchText.toLowerCase();
      result = result.filter(
        (q) =>
          q.title.toLowerCase().includes(lower) ||
          q.content.toLowerCase().includes(lower) ||
          q.tags.some((t) => t.toLowerCase().includes(lower))
      );
    }
    if (activeTab === 'pending') {
      result = result.filter((q) => !q.acceptedAnswerId);
    } else if (activeTab === 'resolved') {
      result = result.filter((q) => !!q.acceptedAnswerId);
    } else if (activeTab === 'mine' && currentUser) {
      result = result.filter((q) => q.userId === currentUser.id);
    }
    return result.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [questions, searchText, activeTab, currentUser]);

  const handleSubmit = () => {
    if (!currentUser) {
      alert('请先登录');
      return;
    }
    if (!formData.title.trim() || !formData.content.trim()) {
      alert('请填写标题和内容');
      return;
    }
    const tagsArr = [
      formData.species,
      ...formData.tags
        .split(/[,，\s]+/)
        .map((t) => t.trim())
        .filter(Boolean),
    ];
    createQuestion({
      userId: currentUser.id,
      title: formData.title.trim(),
      content: formData.content.trim(),
      tags: tagsArr,
      species: formData.species,
    });
    setShowModal(false);
    setFormData({ title: '', content: '', species: '狗', tags: '' });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600 p-8 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <MessageCircleQuestion className="w-7 h-7" />
              </div>
              <h1 className="font-display font-bold text-3xl">养宠问答</h1>
            </div>
            <p className="text-white/90 text-lg mb-6 max-w-xl">
              遇到养宠难题？在这里提问，社区的铲屎官和专业兽医会为你解答！
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-2xl">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-500" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索问题、标签..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-warm-900 placeholder-warm-500 outline-none shadow-lg"
                />
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-warm-900 hover:bg-warm-800 text-white font-medium shadow-lg transition-all duration-200"
              >
                <Plus className="w-5 h-5" />
                我要提问
              </button>
            </div>
          </div>
        </div>

        <div className="card p-2 flex items-center gap-1 overflow-x-auto scrollbar-hide">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap',
                activeTab === tab.key
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'text-warm-700 hover:bg-warm-100'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="card p-16 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-warm-100 flex items-center justify-center">
              <HelpCircle className="w-10 h-10 text-warm-500" />
            </div>
            <h3 className="font-display font-semibold text-xl text-warm-900 mb-2">
              暂无问题
            </h3>
            <p className="text-warm-600 mb-6">
              {activeTab === 'mine'
                ? '你还没有提过问题，快来提问吧！'
                : '还没有相关问题，成为第一个提问的人吧～'}
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              我要提问
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((q) => (
              <QuestionCard key={q.id} question={q} />
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-warm-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-card w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="sticky top-0 bg-white border-b border-warm-100 px-6 py-4 flex items-center justify-between rounded-t-3xl">
              <h2 className="font-display font-bold text-xl text-warm-900 flex items-center gap-2">
                <MessageCircleQuestion className="w-5 h-5 text-primary-500" />
                发布新问题
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl hover:bg-warm-100 transition-colors"
              >
                <X className="w-5 h-5 text-warm-600" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  问题标题 *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="请简洁描述你的问题"
                  className="input"
                  maxLength={100}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  问题详情 *
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="详细描述问题，例如症状、持续时间、已尝试的方法等..."
                  rows={5}
                  className="input resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-sm font-medium text-warm-800 mb-2">
                    宠物种类
                  </label>
                  <button
                    type="button"
                    onClick={() => setSpeciesDropdownOpen(!speciesDropdownOpen)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 border-warm-200 bg-white text-warm-900 hover:border-primary-400 transition-colors"
                  >
                    <span>{formData.species}</span>
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-warm-500 transition-transform',
                        speciesDropdownOpen && 'rotate-180'
                      )}
                    />
                  </button>
                  {speciesDropdownOpen && (
                    <div className="absolute z-10 top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-card border border-warm-100 overflow-hidden animate-fade-in">
                      {speciesOptions.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => {
                            setFormData({ ...formData, species: opt.value });
                            setSpeciesDropdownOpen(false);
                          }}
                          className={cn(
                            'w-full text-left px-4 py-2.5 text-sm hover:bg-warm-50 transition-colors',
                            formData.species === opt.value
                              ? 'text-primary-600 bg-primary-50 font-medium'
                              : 'text-warm-800'
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-warm-800 mb-2">
                    标签
                  </label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-500" />
                    <input
                      type="text"
                      value={formData.tags}
                      onChange={(e) =>
                        setFormData({ ...formData, tags: e.target.value })
                      }
                      placeholder="逗号分隔"
                      className="input pl-10"
                    />
                  </div>
                </div>
              </div>
              {currentUser && (
                <div className="flex items-center gap-3 p-3 bg-warm-50 rounded-xl">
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
                    <div className="text-sm font-medium text-warm-900">
                      {currentUser.username}
                    </div>
                    <div className="text-xs text-warm-600">将以此身份发布</div>
                  </div>
                </div>
              )}
            </div>
            <div className="sticky bottom-0 bg-white border-t border-warm-100 px-6 py-4 flex items-center justify-end gap-3 rounded-b-3xl">
              <button
                onClick={() => setShowModal(false)}
                className="btn-secondary"
              >
                取消
              </button>
              <button onClick={handleSubmit} className="btn-primary">
                <Send className="w-4 h-4 mr-2" />
                发布问题
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
