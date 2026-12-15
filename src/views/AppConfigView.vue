<script setup lang="ts">
import { onMounted, ref } from "vue";
import { adminApi } from "@/api/admin";
import { extractErrorMessage } from "@/api/http";
import { SEASON_THEMES } from "@/types/api";
import type { AppConfig, SeasonThemeCode } from "@/types/api";
import { useAppStatusStore } from "@/stores/appStatus";

const appStatus = useAppStatusStore();

const noticeEnabled = ref(false);
const noticeMessage = ref("");
const feedbackEnabled = ref(false);
const feedbackUrl = ref("");
const maintenanceEnabled = ref(false);
const maintenanceMessage = ref("");
// 시즌 디자인 — 서버가 값을 안 주면(구버전 서버) null 로 두고 저장 때 보내지 않는다.
const seasonTheme = ref<SeasonThemeCode | null>(null);
const savedSeason = ref<SeasonThemeCode | null>(null);

const loading = ref(false);
const saving = ref(false);
const errorMessage = ref<string | null>(null);
const savedAt = ref<string | null>(null);

function apply(c: AppConfig) {
  noticeEnabled.value = c.noticeEnabled;
  noticeMessage.value = c.noticeMessage;
  feedbackEnabled.value = c.feedbackEnabled;
  feedbackUrl.value = c.feedbackUrl;
  maintenanceEnabled.value = c.maintenanceEnabled ?? false;
  maintenanceMessage.value = c.maintenanceMessage ?? "";
  seasonTheme.value = c.seasonTheme ?? null;
  savedSeason.value = c.seasonTheme ?? null;
  appStatus.apply(c); // 상단 바 시즌·점검 표시도 함께 맞춘다
}

async function load() {
  loading.value = true;
  errorMessage.value = null;
  try {
    apply(await adminApi.getAppConfig());
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, "설정을 불러오지 못했습니다.");
  } finally {
    loading.value = false;
  }
}

