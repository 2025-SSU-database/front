import { Team } from '@/types/team';

export const dummyTeams: Team[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440201",
    name: "프론트엔드팀",
    description: "React & Next.js 기반 UI/UX 개발",
    members: [
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: '김민준',
        email: 'minjun.kim@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=minjun',
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        name: '이서연',
        email: 'seoyeon.lee@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=seoyeon',
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440003',
        name: '박지훈',
        email: 'jihoon.park@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jihoon',
      },
    ],
    color: "#3B82F6"
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440202",
    name: "백엔드팀",
    description: "Node.js & PostgreSQL 기반 API 개발",
    members: [
      {
        id: '550e8400-e29b-41d4-a716-446655440004',
        name: '최수아',
        email: 'sua.choi@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sua',
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440005',
        name: '정예준',
        email: 'yejun.jung@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=yejun',
      },
    ],
    color: "#10B981"
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440203",
    name: "AI팀",
    description: "머신러닝 모델 개발 및 최적화",
    members: [
      {
        id: '550e8400-e29b-41d4-a716-446655440006',
        name: '강하은',
        email: 'haeun.kang@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=haeun',
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440007',
        name: '조민서',
        email: 'minseo.cho@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=minseo',
      },
    ],
    color: "#8B5CF6"
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440204",
    name: "플랫폼팀",
    description: "챗봇 인프라 및 통합 시스템 구축",
    members: [
      {
        id: '550e8400-e29b-41d4-a716-446655440008',
        name: '윤도현',
        email: 'dohyun.yoon@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=dohyun',
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440009',
        name: '임지우',
        email: 'jiwoo.lim@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jiwoo',
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440010',
        name: '한서준',
        email: 'seojun.han@example.com',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=seojun',
      },
    ],
    color: "#F59E0B"
  },
];
