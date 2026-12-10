import { createRadioSpatialAudio } from "./radioSpatialAudio";
import { RADIO_STATIONS, radioVolume, type RadioStation } from "./trainRadio";

export interface RadioState {
  station: RadioStation;
  status: "off" | "tuning" | "live" | "error";
  volume: number;
  volumeSupported: boolean;
  spatialEnabled: boolean;
  spatialSupported: boolean;
}

export function createTrainRadio(audio: HTMLAudioElement, signal: AbortSignal, render: (state: Readonly<RadioState>) => void) {
  const state: RadioState = {
    station: RADIO_STATIONS[0], status: "off", volume: 1, volumeSupported: true,
    spatialEnabled: true, spatialSupported: !!(window.AudioContext || "webkitAudioContext" in window),
  };
  try {
    const volume = sessionStorage.getItem("radio-volume");
    if (volume !== null) state.volume = radioVolume(Number(volume));
    state.spatialEnabled = sessionStorage.getItem("radio-spatial") !== "off";
  } catch {}
  audio.volume = .5;
  state.volumeSupported = audio.volume === .5;
  audio.volume = state.volume;
  audio.muted = state.volume === 0;

  let generation = 0;
  let timeout = 0;
  const media = navigator.mediaSession;
  let mediaActive = false;
  const active = () => state.status === "live" || state.status === "tuning";
  const update = (status: RadioState["status"]) => {
    state.status = status;
    render(state);
    if (mediaActive) media.playbackState = status === "live" ? "playing" : "paused";
  };
  const stop = (status: "off" | "error" = "off") => {
    generation++;
    window.clearTimeout(timeout);
    update(status);
    audio.pause();
    if (audio.hasAttribute("src")) {
      audio.removeAttribute("src");
      audio.load();
    }
  };
  const fail = () => { if (active()) stop("error"); };
  const spatial = createRadioSpatialAudio([audio], (supported) => {
    state.spatialSupported = supported;
    render(state);
  }, fail);
  spatial.setEnabled(state.spatialEnabled);

  const tune = () => {
    if (state.status === "tuning") return;
    update("tuning");
    timeout = window.setTimeout(fail, 15_000);
  };
  const play = () => {
    if (active()) return;
    const attempt = ++generation;
    tune();
    spatial.unlock();
    audio.src = state.station.url;
    void audio.play().catch(() => { if (attempt === generation) fail(); });
    if (media && typeof MediaMetadata !== "undefined") {
      try {
        media.metadata = new MediaMetadata({ title: state.station.name, artist: state.station.provider });
        media.setActionHandler("play", play);
        media.setActionHandler("pause", () => stop());
        mediaActive = true;
      } catch {}
    }
  };
  audio.addEventListener("playing", () => {
    if (!active() || audio.paused) return;
    window.clearTimeout(timeout);
    update("live");
  }, { signal });
  audio.addEventListener("waiting", () => { if (active()) tune(); }, { signal });
  audio.addEventListener("pause", () => { if (state.status === "live" && audio.paused) stop(); }, { signal });
  audio.addEventListener("error", () => { if (audio.error) fail(); }, { signal });
  audio.addEventListener("ended", fail, { signal });
  signal.addEventListener("abort", () => {
    stop();
    spatial.dispose();
    if (mediaActive) {
      media.setActionHandler("play", null);
      media.setActionHandler("pause", null);
      media.metadata = null;
      media.playbackState = "none";
    }
  }, { once: true });

  return {
    state: state as Readonly<RadioState>,
    toggle: () => { if (active()) stop(); else play(); },
    stop: () => stop(),
    select(station: RadioStation) {
      if (station === state.station) return;
      const resume = active();
      state.station = station;
      stop();
      if (resume) play();
    },
    setVolume(value: number) {
      state.volume = radioVolume(value);
      audio.volume = state.volume;
      audio.muted = state.volume === 0;
      try { sessionStorage.setItem("radio-volume", String(state.volume)); } catch {}
      render(state);
    },
    setSpatial(enabled: boolean) {
      state.spatialEnabled = enabled;
      spatial.setEnabled(enabled);
      try { sessionStorage.setItem("radio-spatial", enabled ? "on" : "off"); } catch {}
      render(state);
    },
    setFrame: spatial.setFrame,
  };
}
