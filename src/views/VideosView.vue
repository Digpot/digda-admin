<script setup lang="ts">
import { onMounted, ref } from "vue";
import { adminApi } from "@/api/admin";
import { extractErrorMessage } from "@/api/http";
import Pagination from "@/components/ui/Pagination.vue";
import { formatDate } from "@/utils/format";
import type { AdminVideo, VideoPolicy } from "@/types/api";

type PolicyKey = keyof VideoPolicy;

const tiers: { key: PolicyKey; label: string }[] = [
  { key: "limitLv1", label: "모찌 Lv.1 ~ 4" },
  { key: "limitLv5", label: "모찌 Lv.5 ~ 9" },
  { key: "limitLv10", label: "모찌 Lv.10 ~ 14" },
  { key: "limitLv15", label: "모찌 Lv.15 ~ 19" },
  { key: "limitLv20", label: "모찌 Lv.20" },
];

const policy = ref<VideoPolicy | null>(null);
const saving = ref(false);
const savedAt = ref<string | null>(null);
const errorMessage = ref<string | null>(null);

const videos = ref<AdminVideo[]>([]);
const page = ref(0);
const totalPages = ref(0);
const totalElements = ref(0);
const playingUrl = ref<string | null>(null);

async function loadPolicy() {
  try {
    policy.value = await adminApi.getVideoPolicy();
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, "업로드 정책을 불러오지 못했습니다.");
  }
}

async function savePolicy() {
  if (!policy.value) return;
  saving.value = true;
  errorMessage.value = null;
  try {
    policy.value = await adminApi.updateVideoPolicy(policy.value);
    savedAt.value = new Date().toLocaleTimeString("ko-KR", { timeZone: "Asia/Seoul" });
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, "저장에 실패했습니다.");
  } finally {
    saving.value = false;
  }
}

async function loadVideos(next = page.value) {
  try {
    const res = await adminApi.listVideos(next);
    videos.value = res.items;
    totalPages.value = res.totalPages;
    totalElements.value = res.totalElements;
    page.value = next;
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, "영상 목록을 불러오지 못했습니다.");
  }
}

async function play(video: AdminVideo) {
  try {
    playingUrl.value = (await adminApi.getVideoPlayUrl(video.videoId)).url;
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, "재생 주소를 가져오지 못했습니다.");
  }
}

async function remove(video: AdminVideo) {
  if (!window.confirm(`영상 #${video.videoId} 을 삭제할까요? 되돌릴 수 없습니다.`)) return;
  try {
    await adminApi.deleteVideo(video.videoId);
    playingUrl.value = null;
    await loadVideos();
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, "삭제에 실패했습니다.");
  }
}

const sizeText = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

onMounted(() => {
  loadPolicy();
  loadVideos(0);
});
</script>

<template>
  <div class="space-y-4">
    <p v-if="errorMessage" class="text-sm text-rose-600">{{ errorMessage }}</p>

    <form v-if="policy" class="card p-5 space-y-4 max-w-2xl" @submit.prevent="savePolicy">
      <div>
        <h2 class="font-semibold text-ink-800">업로드 한도</h2>
        <p class="text-xs text-ink-400 mt-0.5">
          그룹 하나가 한 달에 올릴 수 있는 영상 개수. 그 그룹의 모찌 레벨로 정해집니다.
        </p>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div v-for="tier in tiers" :key="tier.key">
          <label class="label">{{ tier.label }}</label>
          <input v-model.number="policy[tier.key]" type="number" min="0" max="100" required class="input" />
        </div>
      </div>
      <div class="max-w-[12rem]">
        <label class="label">파일 하나 최대 용량 (MB)</label>
        <input v-model.number="policy.maxSizeMb" type="number" min="10" max="2000" required class="input" />
      </div>
      <div class="flex items-center gap-3">
        <button type="submit" class="btn-primary" :disabled="saving">
          {{ saving ? "저장 중..." : "저장" }}
        </button>
        <span v-if="savedAt" class="text-xs text-ink-400">{{ savedAt }} 저장됨</span>
      </div>
    </form>

    <div v-if="playingUrl" class="card p-4">
      <video :src="playingUrl" controls autoplay class="max-h-[60vh] w-full bg-black rounded" />
      <button class="btn-outline mt-3" @click="playingUrl = null">닫기</button>
    </div>

    <div class="card p-5">
      <h2 class="font-semibold text-ink-800 mb-3">업로드된 영상</h2>
      <div class="overflow-x-auto">
        <table class="table-base">
          <thead>
            <tr>
              <th>ID</th>
              <th>그룹</th>
              <th>올린 사람</th>
              <th>제목</th>
              <th>용량</th>
              <th>올린 시각</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="video in videos" :key="video.videoId">
              <td>{{ video.videoId }}</td>
              <td>{{ video.groupRoomName ?? "-" }}</td>
              <td>{{ video.uploaderName ?? "-" }}</td>
              <td>{{ video.title || "-" }}</td>
              <td>{{ sizeText(video.sizeBytes) }}</td>
              <td>{{ formatDate(video.createdAt) }}</td>
              <td class="whitespace-nowrap">
                <button class="btn-outline px-3 py-1.5 mr-1.5" @click="play(video)">재생</button>
                <button class="btn-outline px-3 py-1.5 text-rose-600" @click="remove(video)">삭제</button>
              </td>
            </tr>
            <tr v-if="videos.length === 0">
              <td colspan="7" class="text-center text-ink-400">아직 올라온 영상이 없습니다.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pagination :page="page" :total-pages="totalPages" :total-elements="totalElements" @change="loadVideos" />
    </div>
  </div>
</template>
