import {expect,test} from "bun:test";
import {RADIO_STATIONS,defaultRadioSource,radioNotePhase,radioStation,radioVolume} from "../src/lib/trainRadio";
import {readFileSync} from "node:fs";

test("live station selection is allowlisted and defaults suit day and night",()=>{
  for(const station of RADIO_STATIONS) {
    expect(new URL(station.url).protocol).toBe("https:");
    expect(new URL(station.homepage).protocol).toBe("https:");
    expect(radioStation(station.id)).toBe(station);
  }
  expect(radioStation("https://untrusted.test/audio")).toBeUndefined();
  expect(radioStation("playlist")).toBeUndefined();
  expect(defaultRadioSource(false)).toBe("mellow");
  expect(defaultRadioSource(true)).toBe("jazz24");
});

test("radio volume is clamped and music note motion wraps without invalid values",()=>{
  expect(radioVolume(.35)).toBe(.35);
  expect(radioVolume(-1)).toBe(0);
  expect(radioVolume(2)).toBe(1);
  expect(radioVolume(NaN)).toBe(1);
  expect(radioVolume(Infinity)).toBe(1);
  for(const now of [0,500,10_000,1_000_000])for(let index=0;index<6;index++) {
    const phase=radioNotePhase(now,index);
    expect(phase).toBeGreaterThanOrEqual(0);
    expect(phase).toBeLessThan(1);
  }
  expect(radioNotePhase(2200,0)).toBe(radioNotePhase(0,0));
});

test("the carriage owns the only music element and tears it down on navigation",()=>{
  const view=readFileSync(new URL("../src/components/TrainCarriage.astro",import.meta.url),"utf8");
  expect(view).toContain('id="radio-panel"');
  expect(view).toContain('data-train-radio-volume type="range"');
  expect(view).toContain('openDialog(radioDialog)');
  expect(view).toContain('<audio data-train-radio-audio crossorigin="anonymous" preload="none"');
  expect(view).toContain('document.addEventListener("astro:before-swap", () => { stop(); events.abort(); }');
  const layout=readFileSync(new URL("../src/layouts/Layout.astro",import.meta.url),"utf8");
  expect(layout).not.toContain('persistent-player');
  expect(view).not.toContain("radio-indicator");
  expect(view).toContain('.train-dialog:focus,.train-panel h2:focus { outline:none; }');
  expect(view).toContain(':global(canvas:focus) { outline:none; }');
  expect(view).toContain('button:focus-visible, summary:focus-visible, a:focus-visible');
});
