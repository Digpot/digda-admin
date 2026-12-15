<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { RouterView, useRoute, useRouter } from "vue-router";
import {
  Squares2X2Icon,
  UsersIcon,
  HomeModernIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  TableCellsIcon,
  ClipboardDocumentListIcon,
  MegaphoneIcon,
  Bars3Icon,
  ArrowRightOnRectangleIcon,
  SparklesIcon,
  PhotoIcon,
  TrophyIcon,
  MapIcon,
  GiftIcon,
  FlagIcon,
  ChatBubbleLeftRightIcon,
  ChatBubbleBottomCenterTextIcon,
  TrashIcon,
  VideoCameraIcon,
  AdjustmentsHorizontalIcon,
  NewspaperIcon,
  WrenchScrewdriverIcon
} from "@heroicons/vue/24/outline";
import { useAuthStore } from "@/stores/auth";
import { useAppStatusStore } from "@/stores/appStatus";
import PiiRevealModal from "@/components/pii/PiiRevealModal.vue";
import PasswordGateModal from "@/components/pii/PasswordGateModal.vue";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const appStatus = useAppStatusStore();

// 데스크톱: 사이드바 접기(아이콘만). 모바일: 오프캔버스 드로어.
const collapsed = ref(false);
const mobileOpen = ref(false);
const isDesktop = ref(true);

// 메뉴는 하는 일별로 묶는다. 접힌 사이드바에선 묶음 제목 대신 구분선만.
const menuGroups = [
  {
    title: "개요",
    items: [{ to: "/dashboard", label: "대시보드", icon: Squares2X2Icon }]
  },
  {
    title: "앱 운영",
    items: [
      { to: "/app-config", label: "앱 운영 설정", icon: AdjustmentsHorizontalIcon },
      { to: "/announcements", label: "공지 발송", icon: MegaphoneIcon },
      { to: "/events", label: "이벤트 관리", icon: GiftIcon },
      { to: "/highlights", label: "월간 하이라이트", icon: NewspaperIcon },
      { to: "/videos", label: "영상 관리", icon: VideoCameraIcon }
    ]
  },
  {
    title: "사용자 · 콘텐츠",
    items: [
      { to: "/users", label: "사용자 관리", icon: UsersIcon },
      { to: "/group-rooms", label: "그룹방 관리", icon: HomeModernIcon },
      { to: "/diaries", label: "일기 관리", icon: BookOpenIcon },
      { to: "/schedules", label: "일정 관리", icon: CalendarDaysIcon },
      { to: "/mochi", label: "모찌 관리", icon: SparklesIcon },
      { to: "/nickname-exhibits", label: "별명 전시관", icon: PhotoIcon },
      { to: "/titles", label: "칭호 부여", icon: TrophyIcon },
      { to: "/region-map", label: "지도 채움", icon: MapIcon }
    ]
  },
  {
    title: "고객 대응",
    items: [
      { to: "/reports", label: "신고 관리", icon: FlagIcon },
      { to: "/inquiries", label: "고객센터 문의", icon: ChatBubbleLeftRightIcon },
      { to: "/feedback", label: "피드백 관리", icon: ChatBubbleBottomCenterTextIcon },
      { to: "/deletion-requests", label: "삭제 요청 관리", icon: TrashIcon }
    ]
  },
  {
    title: "시스템",
    items: [
      { to: "/db", label: "DB 테이블 조회", icon: TableCellsIcon },
      { to: "/logs", label: "로그 관리", icon: ClipboardDocumentListIcon }
    ]
  }
];

// 상단 바에 지금 어느 묶음인지 보여 준다 (예: 앱 운영 › 앱 운영 설정)
const groupTitle = computed(
  () => menuGroups.find((g) => g.items.some((i) => route.path.startsWith(i.to)))?.title ?? null
);

const pageTitle = computed(
  () => (route.meta.title as string | undefined) ?? "디그팟 Admin"
);
const profileOpen = ref(false);
const profileRef = ref<HTMLElement | null>(null);

