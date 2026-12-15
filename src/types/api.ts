export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  adminId: string;
  email: string;
  name: string;
  accessToken: string;
  refreshToken: string;
}

export interface AdminPageResponse<T> {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  content: T[];
}

export interface DashboardSummary {
  totalUsers: number;
  adminUsers: number;
  totalGroupRooms: number;
  activeGroupRooms: number;
  deleteScheduledGroupRooms: number;
  totalDiaries: number;
  totalSchedules: number;
  totalComments: number;
  totalTodos: number;
  totalNotifications: number;
}

export type Role = "USER" | "ADMIN";

export interface AdminUser {
  userId: string;
  email: string | null;
  name: string;
  profileImage: string | null;
  socialProvider: string;
  role: Role;
  restricted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminGroupRoom {
  groupRoomId: number;
  name: string;
  thumbnailImage: string | null;
  maxMembers: number;
  ownerId: string;
  ownerName: string;
  lastActivityAt: string;
  deleteScheduledAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type GroupRoomAction = "RECOVER" | "SCHEDULE_DELETE" | "HARD_DELETE";

export interface AdminDiary {
  diaryId: number;
  groupRoomId: number;
  groupRoomName: string;
  createdBy: string;
  authorName: string;
  title: string;
  content: string;
  date: string;
  weather: number;
  mood: number;
  /** 정렬 순 이미지 URL 목록. 구버전 서버 응답 대비 optional 로 둔다. */
  imageUrls?: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSchedule {
  scheduleId: number;
  groupRoomId: number;
  groupRoomName: string;
  createdBy: string;
  authorName: string;
  title: string;
  color: string;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  allDay: boolean;
  participantCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTableInfo {
  tableName: string;
  tableComment: string | null;
  approxRowCount: number | null;
}

export interface AdminColumnInfo {
  columnName: string;
  dataType: string;
  columnType: string;
  nullable: boolean;
  defaultValue: string | null;
  columnKey: string | null;
  comment: string | null;
  ordinalPosition: number;
}

export interface AdminTableRows {
  tableName: string;
  columns: string[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  rows: Array<Record<string, unknown>>;
  /** 서버가 마스킹한 컬럼(개인정보·비밀값). 원문은 PII 열람 API(DB_ROW)로만. */
  maskedColumns?: string[];
}

export interface AdminWriteResult {
  affected: number;
}

export interface AdminUpsertRowRequest {
  values: Record<string, string | null>;
}

export type UserActionType =
  | "LOGIN"
  | "SIGNUP"
  | "LOGOUT"
  | "CREATE_DIARY"
  | "DELETE_DIARY"
  | "CREATE_SCHEDULE"
  | "DELETE_SCHEDULE"
  | "CREATE_COMMENT"
  | "CREATE_GROUP_ROOM"
  | "JOIN_GROUP_ROOM"
  | "LEAVE_GROUP_ROOM"
  | "TRANSFER_OWNER"
  | "CREATE_TODO"
  | "OTHER";

export interface UserActionLog {
  logId: number;
  actorId: string | null;
  action: UserActionType;
  targetType: string | null;
  targetId: string | null;
  detail: string | null;
  createdAt: string;
}

export type AnnouncementTarget = "ALL" | "USER_IDS";

export interface SendAnnouncementRequest {
  title: string;
  body: string;
  target: AnnouncementTarget;
  userIds?: string[];
}

export interface SendAnnouncementResponse {
  recipientCount: number;
}

export interface AdminAnnouncement {
  announcementId: number;
  title: string;
  body: string;
  targetType: AnnouncementTarget;
  recipientCount: number;
  createdAt: string;
}

// ── Character (Mochi) admin ──

export type CharacterStage =
  | "EGG"
  | "SPROUT"
  | "BLOOM"
  | "BLOSSOM"
  | "GLOW"
  | "MASTER";

export interface AdminCharacter {
  characterId: number;
  groupRoomId: number;
  groupRoomName: string;
  ownerName: string;
  groupRoomDeletedAt: string | null;
  stage: CharacterStage;
  stageDisplayName: string;
  level: number;
  exp: number;
  expForNextLevel: number;
  coin: number;
  maxLevelReached: boolean;
  dikoUnlocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUpdateCharacterRequest {
  level?: number;
  exp?: number;
  coin?: number;
  dikoUnlocked?: boolean;
}

// ── Nickname Exhibit (역대 별명 전시관) ──

export interface AdminNicknameExhibit {
  id: number;
  nickname: string;
  imageUrl: string | null;
  history: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNicknameExhibitRequest {
  nickname: string;
  imageUrl?: string | null;
  history: string;
  sortOrder?: number;
}

export interface UpdateNicknameExhibitRequest {
  nickname?: string;
  imageUrl?: string | null;
  history?: string;
  sortOrder?: number;
}

export interface AdminExhibitAccess {
  userId: string;
  name: string;
  email: string | null;
  profileImage: string | null;
  grantedAt: string;
}

export interface UploadImageResponse {
  id: number;
  url: string;
  width: number;
  height: number;
}

// ── Title (칭호) ──

export interface TitleCatalogItem {
  code: string;
  name: string;
  description: string;
  category: string;
  accentColor: string;
  iconKey: string;
  conditionType: string;
  conditionValue: string | null;
  sortOrder: number;
}

export interface AdminUserTitle {
  code: string;
  name: string;
  category: string;
  accentColor: string;
  groupRoomName: string | null;
  earnedAt: string;
}

// ── App Config (대공지 · 피드백 · 점검 모드) ──

export interface AppConfig {
  noticeEnabled: boolean;
  noticeMessage: string;
  feedbackEnabled: boolean;
  feedbackUrl: string;
  /** 서버 점검(업데이트) 모드 — 켜면 앱이 로그인 여부와 무관하게 전 기능 차단 */
  maintenanceEnabled: boolean;
  /** 점검 안내 문구(빈 값 = 앱 기본 문구) */
  maintenanceMessage: string;
  /** 시즌 디자인 코드 — 앱 전체 색·장식이 바뀐다 (서버 v2.8.0+) */
  seasonTheme?: SeasonThemeCode;
}

/** 시즌 디자인. 서버 SeasonTheme · 앱 Season enum 과 같은 코드. 새 시즌은 세 곳에 함께 추가. */
// swatch 는 미리보기용 — 앱 lib/theme/season.dart 의 SeasonPalette(primary · 히어로 그라데이션) 색.
export const SEASON_THEMES = [
  {
    code: "NONE",
    label: "기본",
    emoji: "🌸",
    desc: "코랄 기본 디자인 · 활짝 모찌 로고 (앱 2.6.2+)",
    swatch: ["#FF9A76", "#FF6B6B", "#F9527F"],
  },
  {
    code: "CHRISTMAS",
    label: "크리스마스",
    emoji: "🎄",
    desc: "베리 레드 · 전나무 그린, 눈 · 전구 · 산타 모자 · D-day",
    swatch: ["#E4616A", "#C53347", "#1F5240"],
  },
] as const;
export type SeasonThemeCode = (typeof SEASON_THEMES)[number]["code"];

// ── Report (신고 관리) ──
export type ReportStatus = "PENDING" | "RESOLVED" | "DISMISSED";
export type ReportTargetType = "DIARY" | "COMMENT" | "SCHEDULE" | "USER";
export type ReportReason =
  | "SPAM"
  | "ABUSE"
  | "SEXUAL"
  | "VIOLENCE"
  | "PRIVACY"
  | "ETC";

/** 신고된 콘텐츠 원본 스냅샷 — 검토용. 종류별로 채워지는 필드가 다르다. */
export interface AdminReportTargetContent {
  available: boolean;
  title: string | null;
  text: string | null;
  images: string[];
  authorName: string | null;
  createdAt: string | null;
}

export interface AdminReport {
  reportId: number;
  reporterId: string;
  reporterName: string;
  targetType: ReportTargetType;
  targetId: string;
  reportedUserId: string | null;
  reportedUserName: string | null;
  reportedUserRestricted: boolean | null;
  groupRoomId: number | null;
  reason: ReportReason;
  detail: string | null;
  status: ReportStatus;
  createdAt: string;
  reviewedAt: string | null;
  targetContent: AdminReportTargetContent;
}

export type InquiryStatus = "PENDING" | "ANSWERED";

export interface AdminInquiry {
  inquiryId: number;
  userId: string;
  userName: string;
  content: string;
  status: InquiryStatus;
  answer: string | null;
  createdAt: string;
  answeredAt: string | null;
}

// ── Feedback (앱 자체 피드백 폼) ──

export type FeedbackQuestionType =
  | "SECTION"
  | "SHORT_TEXT"
  | "PARAGRAPH"
  | "SINGLE_CHOICE"
  | "SCALE"
  | "GRID";

export interface AdminFeedbackQuestion {
  id: number;
  order: number;
  type: FeedbackQuestionType;
  title: string;
  description: string | null;
  required: boolean;
  /** 유형별 옵션 JSON 문자열 (SINGLE_CHOICE=["a"], SCALE={min,max}, GRID={rows,cols}) */
  options: string | null;
  active: boolean;
}

/** 문항 저장(전체 교체) 요청의 개별 항목. */
export interface FeedbackQuestionItem {
  type: FeedbackQuestionType;
  title: string;
  description: string | null;
  required: boolean;
  options: string | null;
  active: boolean;
}

export interface AdminFeedbackAnswer {
  questionId: number | null;
  title: string;
  type: string;
  answer: string;
}

export interface AdminFeedbackSubmission {
  submissionId: number;
  userId: string | null;
  userName: string | null;
  answers: AdminFeedbackAnswer[];
  createdAt: string;
}

// ── Deletion request (계정/데이터 삭제 요청) ──

export type DeletionRequestType = "ACCOUNT" | "DATA";
export type DeletionRequestStatus = "PENDING" | "DONE";

export interface AdminDeletionRequest {
  id: number;
  type: DeletionRequestType;
  email: string;
  groupRoomName: string | null;
  content: string | null;
  status: DeletionRequestStatus;
  createdAt: string;
  handledAt: string | null;
}


// ── Event (시즌 이벤트: 경험치 배수 · 코인 전체 지급) ──

export interface ExpEvent {
  /** 어드민이 설정한 스위치 */
  enabled: boolean;
  /** 지금 실제로 배수가 먹는 중인지 (enabled && 기간 안 && 배수>1) */
  active: boolean;
  /** 앱 배너 문구 */
  title: string;
  multiplier: number;
  /** 현재 적용 중인 배수 — 비활성이면 1.0 */
  appliedMultiplier: number;
  /** naive LocalDateTime (KST). null = 제한 없음 */
  startAt: string | null;
  endAt: string | null;
}

export interface UpdateExpEventRequest {
  enabled: boolean;
  title: string;
  multiplier: number;
  startAt: string | null;
  endAt: string | null;
}

export interface CoinGrant {
  coinGrantId: number;
  /** 그룹(모찌) 1개당 지급한 코인 */
  amount: number;
  reason: string;
  targetCount: number;
  notified: boolean;
  grantedBy: string;
  createdAt: string;
}

export interface GrantCoinRequest {
  amount: number;
  reason: string;
  notify: boolean;
  notificationTitle?: string;
  notificationBody?: string;
}

// ── PII (개인정보 원문 열람) ──

/**
 * 어드민 응답의 이름·이메일은 서버가 마스킹해 내려준다(홍*동, ch******@naver.com).
 * 원문은 관리자 비밀번호를 다시 확인하는 이 API 로만 볼 수 있다.
 */
export type PiiTargetType = "USER" | "DELETION_REQUEST" | "DB_ROW";

export interface PiiTarget {
  targetType: PiiTargetType;
  /** USER=userId, DELETION_REQUEST=요청 ID */
  targetId?: string;
  /** DB_ROW 전용 */
  table?: string;
  pk?: Record<string, string>;
}

export interface RevealPiiRequest extends PiiTarget {
  password: string;
}

export interface RevealPiiResponse {
  fields: Record<string, string | null>;
}

// ── 월간 하이라이트 수동 생성 ──
export interface GenerateHighlightRequest {
  /** yyyy-MM. 비우면 서버가 지난달(KST)로 처리 */
  month?: string;
  groupRoomId?: number;
  /** true 면 이미 있는 하이라이트도 지우고 다시 만든다(알림 없음) */
  regenerate?: boolean;
  notify?: boolean;
  /** true 면 생성 없이 이미 있는 하이라이트의 알림만 재발송 */
  resendOnly?: boolean;
}

export interface HighlightRunResult {
  month: string;
  targetGroups: number;
  created: number;
  skipped: number;
  failed: number;
}

export interface VideoPolicy {
  limitLv1: number;
  limitLv5: number;
  limitLv10: number;
  limitLv15: number;
  limitLv20: number;
  maxSizeMb: number;
}

export interface AdminVideo {
  videoId: number;
  groupRoomName: string | null;
  uploaderName: string | null;
  title: string;
  sizeBytes: number;
  createdAt: string;
}

export interface AdminVideoPage {
  items: AdminVideo[];
  totalElements: number;
  totalPages: number;
}
