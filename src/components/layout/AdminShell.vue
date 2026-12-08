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
  SpeakerWaveIcon,
  GiftIcon,
  FlagIcon,
  ChatBubbleLeftRightIcon,
  ChatBubbleBottomCenterTextIcon,
  TrashIcon,
  VideoCameraIcon
} from "@heroicons/vue/24/outline";
import { useAuthStore } from "@/stores/auth";
import PiiRevealModal from "@/components/pii/PiiRevealModal.vue";
import PasswordGateModal from "@/components/pii/PasswordGateModal.vue";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

// 데스크톱: 사이드바 접기(아이콘만). 모바일: 오프캔버스 드로어.
const collapsed = ref(false);
const mobileOpen = ref(false);
const isDesktop = ref(true);

const menu = [
  { to: "/dashboard", label: "대시보드", icon: Squares2X2Icon },
  { to: "/users", label: "사용자 관리", icon: UsersIcon },
  { to: "/group-rooms", label: "그룹방 관리", icon: HomeModernIcon },
  { to: "/mochi", label: "모찌 관리", icon: SparklesIcon },
  { to: "/nickname-exhibits", label: "별명 전시관", icon: PhotoIcon },
  { to: "/titles", label: "칭호 부여", icon: TrophyIcon },
  { to: "/region-map", label: "지도 채움", icon: MapIcon },
  { to: "/events", label: "이벤트 관리", icon: GiftIcon },
  { to: "/highlights", label: "월간 하이라이트", icon: BookOpenIcon },
  { to: "/videos", label: "영상 관리", icon: VideoCameraIcon },
  { to: "/app-config", label: "대공지 · 개발자 소개", icon: SpeakerWaveIcon },
  { to: "/feedback", label: "피드백 관리", icon: ChatBubbleBottomCenterTextIcon },
  { to: "/diaries", label: "일기 관리", icon: BookOpenIcon },
  { to: "/reports", label: "신고 관리", icon: FlagIcon },
  { to: "/inquiries", label: "고객센터 문의", icon: ChatBubbleLeftRightIcon },
  { to: "/schedules", label: "일정 관리", icon: CalendarDaysIcon },
  { to: "/db", label: "DB 테이블 조회", icon: TableCellsIcon },
  { to: "/logs", label: "로그 관리", icon: ClipboardDocumentListIcon },
  { to: "/announcements", label: "공지 발송", icon: MegaphoneIcon },
  { to: "/deletion-requests", label: "삭제 요청 관리", icon: TrashIcon }
];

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
});

onBeforeUnmount(() => {
  mq?.removeEventListener("change", applyMq);
  document.removeEventListener("click", onDocClick);
  ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, resetIdleTimer));
  if (idleTimer) clearTimeout(idleTimer);
});
</script>

<template>
  <div class="flex min-h-screen bg-ink-50">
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
      <div class="h-16 flex items-center gap-3 px-5 border-b border-ink-100">
        <img src="/favicon.svg" alt="디그팟" class="h-9 w-9 rounded-xl shrink-0" />
        <span
          v-if="showLabels"
          class="text-[15px] font-bold tracking-tight text-ink-800 whitespace-nowrap"
        >
          디그팟 · Admin
        </span>
      </div>
      <nav class="flex-1 py-4 space-y-1 overflow-y-auto">
        <RouterLink
          v-for="item in menu"
          :key="item.to"
          :to="item.to"
          class="group flex items-center gap-3 px-3.5 py-2.5 mx-2.5 rounded-xl text-sm font-medium transition text-ink-500 hover:bg-ink-50 hover:text-ink-800"
          active-class="!bg-accent/10 !text-accent !font-semibold"
          @click="mobileOpen = false"
        >
          <component :is="item.icon" class="h-5 w-5 shrink-0" />
          <span v-if="showLabels" class="whitespace-nowrap">{{ item.label }}</span>
        </RouterLink>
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
          <h1 class="text-base lg:text-lg font-semibold text-ink-700 truncate">
            {{ pageTitle }}
          </h1>
        </div>
        <div class="flex items-center gap-3">
          <div ref="profileRef" class="relative">
            <button
              type="button"
              class="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-ink-50 transition"
              @click="profileOpen = !profileOpen"
            >
              <div
                class="h-8 w-8 rounded-full bg-gradient-to-br from-accent-soft to-accent grid place-items-center text-white text-xs font-semibold shrink-0"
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