// 데스크톱에선 라벨을 접을 수 있고, 모바일 드로어에선 항상 라벨 노출.
const showLabels = computed(() => !isDesktop.value || !collapsed.value);

function toggle() {
  if (isDesktop.value) collapsed.value = !collapsed.value;
  else mobileOpen.value = !mobileOpen.value;
}

function logout() {
  auth.clear();
  router.replace({ name: "login" });
}

function onDocClick(e: MouseEvent) {
  if (!profileOpen.value) return;
  const root = profileRef.value;
  if (root && !root.contains(e.target as Node)) profileOpen.value = false;
}

let mq: MediaQueryList | null = null;
function applyMq(e: MediaQueryList | MediaQueryListEvent) {
  isDesktop.value = e.matches;
  if (e.matches) mobileOpen.value = false; // 데스크톱 전환 시 드로어 닫기
}

// 페이지 이동 시 모바일 드로어 자동 닫기
watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  }
);

// ── 자리 비움 자동 로그아웃 ──
// 30분 동안 마우스·키보드 조작이 없으면 로그아웃한다. 켜 둔 채 자리를 비운 PC 에서
// 다른 사람이 어드민을 그대로 쓰지 못하게.
const IDLE_LIMIT_MS = 30 * 60 * 1000;
const ACTIVITY_EVENTS = ["mousedown", "keydown", "wheel", "touchstart"] as const;
let idleTimer: ReturnType<typeof setTimeout> | null = null;

function onIdle() {
  logout();
  window.alert("30분 동안 사용하지 않아 자동으로 로그아웃되었습니다.");
}

function resetIdleTimer() {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(onIdle, IDLE_LIMIT_MS);
}

onMounted(() => {
  mq = window.matchMedia("(min-width: 1024px)");
  applyMq(mq);
  mq.addEventListener("change", applyMq);
  document.addEventListener("click", onDocClick);
  ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, resetIdleTimer, { passive: true }));
  resetIdleTimer();
  appStatus.load();
});

onBeforeUnmount(() => {
  mq?.removeEventListener("change", applyMq);
  document.removeEventListener("click", onDocClick);
  ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, resetIdleTimer));
  if (idleTimer) clearTimeout(idleTimer);
});
</script>

