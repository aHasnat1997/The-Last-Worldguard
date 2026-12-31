import { beforeEach, describe, expect, it } from "vitest";

import { selectIsMuted, useSoundStore } from "./sound-store";

const load = async (saved: unknown) => {
  localStorage.setItem("sound", JSON.stringify({ state: saved, version: 0 }));
  await useSoundStore.persist.rehydrate();
  return useSoundStore.getState();
};

describe("useSoundStore", () => {
  beforeEach(() => {
    localStorage.clear();
    useSoundStore.setState(useSoundStore.getInitialState());
  });

  it("remembers the choices", async () => {
    const loaded = await load({ isMusicOn: false, areEffectsOn: true, musicVolume: 0.2 });
    expect(loaded).toMatchObject({ isMusicOn: false, areEffectsOn: true, musicVolume: 0.2 });
  });

  it("understands the single switch of earlier versions", async () => {
    expect(selectIsMuted(await load({ isMuted: true }))).toBe(true);
  });

  it("switches all sound off when some is on, and then all on", () => {
    const { toggleMusic, toggleMute } = useSoundStore.getState();
    toggleMusic();
    toggleMute();
    expect(selectIsMuted(useSoundStore.getState())).toBe(true);
    toggleMute();
    expect(useSoundStore.getState()).toMatchObject({ isMusicOn: true, areEffectsOn: true });
  });

  it("can always be heard after switching it on", () => {
    const { setMusicVolume, toggleMusic } = useSoundStore.getState();
    setMusicVolume(0);
    expect(useSoundStore.getState().isMusicOn).toBe(false);
    toggleMusic();
    expect(useSoundStore.getState().musicVolume).toBeGreaterThan(0);
  });

  it("ignores saved values that make no sense", async () => {
    const { musicVolume, effectsVolume } = useSoundStore.getInitialState();
    const loaded = await load({ musicVolume: 7, effectsVolume: "loud" });
    expect(loaded.musicVolume).toBe(musicVolume);
    expect(loaded.effectsVolume).toBe(effectsVolume);
  });
});