async function save() {
  saving.value = true;
  errorMessage.value = null;
  try {
    const res = await adminApi.updateAppConfig({
      noticeEnabled: noticeEnabled.value,
      noticeMessage: noticeMessage.value,
      feedbackEnabled: feedbackEnabled.value,
      feedbackUrl: feedbackUrl.value,
      maintenanceEnabled: maintenanceEnabled.value,
      maintenanceMessage: maintenanceMessage.value,
      ...(seasonTheme.value ? { seasonTheme: seasonTheme.value } : {})
    });
    apply(res);
    savedAt.value = new Date().toLocaleTimeString("ko-KR", {
      timeZone: "Asia/Seoul",
    });
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, "저장에 실패했습니다.");
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div class="space-y-4 max-w-2xl">
    <p class="text-sm text-ink-500">
      앱 전체에 바로 반영되는 설정입니다 — 시즌 디자인, 그룹홈 대공지, 개발자 소개 링크,
      서버 점검 모드. 맨 아래 <b class="text-ink-700">저장</b>을 눌러야 적용돼요.
    </p>
    <p v-if="errorMessage" class="text-sm text-rose-600">{{ errorMessage }}</p>

    <!-- 시즌 디자인 -->
    <div class="card p-5 space-y-4">
      <div>
        <h2 class="font-semibold text-ink-800">시즌 디자인</h2>
        <p class="text-xs text-ink-400 mt-0.5">
          앱 전체 색과 장식이 바뀝니다. 저장 후 사용자가 앱을 새로 켤 때 적용돼요
          (켜져 있는 앱은 다음 실행부터).
        </p>
      </div>
      <p v-if="!loading && seasonTheme === null" class="text-xs text-rose-600">
        서버가 시즌 디자인을 지원하지 않습니다 — 서버 v2.8.0 이상이 필요해요.
      </p>
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          v-for="s in SEASON_THEMES"
          :key="s.code"
          type="button"
          class="text-left rounded-2xl border overflow-hidden transition"
          :class="seasonTheme === s.code
            ? 'border-accent ring-2 ring-accent/20'
            : 'border-ink-200 hover:border-ink-300'"
          @click="seasonTheme = s.code"
        >
          <!-- 앱 색 미리보기 (히어로 그라데이션) -->
          <div
            class="h-14 flex items-center justify-between px-4"
            :style="{ background: `linear-gradient(120deg, ${s.swatch.join(', ')})` }"
          >
            <span class="text-2xl drop-shadow" aria-hidden="true">{{ s.emoji }}</span>
            <span
              v-if="savedSeason === s.code"
              class="rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-accent"
            >
              적용 중
            </span>
          </div>
          <div class="px-4 py-3">
            <div class="flex items-center gap-2">
              <span
                class="h-4 w-4 rounded-full border-2 grid place-items-center shrink-0"
                :class="seasonTheme === s.code ? 'border-accent' : 'border-ink-300'"
              >
                <span v-if="seasonTheme === s.code" class="h-2 w-2 rounded-full bg-accent" />
              </span>
              <span class="font-semibold text-ink-800">{{ s.label }}</span>
            </div>
            <p class="text-xs text-ink-400 mt-1">{{ s.desc }}</p>
          </div>
        </button>
      </div>
      <p
        v-if="seasonTheme && savedSeason && seasonTheme !== savedSeason"
        class="text-xs font-medium text-amber-600"
      >
        아직 저장 전이에요 — 아래 저장을 눌러야 앱에 반영됩니다.
      </p>
    </div>

    <!-- 대공지(전광판) -->
    <div class="card p-5 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="font-semibold text-ink-800">대공지 (전광판)</h2>
          <p class="text-xs text-ink-400 mt-0.5">
            그룹홈 상단에 한 줄로 흐르는 공지. 켜고 메시지가 있을 때만 앱에 표시됩니다.
          </p>
        </div>
        <label class="flex items-center gap-2 text-sm text-ink-600 shrink-0">
          <input v-model="noticeEnabled" type="checkbox" class="h-4 w-4 rounded" />
          노출
        </label>
      </div>
      <div>
        <label class="label">공지 메시지</label>
        <input
          v-model="noticeMessage"
          class="input"
          maxlength="200"
          placeholder="예) 12/25 크리스마스 이벤트 진행 중! 🎄"
        />
        <p class="mt-1 text-xs text-ink-400">{{ noticeMessage.length }}/200</p>
      </div>
    </div>

    <!-- 개발자 소개 -->
    <div class="card p-5 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="font-semibold text-ink-800">개발자 소개</h2>
          <p class="text-xs text-ink-400 mt-0.5">
            마이페이지 하단 "개발자 소개" 메뉴 노출 여부와 이동할 링크.
            (피드백은 이제 앱 자체 폼 — "피드백 관리" 메뉴에서 편집)
          </p>
        </div>
        <label class="flex items-center gap-2 text-sm text-ink-600 shrink-0">
          <input v-model="feedbackEnabled" type="checkbox" class="h-4 w-4 rounded" />
          노출
        </label>
      </div>
      <div>
        <label class="label">개발자 소개 링크</label>
        <input
          v-model="feedbackUrl"
          class="input"
          placeholder="https://..."
        />
      </div>
    </div>

    <!-- 서버 점검(업데이트) 모드 -->
    <div
      class="card p-5 space-y-4"
      :class="maintenanceEnabled ? 'ring-2 ring-rose-400' : ''"
    >
      <div class="flex items-center justify-between">
        <div>
          <h2 class="font-semibold text-ink-800">서버 점검 모드</h2>
          <p class="text-xs text-ink-400 mt-0.5">
            켜면 앱이 <b class="text-rose-600">로그인 여부와 무관하게 전 기능을 차단</b>하고
            점검 안내 팝업을 띄웁니다. 서버 업데이트/배포 중에만 켜세요.
          </p>
        </div>
        <label class="flex items-center gap-2 text-sm text-ink-600 shrink-0">
          <input
            v-model="maintenanceEnabled"
            type="checkbox"
            class="h-4 w-4 rounded"
          />
          점검 중
        </label>
      </div>
      <div>
        <label class="label">점검 안내 문구 (비우면 앱 기본 문구)</label>
        <textarea
          v-model="maintenanceMessage"
          class="input"
          rows="2"
          maxlength="300"
          placeholder="예) 더 나은 디그팟을 위해 서버를 업데이트하고 있어요. 잠시 후 다시 이용해 주세요!"
        ></textarea>
        <p class="mt-1 text-xs text-ink-400">{{ maintenanceMessage.length }}/300</p>
      </div>
      <p v-if="maintenanceEnabled" class="text-xs font-medium text-rose-600">
        ⚠️ 저장하면 즉시 모든 사용자의 앱 사용이 차단됩니다. 점검이 끝나면 반드시 꺼주세요.
      </p>
    </div>

    <div class="flex items-center gap-3">
      <button class="btn-primary" :disabled="saving || loading" @click="save">
        {{ saving ? "저장 중..." : "저장" }}
      </button>
      <span v-if="savedAt" class="text-xs text-emerald-600">
        저장됨 · {{ savedAt }}
      </span>
    </div>
  </div>
</template>
