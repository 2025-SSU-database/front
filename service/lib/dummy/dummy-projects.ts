import { Project } from '@/types/project';
import { dummyTeams } from './dummy-teams';

export const dummyProjects: Project[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440101",
    name: "E-Commerce 플랫폼 구축",
    description: "모바일 우선 전자상거래 플랫폼 개발 프로젝트",
    poId: dummyTeams[0].id,
    startDate: "2025-01-15T09:00:00Z",
    endDate: "2025-01-20T09:00:00Z",
    projectDocumentId: "550e8400-e29b-41d4-a716-446655440101",
    createdAt: "2025-01-15T09:00:00Z",
    updatedAt: "2025-01-20T14:30:00Z"
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440102",
    name: "AI 챗봇 서비스",
    description: "GPT 기반 고객 지원 챗봇 시스템 개발",
    poId: dummyTeams[2].id,
    startDate: "2025-02-01T09:00:00Z",
    endDate: "2025-02-05T09:00:00Z",
    projectDocumentId: "550e8400-e29b-41d4-a716-446655440102",
    createdAt: "2025-02-01T10:30:00Z",
    updatedAt: "2025-02-05T16:45:00Z"
  }
];
