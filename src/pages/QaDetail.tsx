import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  MessageSquare,
  CheckCircle2,
  ThumbsUp,
  Send,
  Stethoscope,
  HelpCircle,
} from 'lucide-react';
import Layout from '@/components/Layout';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { Answer } from '@/shared/types';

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

function AnswerCard({
  answer,
  isQuestionOwner,
  isAccepted,
}: {
  answer: Answer;
  isQuestionOwner: boolean;
  isAccepted: boolean;
}) {
  const { users, currentUser, likes, toggleLike, acceptAnswer, questions } =
    useAppStore();
  const author = users.find((u) => u.id === answer.userId);
  const question = questions.find((q) => q.id === answer.questionId);
  const isVet = author?.isVet || false;
  const isLiked =
    currentUser &&
    likes.some(
      (l) =>
        l.targetId === answer.id &&
        l.targetType === 'answer' &&
        l.userId === currentUser.id
    );

  const handleAccept = () => {
    if (question && confirm('确定采纳这个回答为最佳答案吗？')) {
      acceptAnswer(question.id, answer.id);
    }
  };

  const handleLike = () => {
    if (currentUser) {
      toggleLike(answer.id, 'answer', currentUser.id);
    }
  };

  return (
    <div
      className={cn(
        'card p-5 transition-all duration-300',
        isAccepted && 'ring-2 ring-accent-400 bg-accent-50/30'
      )}
    >
      {isAccepted && (
        <div className="flex items-center gap-2 mb-4 text-accent-700 bg-accent-100 rounded-xl px-4 py-2 w-fit">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-semibold text-sm">已被采纳为最佳答案</span>
        </div>
      )}

      <div className="flex items-start gap-4">
        <div className="relative shrink-0">
          {author?.avatar ? (
            <img
              src={author.avatar}
              alt={author.username}
              className="w-11 h-11 avatar"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-accent-300 to-accent-500 flex items-center justify-center text-white font-bold">
              {author?.username?.[0] || 'U'}
            </div>
          )}
          {isVet && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center border-2 border-white">
              <Stethoscope className="w-3 h-3 text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="font-semibold text-warm-900">
              {author?.username || '匿名用户'}
            </span>
            {isVet && (
              <span className="tag bg-primary-100 text-primary-700 text-xs flex items-center gap-1">
                <Stethoscope className="w-3 h-3" />
                执业兽医
              </span>
            )}
            <span className="text-xs text-warm-500">
              {formatDate(answer.createdAt)}
            </span>
          </div>

          <div className="text-warm-800 leading-relaxed whitespace-pre-wrap mb-4">
            {answer.content}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-warm-100">
            <div className="flex items-center gap-2">
              <button
                onClick={handleLike}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all duration-200',
                  isLiked
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-warm-600 hover:bg-warm-100'
                )}
              >
                <ThumbsUp
                  className={cn('w-4 h-4', isLiked && 'fill-current')}
                />
                <span>{answer.likes}</span>
              </button>
            </div>

            {isQuestionOwner && !isAccepted && (
              <button
                onClick={handleAccept}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm bg-accent-500 hover:bg-accent-600 text-white font-medium transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                采纳回答
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function QaDetail() {
  const { id } = useParams<{ id: string }>();
  const questionId = Number(id);
  const navigate = useNavigate();
  const { questions, answers, users, currentUser, answerQuestion } =
    useAppStore();
  const [answerText, setAnswerText] = useState('');

  const question = useMemo(() => questions.find((q) => q.id === questionId), [questions, questionId]);
  const author = useMemo(
    () => (question ? users.find((u) => u.id === question.userId) : null),
    [question, users]
  );
  const questionAnswers = useMemo(
    () =>
      question
        ? answers
            .filter((a) => a.questionId === question.id)
            .sort((a, b) => {
              if (a.isAccepted && !b.isAccepted) return -1;
              if (!a.isAccepted && b.isAccepted) return 1;
              return b.likes - a.likes;
            })
        : [],
    [answers, question]
  );
  const isQuestionOwner = currentUser?.id === question?.userId;
  const isResolved = !!question?.acceptedAnswerId;

  const handleSubmitAnswer = () => {
    if (!currentUser) {
      alert('请先登录');
      return;
    }
    if (!answerText.trim()) {
      alert('请输入回答内容');
      return;
    }
    if (question) {
      answerQuestion({
        questionId: question.id,
        userId: currentUser.id,
        content: answerText.trim(),
      });
      setAnswerText('');
    }
  };

  if (!question) {
    return (
      <Layout>
        <div className="card p-16 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-warm-100 flex items-center justify-center">
            <HelpCircle className="w-10 h-10 text-warm-500" />
          </div>
          <h3 className="font-display font-semibold text-xl text-warm-900 mb-2">
            问题不存在
          </h3>
          <p className="text-warm-600 mb-6">该问题可能已被删除或链接无效</p>
          <Link to="/qa" className="btn-primary inline-flex">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回问答列表
          </Link>
        </div>
      </Layout>
    );
  }

  const speciesTag = question.tags[0] || '其他';

  return (
    <Layout>
      <div className="space-y-6">
        <button
          onClick={() => navigate('/qa')}
          className="inline-flex items-center gap-2 text-warm-700 hover:text-primary-600 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          返回问答列表
        </button>

        <div className="card p-6 md:p-8">
          <div className="flex items-center gap-2 flex-wrap mb-4">
            <span className="tag-primary text-xs">{speciesTag}</span>
            {isResolved ? (
              <span className="tag bg-accent-100 text-accent-700 text-xs flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                已解决
              </span>
            ) : (
              <span className="tag bg-amber-100 text-amber-700 text-xs flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                待解决
              </span>
            )}
            {question.tags.slice(1).map((tag) => (
              <span key={tag} className="tag-warm text-xs">
                #{tag}
              </span>
            ))}
          </div>

          <h1 className="font-display font-bold text-2xl md:text-3xl text-warm-900 mb-4">
            {question.title}
          </h1>

          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-warm-100">
            {author?.avatar ? (
              <img
                src={author.avatar}
                alt={author.username}
                className="w-10 h-10 avatar"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold">
                {author?.username?.[0] || 'U'}
              </div>
            )}
            <div className="flex-1">
              <div className="font-medium text-warm-900">
                {author?.username || '匿名用户'}
              </div>
              <div className="text-sm text-warm-600 flex items-center gap-4 mt-0.5">
                <span>{formatDate(question.createdAt)}</span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {question.views} 浏览
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {question.answers} 回答
                </span>
              </div>
            </div>
          </div>

          <div className="text-warm-800 leading-relaxed whitespace-pre-wrap text-base">
            {question.content}
          </div>
        </div>

        <div className="card p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-xl text-warm-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary-500" />
              全部回答
              <span className="text-base font-normal text-warm-600">
                ({questionAnswers.length})
              </span>
            </h2>
          </div>

          {questionAnswers.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-warm-100 flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-warm-500" />
              </div>
              <p className="text-warm-600 mb-2">暂无回答</p>
              <p className="text-sm text-warm-500">快来抢沙发，分享你的经验吧～</p>
            </div>
          ) : (
            <div className="space-y-4">
              {questionAnswers.map((a) => (
                <AnswerCard
                  key={a.id}
                  answer={a}
                  isQuestionOwner={isQuestionOwner}
                  isAccepted={a.isAccepted}
                />
              ))}
            </div>
          )}
        </div>

        <div className="card p-6 md:p-8">
          <h3 className="font-display font-bold text-lg text-warm-900 mb-4 flex items-center gap-2">
            <Send className="w-5 h-5 text-primary-500" />
            写回答
          </h3>

          {currentUser ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                {currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.username}
                    className="w-10 h-10 avatar shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold shrink-0">
                    {currentUser.username?.[0] || 'U'}
                  </div>
                )}
                <div className="flex-1">
                  <textarea
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="分享你的经验和见解，帮助其他铲屎官..."
                    rows={5}
                    className="input resize-none"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={handleSubmitAnswer}
                  className="btn-primary"
                  disabled={!answerText.trim()}
                >
                  <Send className="w-4 h-4 mr-2" />
                  提交回答
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 bg-warm-50 rounded-xl">
              <p className="text-warm-600 mb-4">登录后即可回答问题</p>
              <button className="btn-primary">立即登录</button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
