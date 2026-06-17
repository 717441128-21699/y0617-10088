export interface User {
  id: number;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  points: number;
  isVet: boolean;
  vetCertificate?: string;
  createdAt: string;
}

export interface Pet {
  id: number;
  userId: number;
  name: string;
  species: 'cat' | 'dog' | 'bird' | 'reptile' | 'other';
  breed: string;
  gender: 'male' | 'female';
  birthday: string;
  avatar: string;
  photos: string[];
  createdAt: string;
}

export interface Post {
  id: number;
  userId: number;
  content: string;
  images: string[];
  petIds: number[];
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
}

export interface Comment {
  id: number;
  postId: number;
  userId: number;
  content: string;
  createdAt: string;
}

export interface Question {
  id: number;
  userId: number;
  title: string;
  content: string;
  tags: string[];
  species?: string;
  answers: number;
  views: number;
  isResolved: boolean;
  acceptedAnswerId?: number;
  createdAt: string;
}

export interface Answer {
  id: number;
  questionId: number;
  userId: number;
  content: string;
  isAccepted: boolean;
  likes: number;
  createdAt: string;
}

export interface HealthRecord {
  id: number;
  petId: number;
  type: 'weight' | 'vaccine' | 'deworm';
  value?: number;
  name?: string;
  date: string;
  nextDate?: string;
  note?: string;
}

export interface Place {
  id: number;
  userId: number;
  name: string;
  type: 'boarding' | 'hospital' | 'friendly';
  address: string;
  city: string;
  phone: string;
  rating: number;
  images: string[];
  description: string;
}

export interface PlaceReview {
  id: number;
  placeId: number;
  userId: number;
  rating: number;
  content: string;
  createdAt: string;
}

export interface Follow {
  followerId: number;
  followingId: number;
}

export interface Like {
  id: number;
  userId: number;
  targetType: 'post' | 'comment' | 'answer';
  targetId: number;
  createdAt: string;
}
