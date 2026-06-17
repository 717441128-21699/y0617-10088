import { create } from 'zustand';
import {
  mockData,
} from '@/data/mock';
import type {
  User,
  Pet,
  Post,
  Comment,
  Question,
  Answer,
  HealthRecord,
  Place,
  PlaceReview,
  Follow,
  Like,
} from '@/shared/types';

interface AppState {
  currentUser: User | null;
  users: User[];
  pets: Pet[];
  posts: Post[];
  comments: Comment[];
  questions: Question[];
  answers: Answer[];
  healthRecords: HealthRecord[];
  places: Place[];
  placeReviews: PlaceReview[];
  follows: Follow[];
  likes: Like[];

  setCurrentUser: (userId: number | null) => void;
  createPost: (data: { userId: number; content: string; images?: string[]; petIds?: number[]; tags?: string[] }) => void;
  toggleLike: (targetId: number, targetType: 'post' | 'answer' | 'comment', userId: number) => void;
  addComment: (data: { postId: number; userId: number; content: string }) => void;
  followUser: (followerId: number, followingId: number) => void;
  createPet: (data: Omit<Pet, 'id' | 'createdAt'>) => void;
  addHealthRecord: (data: Omit<HealthRecord, 'id'>) => void;
  createQuestion: (data: Omit<Question, 'id' | 'createdAt' | 'views' | 'answers' | 'isResolved'>) => void;
  answerQuestion: (data: Omit<Answer, 'id' | 'createdAt' | 'likes' | 'isAccepted'>) => void;
  acceptAnswer: (questionId: number, answerId: number) => void;
  addPlaceReview: (data: Omit<PlaceReview, 'id' | 'createdAt'>) => void;
  createPlace: (data: Omit<Place, 'id' | 'rating'>) => void;
}

