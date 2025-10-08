import { Task, TaskStatusType, PriorityType } from '@/types/task';
import { dummyTeams } from './dummy-teams';

export const dummyTasks: Task[] = [
  // 프론트엔드팀 태스크 (10개 이상)
  {
    id: "550e8400-e29b-41d4-a716-446655440301",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "랜딩 페이지 UI 개선",
    status: TaskStatusType.DONE,
    priority: PriorityType.HIGH,
    description: "메인 랜딩 페이지 디자인 시스템 적용 및 반응형 레이아웃 구현",
    assignee: dummyTeams[0].members[0], // 김민준
    stardDate: "2025-09-15",
    endDate: "2025-09-25",
    createdAt: "2025-09-15T09:00:00Z",
    updatedAt: "2025-09-25T18:30:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440302",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "대시보드 차트 컴포넌트 개발",
    status: TaskStatusType.IN_PROGRESS,
    priority: PriorityType.HIGH,
    description: "Recharts 라이브러리를 활용한 대시보드 데이터 시각화",
    assignee: dummyTeams[0].members[1], // 이서연
    stardDate: "2025-10-01",
    endDate: "2025-10-15",
    createdAt: "2025-10-01T10:00:00Z",
    updatedAt: "2025-10-08T16:20:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440303",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "프로젝트 상세 페이지 구현",
    status: TaskStatusType.IN_PROGRESS,
    priority: PriorityType.MEDIUM,
    description: "프로젝트 정보 표시 및 편집 기능 구현",
    assignee: dummyTeams[0].members[2], // 박지훈
    stardDate: "2025-10-05",
    endDate: "2025-10-18",
    createdAt: "2025-10-05T09:30:00Z",
    updatedAt: "2025-10-09T11:15:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440304",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "다크모드 테마 적용",
    status: TaskStatusType.TODO,
    priority: PriorityType.LOW,
    description: "전체 애플리케이션에 다크모드 지원 추가",
    assignee: dummyTeams[0].members[0], // 김민준
    stardDate: "2025-10-12",
    endDate: "2025-10-20",
    createdAt: "2025-10-07T14:00:00Z",
    updatedAt: "2025-10-07T14:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440305",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "팀 멤버 관리 UI 개발",
    status: TaskStatusType.DONE,
    priority: PriorityType.MEDIUM,
    description: "팀 멤버 추가/삭제/수정 인터페이스 구현",
    assignee: dummyTeams[0].members[1], // 이서연
    stardDate: "2025-09-20",
    endDate: "2025-09-30",
    createdAt: "2025-09-20T08:00:00Z",
    updatedAt: "2025-09-30T17:45:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440306",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "태스크 드래그 앤 드롭 기능",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "칸반 보드 형식의 태스크 관리 기능 구현",
    assignee: dummyTeams[0].members[2], // 박지훈
    stardDate: "2025-10-15",
    endDate: "2025-10-25",
    createdAt: "2025-10-08T10:30:00Z",
    updatedAt: "2025-10-08T10:30:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440307",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "알림 시스템 UI 구현",
    status: TaskStatusType.TODO,
    priority: PriorityType.LOW,
    description: "실시간 알림 토스트 및 알림 센터 개발",
    assignee: dummyTeams[0].members[0], // 김민준
    stardDate: "2025-10-20",
    endDate: "2025-10-28",
    createdAt: "2025-10-08T15:00:00Z",
    updatedAt: "2025-10-08T15:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440308",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "프로필 설정 페이지 개선",
    status: TaskStatusType.DONE,
    priority: PriorityType.LOW,
    description: "사용자 프로필 편집 및 아바타 업로드 기능",
    assignee: dummyTeams[0].members[1], // 이서연
    stardDate: "2025-09-25",
    endDate: "2025-10-05",
    createdAt: "2025-09-25T09:00:00Z",
    updatedAt: "2025-10-05T16:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440309",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "검색 기능 고도화",
    status: TaskStatusType.IN_PROGRESS,
    priority: PriorityType.HIGH,
    description: "전역 검색 및 필터링 기능 구현",
    assignee: dummyTeams[0].members[2], // 박지훈
    stardDate: "2025-10-08",
    endDate: "2025-10-18",
    createdAt: "2025-10-08T08:00:00Z",
    updatedAt: "2025-10-09T10:30:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440310",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "모바일 반응형 최적화",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "모바일 디바이스 대응 레이아웃 개선",
    assignee: dummyTeams[0].members[0], // 김민준
    stardDate: "2025-10-22",
    endDate: "2025-11-05",
    createdAt: "2025-10-08T11:00:00Z",
    updatedAt: "2025-10-08T11:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440311",
    teamID: "550e8400-e29b-41d4-a716-446655440201", // 프론트엔드팀
    title: "성능 최적화 및 코드 스플리팅",
    status: TaskStatusType.TODO,
    priority: PriorityType.HIGH,
    description: "번들 사이즈 최적화 및 lazy loading 적용",
    assignee: dummyTeams[0].members[1], // 이서연
    stardDate: "2025-10-25",
    endDate: "2025-11-10",
    createdAt: "2025-10-09T09:00:00Z",
    updatedAt: "2025-10-09T09:00:00Z",
  },

  // 백엔드팀 태스크 (10개 이상)
  {
    id: "550e8400-e29b-41d4-a716-446655440401",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "사용자 인증 API 구현",
    status: TaskStatusType.DONE,
    priority: PriorityType.HIGH,
    description: "JWT 기반 로그인/회원가입 API 개발",
    assignee: dummyTeams[1].members[0], // 최수아
    stardDate: "2025-09-10",
    endDate: "2025-09-22",
    createdAt: "2025-09-10T09:00:00Z",
    updatedAt: "2025-09-22T17:30:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440402",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "프로젝트 CRUD API 개발",
    status: TaskStatusType.DONE,
    priority: PriorityType.HIGH,
    description: "프로젝트 생성/조회/수정/삭제 엔드포인트 구현",
    assignee: dummyTeams[1].members[1], // 정예준
    stardDate: "2025-09-23",
    endDate: "2025-10-05",
    createdAt: "2025-09-23T10:00:00Z",
    updatedAt: "2025-10-05T18:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440403",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "태스크 관리 API 개발",
    status: TaskStatusType.IN_PROGRESS,
    priority: PriorityType.HIGH,
    description: "태스크 CRUD 및 상태 관리 API 구현",
    assignee: dummyTeams[1].members[0], // 최수아
    stardDate: "2025-10-06",
    endDate: "2025-10-16",
    createdAt: "2025-10-06T09:30:00Z",
    updatedAt: "2025-10-09T14:20:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440404",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "팀 관리 API 구현",
    status: TaskStatusType.IN_PROGRESS,
    priority: PriorityType.MEDIUM,
    description: "팀 생성 및 멤버 관리 API 개발",
    assignee: dummyTeams[1].members[1], // 정예준
    stardDate: "2025-10-08",
    endDate: "2025-10-18",
    createdAt: "2025-10-08T08:00:00Z",
    updatedAt: "2025-10-09T11:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440405",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "데이터베이스 스키마 최적화",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "인덱스 추가 및 쿼리 성능 개선",
    assignee: dummyTeams[1].members[0], // 최수아
    stardDate: "2025-10-15",
    endDate: "2025-10-22",
    createdAt: "2025-10-09T10:00:00Z",
    updatedAt: "2025-10-09T10:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440406",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "파일 업로드 API 구현",
    status: TaskStatusType.TODO,
    priority: PriorityType.LOW,
    description: "S3 연동 파일 업로드/다운로드 기능",
    assignee: dummyTeams[1].members[1], // 정예준
    stardDate: "2025-10-20",
    endDate: "2025-10-28",
    createdAt: "2025-10-09T11:30:00Z",
    updatedAt: "2025-10-09T11:30:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440407",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "실시간 알림 시스템 구축",
    status: TaskStatusType.TODO,
    priority: PriorityType.HIGH,
    description: "WebSocket 기반 실시간 알림 서버 구현",
    assignee: dummyTeams[1].members[0], // 최수아
    stardDate: "2025-10-18",
    endDate: "2025-11-01",
    createdAt: "2025-10-09T12:00:00Z",
    updatedAt: "2025-10-09T12:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440408",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "API 문서 자동화",
    status: TaskStatusType.DONE,
    priority: PriorityType.LOW,
    description: "Swagger를 통한 API 문서 자동 생성",
    assignee: dummyTeams[1].members[1], // 정예준
    stardDate: "2025-09-28",
    endDate: "2025-10-06",
    createdAt: "2025-09-28T09:00:00Z",
    updatedAt: "2025-10-06T16:30:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440409",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "권한 관리 시스템 구현",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "RBAC 기반 역할 및 권한 관리",
    assignee: dummyTeams[1].members[0], // 최수아
    stardDate: "2025-10-22",
    endDate: "2025-11-05",
    createdAt: "2025-10-09T13:00:00Z",
    updatedAt: "2025-10-09T13:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440410",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "통계 데이터 API 개발",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "대시보드용 통계 및 분석 데이터 제공 API",
    assignee: dummyTeams[1].members[1], // 정예준
    stardDate: "2025-10-25",
    endDate: "2025-11-08",
    createdAt: "2025-10-09T14:00:00Z",
    updatedAt: "2025-10-09T14:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440411",
    teamID: "550e8400-e29b-41d4-a716-446655440202", // 백엔드팀
    title: "로깅 및 모니터링 시스템",
    status: TaskStatusType.TODO,
    priority: PriorityType.LOW,
    description: "Winston 및 ElasticSearch 기반 로그 수집",
    assignee: dummyTeams[1].members[0], // 최수아
    stardDate: "2025-11-01",
    endDate: "2025-11-15",
    createdAt: "2025-10-09T15:00:00Z",
    updatedAt: "2025-10-09T15:00:00Z",
  },

  // AI팀 태스크 (10개 이상)
  {
    id: "550e8400-e29b-41d4-a716-446655440501",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "챗봇 NLU 모델 학습",
    status: TaskStatusType.DONE,
    priority: PriorityType.HIGH,
    description: "자연어 이해 모델 데이터 수집 및 학습",
    assignee: dummyTeams[2].members[0], // 강하은
    stardDate: "2025-09-01",
    endDate: "2025-09-20",
    createdAt: "2025-09-01T09:00:00Z",
    updatedAt: "2025-09-20T18:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440502",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "감정 분석 모델 개발",
    status: TaskStatusType.DONE,
    priority: PriorityType.MEDIUM,
    description: "사용자 메시지 감정 분석 AI 모델 구현",
    assignee: dummyTeams[2].members[1], // 조민서
    stardDate: "2025-09-15",
    endDate: "2025-10-02",
    createdAt: "2025-09-15T10:00:00Z",
    updatedAt: "2025-10-02T17:30:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440503",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "대화 컨텍스트 관리 시스템",
    status: TaskStatusType.IN_PROGRESS,
    priority: PriorityType.HIGH,
    description: "대화 히스토리 기반 컨텍스트 유지 시스템",
    assignee: dummyTeams[2].members[0], // 강하은
    stardDate: "2025-10-03",
    endDate: "2025-10-17",
    createdAt: "2025-10-03T09:00:00Z",
    updatedAt: "2025-10-09T13:45:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440504",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "의도 분류 모델 개선",
    status: TaskStatusType.IN_PROGRESS,
    priority: PriorityType.HIGH,
    description: "사용자 의도 분류 정확도 향상",
    assignee: dummyTeams[2].members[1], // 조민서
    stardDate: "2025-10-05",
    endDate: "2025-10-19",
    createdAt: "2025-10-05T08:30:00Z",
    updatedAt: "2025-10-09T15:20:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440505",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "개체명 인식(NER) 모델 구축",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "도메인 특화 개체명 인식 시스템 개발",
    assignee: dummyTeams[2].members[0], // 강하은
    stardDate: "2025-10-20",
    endDate: "2025-11-05",
    createdAt: "2025-10-09T10:00:00Z",
    updatedAt: "2025-10-09T10:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440506",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "FAQ 자동 답변 시스템",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "유사도 기반 FAQ 매칭 시스템 구현",
    assignee: dummyTeams[2].members[1], // 조민서
    stardDate: "2025-10-18",
    endDate: "2025-11-01",
    createdAt: "2025-10-09T11:00:00Z",
    updatedAt: "2025-10-09T11:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440507",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "대화 품질 평가 시스템",
    status: TaskStatusType.TODO,
    priority: PriorityType.LOW,
    description: "챗봇 응답 품질 자동 평가 메트릭 구축",
    assignee: dummyTeams[2].members[0], // 강하은
    stardDate: "2025-10-25",
    endDate: "2025-11-10",
    createdAt: "2025-10-09T12:00:00Z",
    updatedAt: "2025-10-09T12:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440508",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "다국어 지원 모델 학습",
    status: TaskStatusType.TODO,
    priority: PriorityType.LOW,
    description: "영어, 중국어, 일본어 지원 모델 개발",
    assignee: dummyTeams[2].members[1], // 조민서
    stardDate: "2025-11-01",
    endDate: "2025-11-20",
    createdAt: "2025-10-09T13:00:00Z",
    updatedAt: "2025-10-09T13:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440509",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "모델 성능 모니터링 대시보드",
    status: TaskStatusType.DONE,
    priority: PriorityType.MEDIUM,
    description: "ML 모델 성능 추적 및 시각화 도구",
    assignee: dummyTeams[2].members[0], // 강하은
    stardDate: "2025-09-25",
    endDate: "2025-10-08",
    createdAt: "2025-09-25T09:00:00Z",
    updatedAt: "2025-10-08T17:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440510",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "A/B 테스트 프레임워크 구축",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "모델 버전 간 성능 비교 테스트 시스템",
    assignee: dummyTeams[2].members[1], // 조민서
    stardDate: "2025-10-28",
    endDate: "2025-11-12",
    createdAt: "2025-10-09T14:00:00Z",
    updatedAt: "2025-10-09T14:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440511",
    teamID: "550e8400-e29b-41d4-a716-446655440203", // AI팀
    title: "지식 그래프 통합",
    status: TaskStatusType.TODO,
    priority: PriorityType.HIGH,
    description: "지식 베이스 기반 응답 생성 시스템",
    assignee: dummyTeams[2].members[0], // 강하은
    stardDate: "2025-11-05",
    endDate: "2025-11-25",
    createdAt: "2025-10-09T15:00:00Z",
    updatedAt: "2025-10-09T15:00:00Z",
  },

  // 플랫폼팀 태스크 (10개 이상)
  {
    id: "550e8400-e29b-41d4-a716-446655440601",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "Docker 컨테이너화",
    status: TaskStatusType.DONE,
    priority: PriorityType.HIGH,
    description: "전체 서비스 Docker 이미지 구축",
    assignee: dummyTeams[3].members[0], // 윤도현
    stardDate: "2025-09-05",
    endDate: "2025-09-18",
    createdAt: "2025-09-05T09:00:00Z",
    updatedAt: "2025-09-18T18:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440602",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "Kubernetes 클러스터 구축",
    status: TaskStatusType.DONE,
    priority: PriorityType.HIGH,
    description: "k8s 클러스터 설정 및 배포 파이프라인 구성",
    assignee: dummyTeams[3].members[1], // 임지우
    stardDate: "2025-09-19",
    endDate: "2025-10-03",
    createdAt: "2025-09-19T10:00:00Z",
    updatedAt: "2025-10-03T17:30:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440603",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "CI/CD 파이프라인 구축",
    status: TaskStatusType.IN_PROGRESS,
    priority: PriorityType.HIGH,
    description: "GitHub Actions 기반 자동 배포 시스템",
    assignee: dummyTeams[3].members[2], // 한서준
    stardDate: "2025-10-04",
    endDate: "2025-10-15",
    createdAt: "2025-10-04T09:00:00Z",
    updatedAt: "2025-10-09T16:30:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440604",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "모니터링 시스템 구축",
    status: TaskStatusType.IN_PROGRESS,
    priority: PriorityType.MEDIUM,
    description: "Prometheus + Grafana 모니터링 설정",
    assignee: dummyTeams[3].members[0], // 윤도현
    stardDate: "2025-10-06",
    endDate: "2025-10-18",
    createdAt: "2025-10-06T08:30:00Z",
    updatedAt: "2025-10-09T14:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440605",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "로드 밸런서 설정",
    status: TaskStatusType.TODO,
    priority: PriorityType.HIGH,
    description: "NGINX 기반 로드 밸런싱 구성",
    assignee: dummyTeams[3].members[1], // 임지우
    stardDate: "2025-10-16",
    endDate: "2025-10-25",
    createdAt: "2025-10-09T10:00:00Z",
    updatedAt: "2025-10-09T10:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440606",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "데이터베이스 백업 자동화",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "정기 백업 및 복구 프로세스 자동화",
    assignee: dummyTeams[3].members[2], // 한서준
    stardDate: "2025-10-18",
    endDate: "2025-10-28",
    createdAt: "2025-10-09T11:00:00Z",
    updatedAt: "2025-10-09T11:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440607",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "보안 취약점 스캔 시스템",
    status: TaskStatusType.TODO,
    priority: PriorityType.HIGH,
    description: "자동화된 보안 취약점 검사 도구 도입",
    assignee: dummyTeams[3].members[0], // 윤도현
    stardDate: "2025-10-20",
    endDate: "2025-11-02",
    createdAt: "2025-10-09T12:00:00Z",
    updatedAt: "2025-10-09T12:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440608",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "SSL 인증서 자동 갱신",
    status: TaskStatusType.DONE,
    priority: PriorityType.MEDIUM,
    description: "Let's Encrypt 자동 갱신 시스템 구축",
    assignee: dummyTeams[3].members[1], // 임지우
    stardDate: "2025-09-28",
    endDate: "2025-10-05",
    createdAt: "2025-09-28T09:00:00Z",
    updatedAt: "2025-10-05T16:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440609",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "로그 수집 파이프라인",
    status: TaskStatusType.TODO,
    priority: PriorityType.LOW,
    description: "ELK 스택 기반 중앙화된 로그 관리",
    assignee: dummyTeams[3].members[2], // 한서준
    stardDate: "2025-10-25",
    endDate: "2025-11-08",
    createdAt: "2025-10-09T13:00:00Z",
    updatedAt: "2025-10-09T13:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440610",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "재해 복구(DR) 계획 수립",
    status: TaskStatusType.TODO,
    priority: PriorityType.MEDIUM,
    description: "재해 상황 대비 복구 프로세스 구축",
    assignee: dummyTeams[3].members[0], // 윤도현
    stardDate: "2025-11-01",
    endDate: "2025-11-15",
    createdAt: "2025-10-09T14:00:00Z",
    updatedAt: "2025-10-09T14:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440611",
    teamID: "550e8400-e29b-41d4-a716-446655440204", // 플랫폼팀
    title: "오토스케일링 정책 설정",
    status: TaskStatusType.TODO,
    priority: PriorityType.HIGH,
    description: "트래픽 기반 자동 스케일링 구성",
    assignee: dummyTeams[3].members[1], // 임지우
    stardDate: "2025-10-28",
    endDate: "2025-11-10",
    createdAt: "2025-10-09T15:00:00Z",
    updatedAt: "2025-10-09T15:00:00Z",
  },
];
