## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (React + Vite)"
        A["页面组件 (Pages)"]
        B["通用组件 (Components)"]
        C["状态管理 (Zustand)"]
        D["路由 (React Router)"]
        E["样式 (Tailwind CSS)"]
    end
    subgraph "后端层 (Express + TypeScript)"
        F["路由控制器 (Controllers)"]
        G["业务逻辑 (Services)"]
        H["数据访问 (Repositories)"]
    end
    subgraph "数据层"
        I["SQLite 数据库"]
        J["文件存储 (本地)"]
    end
    subgraph "外部"
        K["Lucide 图标"]
    end
    A --> B
    A --> C
    A --> D
    B --> E
    F --> G
    G --> H
    H --> I
    F --> J
    A --> F
    B --> K
```

## 2. 技术说明
- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **路由管理**：react-router-dom@6
- **状态管理**：zustand@4
- **样式方案**：tailwindcss@3
- **后端框架**：Express@4 + TypeScript
- **数据库**：SQLite (better-sqlite3)
- **ORM**：无，手写 SQL 保持轻量
- **图标库**：lucide-react
- **初始化模板**：react-express-ts

## 3. 路由定义
| 路由 | 页面 | 用途 |
|------|------|------|
| /login | Login | 登录页 |
| /register | Register | 注册页 |
| / | Home | 首页信息流 |
| /square | Square | 动态广场 |
| /tags | Tags | 标签分类浏览 |
| /qa | QaList | 养宠问答列表 |
| /qa/:id | QaDetail | 问答详情 |
| /health | Health | 健康记录 |
| /city | City | 同城服务 |
| /pet/:id | PetProfile | 宠物档案 |
| /user/:id | UserProfile | 用户个人页 |
| /follow | Follow | 关注/粉丝 |

## 4. API 定义

```typescript
// 用户相关
interface User {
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

// 宠物档案
interface Pet {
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

// 动态内容
interface Post {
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

// 评论
interface Comment {
  id: number;
  postId: number;
  userId: number;
  content: string;
  createdAt: string;
}

// 问答
interface Question {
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

interface Answer {
  id: number;
  questionId: number;
  userId: number;
  content: string;
  isAccepted: boolean;
  likes: number;
  createdAt: string;
}

// 健康记录
interface HealthRecord {
  id: number;
  petId: number;
  type: 'weight' | 'vaccine' | 'deworm';
  value?: number;
  name?: string;
  date: string;
  nextDate?: string;
  note?: string;
}

// 同城场所
interface Place {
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

interface PlaceReview {
  id: number;
  placeId: number;
  userId: number;
  rating: number;
  content: string;
  createdAt: string;
}

// 关注关系
interface Follow {
  followerId: number;
  followingId: number;
}
```

## 5. 服务端架构图

```mermaid
graph LR
    A["API Routes"] --> B["Controllers"]
    B --> C["Services"]
    C --> D["Repositories"]
    D --> E["SQLite DB"]
```

## 6. 数据模型

### 6.1 ER图

```mermaid
erDiagram
    USER ||--o{ PET : "拥有"
    USER ||--o{ POST : "发布"
    USER ||--o{ COMMENT : "发表"
    USER ||--o{ QUESTION : "提问"
    USER ||--o{ ANSWER : "回答"
    USER ||--o{ PLACE : "提交"
    USER ||--o{ PLACE_REVIEW : "评价"
    USER ||--o{ FOLLOW : "关注"
    PET ||--o{ HEALTH_RECORD : "有"
    POST ||--o{ COMMENT : "有"
    POST }o--o{ TAG : "关联"
    QUESTION ||--o{ ANSWER : "有"
    PLACE ||--o{ PLACE_REVIEW : "有"
```