const generateId = <T extends { id: number }>(arr: T[]): number => {
  return arr.length > 0 ? Math.max(...arr.map((x) => x.id)) + 1 : 1;
};

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: mockData.users[0] || null,
  users: mockData.users,
  pets: mockData.pets,
  posts: mockData.posts,
  comments: mockData.comments,
  questions: mockData.questions,
  answers: mockData.answers,
  healthRecords: mockData.healthRecords,
  places: mockData.places,
  placeReviews: mockData.placeReviews,
  follows: mockData.follows,
  likes: mockData.likes,

  setCurrentUser: (userId) => {
    if (!userId) {
      set({ currentUser: null });
      return;
    }
    const user = get().users.find((u) => u.id === userId);
    set({ currentUser: user || null });
  },

  createPost: ({ userId, content, images = [], petIds = [], tags = [] }) => {
    const newPost: Post = {
      id: generateId(get().posts),
      userId,
      content,
      images,
      petIds,
      tags,
      createdAt: new Date().toISOString(),
      likes: 0,
      comments: 0,
      shares: 0,
    };
    set((state) => ({
      posts: [newPost, ...state.posts],
    }));
  },

  toggleLike: (targetId, targetType, userId) => {
    const state = get();
    const existingLike = state.likes.find(
      (l) => l.targetId === targetId && l.targetType === targetType && l.userId === userId
    );

    if (existingLike) {
      set((state) => ({
        likes: state.likes.filter((l) => l.id !== existingLike.id),
        posts:
          targetType === 'post'
            ? state.posts.map((p) =>
                p.id === targetId ? { ...p, likes: Math.max(0, p.likes - 1) } : p
              )
            : state.posts,
        answers:
          targetType === 'answer'
            ? state.answers.map((a) =>
                a.id === targetId ? { ...a, likes: Math.max(0, a.likes - 1) } : a
              )
            : state.answers,
      }));
    } else {
      const newLike: Like = {
        id: generateId(state.likes),
        userId,
        targetId,
        targetType,
        createdAt: new Date().toISOString(),
      };
      set((state) => ({
        likes: [...state.likes, newLike],
        posts:
          targetType === 'post'
            ? state.posts.map((p) =>
                p.id === targetId ? { ...p, likes: p.likes + 1 } : p
              )
            : state.posts,
        answers:
          targetType === 'answer'
            ? state.answers.map((a) =>
                a.id === targetId ? { ...a, likes: a.likes + 1 } : a
              )
            : state.answers,
      }));
    }
  },

  addComment: ({ postId, userId, content }) => {
    const newComment: Comment = {
      id: generateId(get().comments),
      postId,
      userId,
      content,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      comments: [...state.comments, newComment],
      posts: state.posts.map((p) =>
        p.id === postId ? { ...p, comments: p.comments + 1 } : p
      ),
    }));
  },

  followUser: (followerId, followingId) => {
    const state = get();
    const existingFollow = state.follows.find(
      (f) => f.followerId === followerId && f.followingId === followingId
    );

    if (existingFollow) {
      set((state) => ({
        follows: state.follows.filter(
          (f) => !(f.followerId === followerId && f.followingId === followingId)
        ),
      }));
    } else {
      const newFollow: Follow = {
        followerId,
        followingId,
      };
      set((state) => ({
        follows: [...state.follows, newFollow],
      }));
    }
  },

  createPet: (data) => {
    const newPet: Pet = {
      ...data,
      id: generateId(get().pets),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      pets: [...state.pets, newPet],
    }));
  },

  addHealthRecord: (data) => {
    const newRecord: HealthRecord = {
      ...data,
      id: generateId(get().healthRecords),
    };
    set((state) => ({
      healthRecords: [...state.healthRecords, newRecord],
    }));
  },

  createQuestion: ({ userId, title, content, tags, species }) => {
    const newQuestion: Question = {
      id: generateId(get().questions),
      userId,
      title,
      content,
      tags,
      species,
      createdAt: new Date().toISOString(),
      views: 0,
      answers: 0,
      isResolved: false,
    };
    set((state) => ({
      questions: [newQuestion, ...state.questions],
    }));
  },

  answerQuestion: ({ questionId, userId, content }) => {
    const newAnswer: Answer = {
      id: generateId(get().answers),
      questionId,
      userId,
      content,
      createdAt: new Date().toISOString(),
      likes: 0,
      isAccepted: false,
    };
    set((state) => ({
      answers: [...state.answers, newAnswer],
      questions: state.questions.map((q) =>
        q.id === questionId ? { ...q, answers: q.answers + 1 } : q
      ),
    }));
  },

  acceptAnswer: (questionId, answerId) => {
    set((state) => ({
      questions: state.questions.map((q) =>
        q.id === questionId ? { ...q, acceptedAnswerId: answerId, isResolved: true } : q
      ),
      answers: state.answers.map((a) => {
        if (a.questionId !== questionId) return a;
        return { ...a, isAccepted: a.id === answerId };
      }),
    }));
  },

  addPlaceReview: ({ placeId, userId, rating, content }) => {
    const newReview: PlaceReview = {
      id: generateId(get().placeReviews),
      placeId,
      userId,
      rating,
      content,
      createdAt: new Date().toISOString(),
    };
    const state = get();
    const placeReviews = [...state.placeReviews, newReview];
    const placeReviewList = placeReviews.filter((r) => r.placeId === placeId);
    const avgRating =
      placeReviewList.reduce((sum, r) => sum + r.rating, 0) / placeReviewList.length;

    set((state) => ({
      placeReviews,
      places: state.places.map((p) =>
        p.id === placeId
          ? {
              ...p,
              rating: Math.round(avgRating * 10) / 10,
            }
          : p
      ),
    }));
  },

  createPlace: (data) => {
    const newPlace: Place = {
      ...data,
      id: generateId(get().places),
      rating: 0,
    };
    set((state) => ({
      places: [...state.places, newPlace],
    }));
  },
}));
