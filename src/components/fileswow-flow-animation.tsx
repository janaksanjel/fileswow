"use client";

import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/brand-logo";

const FILE_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["PDF", "DOCX"],
  ["DOCX", "PDF"],
  ["XLSX", "PDF"],
  ["JPG", "PDF"],
  ["PNG", "JPG"],
];

export function FilesWowFlowAnimation() {
  const rootRef = useRef<HTMLElement>(null);
  const inCardRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [pairIndex, setPairIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const [inExt, outExt] = FILE_PAIRS[pairIndex];

  useEffect(() => {
    const inEl = inCardRef.current;
    if (!inEl) return;
    const onIter = (e: AnimationEvent) => {
      if (e.animationName !== "fw-in") return;
      setPairIndex((prev) => (prev + 1) % FILE_PAIRS.length);
    };
    inEl.addEventListener("animationiteration", onIter);
    return () => inEl.removeEventListener("animationiteration", onIter);
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    const stage = stageRef.current;
    if (!engine || !stage) return;
    if (!window.matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
      return;
    }
    const onMove = (e: PointerEvent) => {
      const r = engine.getBoundingClientRect();
      stage.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 24}deg`);
      stage.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 18}deg`);
    };
    const onLeave = () => {
      stage.removeAttribute("style");
    };
    engine.addEventListener("pointermove", onMove);
    engine.addEventListener("pointerleave", onLeave);
    return () => {
      engine.removeEventListener("pointermove", onMove);
      engine.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(([entry]) => {
      setPaused(!entry.isIntersecting);
    });
    obs.observe(root);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={rootRef}
      className={`fw border-b border-border-base${paused ? " paused" : ""}`}
      aria-label="Upload your file, FilesWow processes it, then get your completed file"
    >
      <style>{`
.fw{--blue:#2f6bff;--violet:#8b5cf6;--ink:#17204a;--t:6s;position:relative;box-sizing:border-box;padding:16px 12px;overflow:hidden;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);text-align:center;
  background:radial-gradient(circle at 50% 55%,#e6e4ff,#f4f7ff 60%)}
[data-theme="dark"] .fw{--ink:#f1f5ff;
  background:radial-gradient(circle at 50% 50%,rgba(59,130,246,.16) 0%,rgba(113,59,250,.11) 34%,rgba(11,15,25,.98) 68%)}
[data-theme="dark"] .fw-plate{border-color:rgba(255,255,255,.16);
  background:conic-gradient(from 20deg,rgba(255,255,255,.14),rgba(59,130,246,.18),rgba(139,92,246,.26),rgba(255,255,255,.1),rgba(59,130,246,.16),rgba(255,255,255,.14));
  box-shadow:inset 0 0 20px rgba(255,255,255,.12),0 18px 36px rgba(0,0,0,.55)}
[data-theme="dark"] .fw-glow{background:radial-gradient(circle,rgba(124,58,237,.58),rgba(37,99,235,.32) 48%,transparent 72%)}
[data-theme="dark"] .fw-core{border-color:rgba(255,255,255,.28);
  box-shadow:inset 0 0 26px rgba(147,197,253,.35),inset 0 -14px 26px rgba(4,6,22,.85),0 24px 44px -10px rgba(0,0,0,.78),0 0 56px rgba(79,70,229,.55)}
[data-theme="dark"] .fw-doc{
  background:repeating-linear-gradient(#0000 0 7px,rgba(148,163,184,.38) 7px 9px) center 40%/70% 45% no-repeat,linear-gradient(160deg,rgba(32,42,68,.96) 55%,rgba(20,27,46,.98));
  border:1px solid rgba(255,255,255,.14);
  box-shadow:1px 1px 0 #232f4d,2px 2px 0 #1b243c,3px 3px 0 #293656,4px 4px 0 #141c30,12px 22px 28px -6px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.14)}
[data-theme="dark"] .fw-doc::before{background:linear-gradient(45deg,#2a3859 50%,#101728 50%);box-shadow:-2px 2px 4px rgba(0,0,0,.35)}
[data-theme="dark"] .fw-doc::after{background:#182138}
[data-theme="dark"] .fw-run::after{
  background:linear-gradient(#e5484d,#e5484d) center bottom 5px/30px 14px no-repeat,repeating-linear-gradient(#1f2942 0 5px,#33415e 5px 6px);
  box-shadow:0 6px 14px rgba(0,0,0,.6)}
[data-theme="dark"] .fw-run.b::after{
  background:linear-gradient(#2563eb,#2563eb) center bottom 5px/30px 14px no-repeat,repeating-linear-gradient(#1f2942 0 5px,#33415e 5px 6px)}
[data-theme="dark"] .fw-check{border-color:rgba(255,255,255,.85);box-shadow:inset 0 -5px 8px #07774b,0 10px 20px rgba(22,185,117,.45)}
.fw *{box-sizing:border-box}
.fw-flow{container-type:inline-size;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.42fr) minmax(0,1.75fr) minmax(0,.42fr) minmax(0,1fr);align-items:center;max-width:1000px;margin:auto}
.fw-card{min-width:0;padding:clamp(8px,2.4cqw,26px) 4px;border-radius:clamp(12px,2.4cqw,24px);perspective:700px;background:none;border:0;box-shadow:none;transition:translate .3s}
.fw-card:hover{translate:0 -4px}
.fw-card::after{content:"";display:block;width:55%;height:7px;margin:8px auto 0;border-radius:50%;background:radial-gradient(#26347a55,#0000 70%)}
[data-theme="dark"] .fw-card::after{background:radial-gradient(#00000088,#0000 70%)}
.fw-in{animation:fw-in var(--t) ease-in-out infinite}
.fw-out{animation:fw-out var(--t) ease-in-out infinite}
.fw-doc{position:relative;width:clamp(42px,8.5cqw,78px);height:auto;aspect-ratio:.76;margin:auto;border-radius:6px;display:grid;place-items:end center;
  padding:0 0 12%;color:#fff;font-weight:700;transform-style:preserve-3d;transform:rotateX(8deg) rotateY(24deg);
  animation:fw-doc-in var(--t) ease-in-out infinite;
  background:repeating-linear-gradient(#0000 0 7px,#cfd6ea 7px 9px) center 40%/70% 45% no-repeat,linear-gradient(160deg,#fff 60%,#eef1fa);
  box-shadow:1px 1px 0 #e4e8f5,2px 2px 0 #c9d0e8,3px 3px 0 #eef1fa,4px 4px 0 #b9c1df,12px 22px 28px -6px #17204a55,inset -10px -10px 20px #7280b018}
.fw-out .fw-doc{animation-name:fw-doc-out;transform:rotateX(8deg) rotateY(-24deg)}
.fw-doc::before{content:"";position:absolute;top:0;right:0;width:26%;aspect-ratio:1;border-bottom-left-radius:5px;
  background:linear-gradient(45deg,#dfe4f3 50%,#f4f7ff 50%);box-shadow:-2px 2px 4px #0001}
.fw-doc::after{content:"";position:absolute;inset:0;border-radius:6px;background:#aab4da;transform:translateZ(-9px)}
.fw-doc span{position:relative;padding:2px 6px;border-radius:4px;background:#e5484d;font-size:clamp(8px,1.5cqw,13px);transform:translateZ(14px);box-shadow:0 5px 10px #17204a44}
.fw-out .fw-doc span{background:#2563eb}
.fw-check{position:absolute;width:40%;height:auto;aspect-ratio:1;right:-16%;bottom:-8%;border-radius:50%;background:#16b975;
  transform:translateZ(30px);border:2px solid #fff;box-shadow:inset 0 -5px 8px #07774b,0 10px 18px #16b97588}
.fw-check path{stroke-dasharray:24;animation:fw-draw var(--t) ease infinite}

.fw-link{position:relative;height:40px}
.fw-link>svg{position:absolute;left:50%;top:50%;width:100%;height:24px;translate:-50% -50%;filter:drop-shadow(0 0 5px #4d8dff)}
.fw-link>svg path{stroke-dasharray:8 7;animation:fw-dash .8s linear infinite}
.fw-trail{position:absolute;left:0;right:0;top:17px;height:6px;border-radius:9px;transform-origin:left;opacity:0;
  background:linear-gradient(90deg,#2f6bff00,#5d8bff,#c4a8ff);box-shadow:0 0 14px #6f7bff;animation:fw-trail var(--t) ease-in-out infinite}
.fw-trail.b{animation-name:fw-trail2}
.fw-run{position:absolute;inset:0;opacity:0;animation:fw-travel var(--t) ease-in-out infinite}
.fw-run::after{content:attr(data-ext);position:absolute;display:flex;align-items:flex-end;justify-content:center;width:34px;height:40px;left:-17px;top:0;
  padding-bottom:5px;border-radius:5px;border-top:0;color:#fff;font:700 9px/14px system-ui,sans-serif;
  background:linear-gradient(#e5484d,#e5484d) center bottom 5px/30px 14px no-repeat,repeating-linear-gradient(#fff 0 5px,#cfd6ea 5px 6px);
  box-shadow:0 5px 12px #26347a66}
.fw-run.b{animation-name:fw-travel2}
.fw-run.b::after{background:linear-gradient(#2563eb,#2563eb) center bottom 5px/30px 14px no-repeat,repeating-linear-gradient(#fff 0 5px,#cfd6ea 5px 6px)}

.fw-engine{position:relative;width:min(100%,240px);aspect-ratio:1;margin:auto;display:grid;place-items:center;perspective:900px}
.fw-stage{position:absolute;inset:0;display:grid;place-items:center;transform-style:preserve-3d;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .4s ease-out}
.fw-glow{position:absolute;inset:8%;border-radius:50%;transform:translateZ(-80px);
  background:radial-gradient(circle,#8b5cf6aa,#2f6bff44 50%,transparent 70%);
  animation:fw-pulse var(--t) ease-in-out infinite;transition:scale .3s}
.fw-engine:hover .fw-glow{scale:1.18}
.fw-plate{position:absolute;inset:15%;border-radius:50%;border:1px solid rgba(255,255,255,.85);transform:translateZ(-60px);
  background:conic-gradient(from 20deg,#ffffffd9,#7aa2ff33,#a78bfa73,#ffffffb3,#5d8bff40,#ffffffd9);
  box-shadow:inset 0 0 22px #fff,0 16px 30px #3b3fb030}
.fw-wave{position:absolute;inset:22%;border-radius:50%;border:2px solid #7aa2ff;opacity:0;animation:fw-wave var(--t) ease-out infinite}
.fw-orbit{position:absolute;inset:0;z-index:1;transform-style:preserve-3d;transform:rotateZ(-18deg) rotateX(74deg);pointer-events:none}
.fw-orbit.o2{transform:rotateZ(24deg) rotateX(72deg)}
.fw-orbit svg{width:100%;height:100%;overflow:visible;animation:fw-spin 9s linear infinite}
.fw-orbit.o2 svg{animation-duration:6s;animation-direction:reverse}
.fw-orbit circle:first-child{stroke-width:3;filter:drop-shadow(0 0 5px #6f7bff)}
.fw-core{position:relative;z-index:3;width:58%;aspect-ratio:1;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;
  color:#fff;border:1.5px solid rgba(255,255,255,.45);transform:translateZ(90px);animation:fw-core var(--t) ease-in-out infinite;
  background:radial-gradient(circle at 50% 108%,#8fd0ffbb,#0000 40%),radial-gradient(circle at 34% 24%,#9ec0ff,#4864f6 34%,#32209a 72%,#130f4c);
  box-shadow:inset 0 0 24px #9db4ff75,inset 0 -14px 24px #0b0a3a99,0 24px 38px -12px #17145c88,0 0 46px #6f6bff88}
.fw-core::before{content:"";position:absolute;top:6%;left:22%;width:56%;height:20%;border-radius:50%;background:linear-gradient(#ffffff88,#fff0);pointer-events:none}
.fw-core>svg,.fw-core .fw-brand-mark{position:relative;z-index:1;width:40%;height:auto;filter:drop-shadow(0 4px 10px #0b0a3a88)}
.fw-core b{position:relative;z-index:1;font-size:clamp(10px,1.5cqw,16px);line-height:1.1;font-family:inherit;font-weight:700;letter-spacing:.01em;text-shadow:0 2px 4px #0b0a3a99}
.fw-p{position:absolute;width:7px;height:7px;border-radius:50%;background:var(--blue);box-shadow:0 0 10px var(--violet);animation:fw-drift 3s ease-in-out infinite}

@keyframes fw-in{0%{opacity:0;transform:translateX(-36px)}7%,92%{opacity:1;transform:none}100%{opacity:0;transform:translateX(-12px)}}
@keyframes fw-travel{0%,10%{opacity:0;transform:translateX(0)}14%,26%{opacity:1}32%,100%{opacity:0;transform:translateX(100%)}}
@keyframes fw-travel2{0%,54%{opacity:0;transform:translateX(0)}58%,68%{opacity:1}74%,100%{opacity:0;transform:translateX(100%)}}
@keyframes fw-pulse{0%,28%,64%,100%{opacity:.4;transform:scale(.9)}38%,54%{opacity:1;transform:scale(1.2)}46%{opacity:.8;transform:scale(1.06)}}
@keyframes fw-out{0%,66%{opacity:0;transform:translateX(-36px) scale(.86)}74%,92%{opacity:1;transform:none}100%{opacity:0;transform:translateX(12px) scale(.96)}}
@keyframes fw-draw{0%,72%{stroke-dashoffset:24}81%,100%{stroke-dashoffset:0}}
@keyframes fw-spin{to{transform:rotate(360deg)}}
@keyframes fw-dash{to{stroke-dashoffset:-15}}
@keyframes fw-drift{50%{transform:translate(8px,-16px);opacity:.25}}
@keyframes fw-doc-in{0%{transform:translateY(8px) rotateX(16deg) rotateY(-30deg) rotateZ(-6deg)}10%,28%{transform:translateY(-6px) rotateX(8deg) rotateY(22deg)}45%,92%{transform:translateY(-2px) rotateX(8deg) rotateY(24deg)}100%{transform:translateY(8px) rotateX(16deg) rotateY(-30deg) rotateZ(-6deg)}}
@keyframes fw-doc-out{0%,66%{transform:rotateY(-70deg) rotateX(14deg)}76%{transform:translateY(-8px) rotateY(-12deg) rotateX(6deg)}88%,100%{transform:translateY(-2px) rotateY(-24deg) rotateX(9deg)}}
@keyframes fw-core{0%,28%,64%,100%{transform:translateZ(90px)}40%,52%{transform:translate3d(0,-5px,106px) scale(1.07)}58%{transform:translateZ(94px)}}
@keyframes fw-wave{0%,30%{opacity:0;transform:scale(.8)}36%{opacity:.95}58%,100%{opacity:0;transform:scale(2)}}
@keyframes fw-trail{0%,10%{opacity:0;transform:scaleX(0)}20%{opacity:.95}30%{opacity:.7;transform:scaleX(1)}36%,100%{opacity:0;transform:scaleX(1)}}
@keyframes fw-trail2{0%,54%{opacity:0;transform:scaleX(0)}63%{opacity:.95}72%{opacity:.7;transform:scaleX(1)}78%,100%{opacity:0;transform:scaleX(1)}}
@keyframes fw-trail-y{0%,10%{opacity:0;transform:scaleY(0)}20%{opacity:.95}30%{opacity:.7;transform:scaleY(1)}36%,100%{opacity:0;transform:scaleY(1)}}
@keyframes fw-trail-y2{0%,54%{opacity:0;transform:scaleY(0)}63%{opacity:.95}72%{opacity:.7;transform:scaleY(1)}78%,100%{opacity:0;transform:scaleY(1)}}
@keyframes fw-down{0%,10%{opacity:0;transform:translateY(0)}14%,26%{opacity:1}32%,100%{opacity:0;transform:translateY(100%)}}
@keyframes fw-down2{0%,54%{opacity:0;transform:translateY(0)}58%,68%{opacity:1}74%,100%{opacity:0;transform:translateY(100%)}}

@media (max-width:600px){
  .fw-flow{grid-template-columns:minmax(0,300px);justify-content:center}
  .fw-card{width:75%;margin:auto;padding:22px 10px}
  .fw-doc{width:86px}.fw-doc span{font-size:12px}
  .fw-engine{width:82%;margin:12px auto}
  .fw-core>svg,.fw-core .fw-brand-mark{width:40%}.fw-core b{font-size:15px}
  .fw-link{width:40px;height:78px;margin:4px auto}
  .fw-link>svg{rotate:90deg;width:64px}
  .fw-trail{left:17px;right:auto;top:0;width:6px;height:100%;transform-origin:top;rotate:0deg;background:linear-gradient(#2f6bff00,#5d8bff,#c4a8ff);animation-name:fw-trail-y}
  .fw-trail.b{animation-name:fw-trail-y2}
  .fw-run{animation-name:fw-down}.fw-run.b{animation-name:fw-down2}
  .fw-run::after{left:3px;top:-20px}
}
.fw.paused *,.fw.paused *::before,.fw.paused *::after{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){.fw *,.fw *::before,.fw *::after{animation:none!important;transition:none!important}.fw-stage{transform:none}}
      `}</style>

      <div className="fw-flow">
        <div ref={inCardRef} className="fw-card fw-in">
          <div className="fw-doc">
            <span>{inExt}</span>
          </div>
        </div>

        <div className="fw-link" aria-hidden="true">
          <svg viewBox="0 0 80 24" fill="none" stroke="#3d7bff" strokeWidth="3" strokeLinecap="round">
            <path d="M2 12H70" />
            <polyline points="66,4 76,12 66,20" />
          </svg>
          <div className="fw-trail" />
          <div className="fw-run" data-ext={inExt} />
        </div>

        <div className="min-w-0">
          <div ref={engineRef} className="fw-engine">
            <div ref={stageRef} className="fw-stage">
              <div className="fw-glow" />
              <svg width="0" height="0" className="absolute" aria-hidden="true">
                <defs>
                  <linearGradient id="fwg" x2="1" y2="1">
                    <stop stopColor="#2f6bff" />
                    <stop offset="1" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="fw-plate" />
              <div className="fw-wave" />
              <div className="fw-orbit o1" aria-hidden="true">
                <svg viewBox="0 0 300 300" fill="none">
                  <circle
                    cx="150"
                    cy="150"
                    r="146"
                    stroke="url(#fwg)"
                    strokeWidth="2"
                    strokeDasharray="200 30 60 30"
                    strokeLinecap="round"
                  />
                  <circle cx="296" cy="150" r="6" fill="#7fb0ff" />
                </svg>
              </div>
              <div className="fw-orbit o2" aria-hidden="true">
                <svg viewBox="0 0 300 300" fill="none">
                  <circle
                    cx="150"
                    cy="150"
                    r="132"
                    stroke="url(#fwg)"
                    strokeWidth="4"
                    strokeDasharray="240 90"
                    strokeLinecap="round"
                  />
                  <circle cx="282" cy="150" r="6" fill="#7fb0ff" />
                </svg>
              </div>
              <i className="fw-p" style={{ left: "14%", top: "22%" }} />
              <i className="fw-p" style={{ right: "12%", top: "30%", animationDelay: "-1s" }} />
              <i className="fw-p" style={{ left: "22%", bottom: "12%", animationDelay: "-2s" }} />
              <i className="fw-p" style={{ right: "24%", bottom: "8%", animationDelay: "-.5s" }} />
              <div className="fw-core">
                <BrandMark size={56} className="fw-brand-mark" />
                <b>FilesWow</b>
              </div>
            </div>
          </div>
        </div>

        <div className="fw-link" aria-hidden="true">
          <svg viewBox="0 0 80 24" fill="none" stroke="#8b5cf6" strokeWidth="3" strokeLinecap="round">
            <path d="M2 12H70" />
            <polyline points="66,4 76,12 66,20" />
          </svg>
          <div className="fw-trail b" />
          <div className="fw-run b" data-ext={outExt} />
        </div>

        <div className="fw-card fw-out">
          <div className="fw-doc">
            <span>{outExt}</span>
            <svg className="fw-check" viewBox="0 0 36 36" aria-hidden="true">
              <path
                d="M10 19l5 5 11-12"
                fill="none"
                stroke="#fff"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