<template>
  <div class="flex min-h-screen bg-white">
    <!-- 모바일 드로어 백드롭 -->
    <div
      v-if="mobileOpen"
      class="fixed inset-0 z-30 bg-black/40 lg:hidden"
      @click="mobileOpen = false"
    />

    <!-- 사이드바: 데스크톱 정적 / 모바일 오프캔버스 -->
    <aside
      class="fixed lg:static inset-y-0 left-0 z-40 w-[264px] shrink-0 bg-white border-r border-ink-100 text-ink-600 flex flex-col transition-transform duration-200 lg:transition-[width]"
      :class="[
        collapsed ? 'lg:w-[72px]' : 'lg:w-[232px]',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
    >
      <div class="h-16 flex items-center gap-3 px-4 border-b border-ink-100">
        <img src="/favicon.svg" alt="디그팟" class="h-9 w-9 rounded-xl shrink-0 shadow-accent" />
        <div v-if="showLabels" class="leading-tight whitespace-nowrap">
          <p class="text-[15px] font-bold tracking-tight text-ink-800">디그팟</p>
          <p class="text-[11px] font-semibold tracking-wider text-accent">ADMIN</p>
        </div>
      </div>
      <nav class="flex-1 py-3 overflow-y-auto">
        <div v-for="(group, gi) in menuGroups" :key="group.title" class="mb-1">
          <p
            v-if="showLabels"
            class="px-6 pt-3 pb-1.5 text-[11px] font-semibold tracking-wider text-ink-400"
          >
            {{ group.title }}
          </p>
          <div v-else-if="gi > 0" class="mx-4 my-2 border-t border-ink-100" />
          <RouterLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            :title="showLabels ? undefined : item.label"
            class="relative flex items-center gap-3 px-3 py-2 mx-2.5 rounded-xl text-sm font-medium transition text-ink-500 hover:bg-ink-50 hover:text-ink-800"
            active-class="nav-active"
            @click="mobileOpen = false"
          >
            <component :is="item.icon" class="h-5 w-5 shrink-0" />
            <span v-if="showLabels" class="whitespace-nowrap">{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>
      <div class="px-4 pb-4 border-t border-ink-100 pt-3">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-500 hover:bg-accent/[0.06] hover:text-accent transition"
          @click="logout"
        >
          <ArrowRightOnRectangleIcon class="h-5 w-5 shrink-0" />
          <span v-if="showLabels">로그아웃</span>
        </button>
      </div>
    </aside>

    <div class="flex-1 flex flex-col min-w-0">
      <header
        class="h-16 bg-white border-b border-ink-100 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-10"
      >
        <div class="flex items-center gap-2 lg:gap-4 min-w-0">
          <button
            class="btn-ghost -ml-2 shrink-0"
            @click="toggle"
            aria-label="메뉴"
          >
            <Bars3Icon class="h-5 w-5" />
          </button>
          <div class="min-w-0">
            <p v-if="groupTitle" class="hidden sm:block text-[11px] font-semibold text-ink-400 leading-none mb-1">
              {{ groupTitle }}
            </p>
            <h1 class="text-base lg:text-lg font-bold text-ink-800 truncate leading-tight">
              {{ pageTitle }}
            </h1>
          </div>
        </div>
        <div class="flex items-center gap-2 sm:gap-3">
          <!-- 앱 운영 상태: 점검 중이면 빨간 경고, 아니면 지금 시즌 -->
          <RouterLink
            v-if="appStatus.maintenance"
            to="/app-config"
            class="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-100 transition"
            title="서버 점검 모드가 켜져 있습니다 — 앱 사용이 차단된 상태"
          >
            <WrenchScrewdriverIcon class="h-4 w-4" />
            <span>점검 중</span>
          </RouterLink>
          <RouterLink
            v-if="appStatus.seasonInfo"
            to="/app-config"
            class="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent/15 transition"
            title="앱 시즌 디자인 — 눌러서 변경"
          >
            <span aria-hidden="true">{{ appStatus.seasonInfo.emoji }}</span>
            <span class="hidden sm:inline">시즌</span>
            <span>{{ appStatus.seasonInfo.label }}</span>
          </RouterLink>
          <div ref="profileRef" class="relative">
            <button
              type="button"
              class="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-ink-50 transition"
              @click="profileOpen = !profileOpen"
            >
              <div
                class="h-8 w-8 rounded-full bg-gradient-to-br from-accent-light to-accent-deep grid place-items-center text-white text-xs font-semibold shrink-0"
              >
                {{ (auth.name ?? "A").slice(0, 1).toUpperCase() }}
              </div>
              <span class="hidden sm:inline text-sm font-medium text-ink-600">
                {{ auth.name ?? "admin" }}
              </span>
            </button>
            <div
              v-if="profileOpen"
              class="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-card border border-ink-100 py-2 z-20"
            >
              <div class="px-4 py-2 text-xs text-ink-400 border-b border-ink-100">
                {{ auth.email ?? "-" }}
              </div>
              <button
                type="button"
                class="w-full text-left px-4 py-2 text-sm text-ink-600 hover:bg-ink-50"
                @click="logout"
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1 p-4 lg:p-6 min-w-0">
        <RouterView />
        <PiiRevealModal />
        <PasswordGateModal />
      </main>
    </div>
  </div>
</template>

<style scoped>
/* 지금 보고 있는 메뉴: 연한 코랄 바탕 + 왼쪽 막대 */
.nav-active {
  background-color: #fff0f0;
  color: #ff6b6b;
  font-weight: 600;
}
.nav-active::before {
  content: "";
  position: absolute;
  left: -10px;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background-color: #ff6b6b;
}
</style>
