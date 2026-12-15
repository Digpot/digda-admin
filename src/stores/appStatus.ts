import { defineStore } from "pinia";
import { adminApi } from "@/api/admin";
import { SEASON_THEMES } from "@/types/api";
import type { AppConfig, SeasonThemeCode } from "@/types/api";

/**
 * 상단 바에 보여 주는 앱 운영 상태(지금 시즌 · 점검 모드).
 * 앱 운영 설정에서 저장하면 [apply] 로 바로 갱신해, 새로고침 없이 맞춰진다.
 */
export const useAppStatusStore = defineStore("appStatus", {
  state: () => ({
    season: null as SeasonThemeCode | null,
    maintenance: false,
    loaded: false
  }),
  getters: {
    seasonInfo(state) {
      return SEASON_THEMES.find((s) => s.code === state.season) ?? null;
    }
  },
  actions: {
    apply(c: Pick<AppConfig, "seasonTheme" | "maintenanceEnabled">) {
      this.season = c.seasonTheme ?? null;
      this.maintenance = c.maintenanceEnabled ?? false;
      this.loaded = true;
    },
    async load() {
      try {
        this.apply(await adminApi.getAppConfig());
      } catch {
        // 상태 표시는 부가 정보 — 실패해도 화면은 그대로 쓴다.
      }
    }
  }
});
