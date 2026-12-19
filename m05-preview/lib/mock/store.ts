import { createSeedState, type DemoState } from "@/lib/mock/seed";

type GlobalWithDemoState = typeof globalThis & {
  __tapreviewDemoState?: DemoState;
};

const globalStore = globalThis as GlobalWithDemoState;

export function getDemoState(): DemoState {
  if (!globalStore.__tapreviewDemoState) {
    globalStore.__tapreviewDemoState = createSeedState();
  }

  const state = globalStore.__tapreviewDemoState;

  if (!state) {
    throw new Error("Gagal menginisialisasi store demo.");
  }

  return state;
}

export function resetDemoStore(): void {
  globalStore.__tapreviewDemoState = createSeedState();
}
