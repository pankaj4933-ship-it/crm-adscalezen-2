'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Mail,
  Megaphone,
  MessageSquare,
  Phone,
  Sparkles,
  Target,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OrbitalNodeConfig {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  external?: boolean;
  orbitIndex: 0 | 1 | 2;
  initialAngle: number;
  verified?: boolean;
  accent: 'indigo' | 'emerald' | 'blue' | 'violet';
  icon: 'megaphone' | 'target' | 'book' | 'graduation' | 'whatsapp' | 'verified';
}

const ORBIT_CONFIGS = [
  { rx: 215, ry: 78, tiltDeg: -24, speed: 0.22, stroke: 'rgba(99, 102, 241, 0.42)' },
  { rx: 215, ry: 78, tiltDeg: 30, speed: -0.19, stroke: 'rgba(56, 189, 248, 0.36)' },
  { rx: 205, ry: 74, tiltDeg: 84, speed: 0.17, stroke: 'rgba(16, 185, 129, 0.38)' },
] as const;

const ORBITAL_NODES: OrbitalNodeConfig[] = [
  {
    id: 'meta-ads-setup',
    label: 'Meta Ads Setup',
    subtitle: 'One-time campaign setup (7d / 15d / 1m / Lifetime)',
    href: '/meta-ads-setup',
    orbitIndex: 0,
    initialAngle: 0.25,
    accent: 'indigo',
    icon: 'megaphone',
  },
  {
    id: 'cold-leads-buying',
    label: 'Cold Leads Buying',
    subtitle: 'Targeted Meta lead packs starting at ₹15/lead',
    href: '/quality-leads',
    orbitIndex: 0,
    initialAngle: Math.PI + 0.25,
    accent: 'emerald',
    icon: 'target',
  },
  {
    id: 'meta-ads-learnings',
    label: 'Meta Ads Learnings',
    subtitle: 'Proven ad structures & practical media-buying insights',
    href: '#services',
    orbitIndex: 1,
    initialAngle: 0.9,
    accent: 'blue',
    icon: 'book',
  },
  {
    id: 'meta-ads-masterclasses',
    label: 'Meta Ads Masterclasses',
    subtitle: 'Hands-on training for high-converting ad funnels',
    href: '#services',
    orbitIndex: 1,
    initialAngle: Math.PI + 0.9,
    accent: 'violet',
    icon: 'graduation',
  },
  {
    id: 'whatsapp-api',
    label: 'WhatsApp API',
    subtitle: 'Official Cloud CRM, broadcasts & no-code flows',
    href: 'https://crm.adscalezen.online',
    external: true,
    orbitIndex: 2,
    initialAngle: 1.4,
    accent: 'emerald',
    icon: 'whatsapp',
  },
  {
    id: 'official-meta-provider',
    label: 'Official Meta Tech Provider',
    subtitle: 'Verified Meta Business & Cloud API integration partner',
    href: '/about',
    orbitIndex: 2,
    initialAngle: Math.PI + 1.4,
    verified: true,
    accent: 'emerald',
    icon: 'verified',
  },
];

function NodeIcon({ icon }: { icon: OrbitalNodeConfig['icon'] }) {
  switch (icon) {
    case 'megaphone':
      return <Megaphone className="h-3.5 w-3.5 text-indigo-300 shrink-0" />;
    case 'target':
      return <Target className="h-3.5 w-3.5 text-emerald-300 shrink-0" />;
    case 'book':
      return <BookOpen className="h-3.5 w-3.5 text-sky-300 shrink-0" />;
    case 'graduation':
      return <GraduationCap className="h-3.5 w-3.5 text-violet-300 shrink-0" />;
    case 'whatsapp':
      return <MessageSquare className="h-3.5 w-3.5 text-emerald-300 shrink-0" />;
    case 'verified':
      return <BadgeCheck className="h-4 w-4 text-emerald-400 shrink-0" />;
  }
}

interface ProjectedPos {
  x: number;
  y: number;
  z: number;
  scale: number;
  opacity: number;
}

function projectNode(
  orbitIndex: 0 | 1 | 2,
  angle: number,
  radiusScale: number
): ProjectedPos {
  const orbit = ORBIT_CONFIGS[orbitIndex];
  const rx = orbit.rx * radiusScale;
  const ry = orbit.ry * radiusScale;
  const tilt = (orbit.tiltDeg * Math.PI) / 180;

  // Parametric point on 2D ellipse; Z depth comes from sin(angle)
  const ex = rx * Math.cos(angle);
  const ey = ry * Math.sin(angle);
  const ez = Math.sin(angle); // -1 (back) to +1 (front)

  const x = ex * Math.cos(tilt) - ey * Math.sin(tilt);
  const y = ex * Math.sin(tilt) + ey * Math.cos(tilt);

  const scale = 0.86 + (ez + 1) * 0.11; // 0.86 in back -> 1.08 in front
  const opacity = 0.72 + (ez + 1) * 0.14; // 0.72 in back -> 1.0 in front

  return { x, y, z: ez, scale, opacity };
}

export function OrbitalEcosystemHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [radiusScale, setRadiusScale] = useState(1);
  const [positions, setPositions] = useState<Record<string, ProjectedPos>>(() => {
    const initial: Record<string, ProjectedPos> = {};
    for (const node of ORBITAL_NODES) {
      initial[node.id] = projectNode(node.orbitIndex, node.initialAngle, 1);
    }
    return initial;
  });

  const hoveredRef = useRef<string | null>(null);
  const radiusScaleRef = useRef(1);

  useEffect(() => {
    hoveredRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    radiusScaleRef.current = radiusScale;
  }, [radiusScale]);

  // Responsive orbit radius scaling for mobile vs desktop
  useEffect(() => {
    const updateScale = () => {
      const w = containerRef.current?.clientWidth ?? 520;
      const next = Math.min(1, Math.max(0.62, w / 520));
      setRadiusScale(next);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Smooth 60fps orbital loop (pauses while user hovers a node)
  useEffect(() => {
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!hoveredRef.current) {
        elapsed += dt;
        const nextPos: Record<string, ProjectedPos> = {};
        const rs = radiusScaleRef.current;
        for (const node of ORBITAL_NODES) {
          const orbit = ORBIT_CONFIGS[node.orbitIndex];
          const angle = node.initialAngle + elapsed * orbit.speed;
          nextPos[node.id] = projectNode(node.orbitIndex, angle, rs);
        }
        setPositions(nextPos);
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const hoveredNode = ORBITAL_NODES.find((n) => n.id === hoveredId) || null;

  return (
    <section className="relative bg-[#070B14] text-white overflow-hidden border-b border-slate-800/80">
      {/* Ambient SaaS Radial Glows & Subtle Grid */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.35) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <div className="absolute -top-32 left-1/4 w-[520px] h-[520px] rounded-full bg-indigo-600/20 blur-[140px]" />
        <div className="absolute top-1/3 right-1/6 w-[440px] h-[440px] rounded-full bg-emerald-500/15 blur-[140px]" />
        <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[600px] h-[340px] rounded-full bg-blue-600/15 blur-[150px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left Column: High-Contrast SaaS Copy & CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start text-left z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/35 bg-indigo-500/10 text-indigo-200 text-xs font-semibold mb-5">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>Performance Digital Agency &amp; Automation</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-white font-bold">AdScaleZen</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-white leading-[1.1]">
              Scale Your Business With{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">
                Smarter Digital Growth
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Performance-driven Meta Ads setup, targeted lead buying, WhatsApp Cloud API automation, and growth systems built around your business goals.
            </p>

            {/* Primary CTAs */}
            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <Link href="/meta-ads-setup">
                <Button className="w-full sm:w-auto h-12 px-6 text-sm bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold shadow-lg shadow-indigo-600/30 rounded-xl flex items-center justify-center gap-2">
                  <span>Meta Ads Setup</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/quality-leads">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-6 text-sm border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 font-bold rounded-xl"
                >
                  Cold Leads Buying
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-5 text-sm border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-slate-200 font-semibold rounded-xl"
                >
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Direct Contact Pill */}
            <div className="mt-7 p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 w-full max-w-lg backdrop-blur-md">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Talk to our team
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-semibold text-slate-200">
                <a
                  href="tel:+919166763655"
                  className="inline-flex items-center gap-2 hover:text-emerald-300 transition-colors py-1 px-2.5 rounded-lg bg-slate-800/70"
                >
                  <Phone className="h-3.5 w-3.5 text-emerald-400" />
                  <span>+91 9166763655</span>
                </a>
                <a
                  href="mailto:adscalezenonline@gmail.com"
                  className="inline-flex items-center gap-2 hover:text-indigo-300 transition-colors py-1 px-2.5 rounded-lg bg-slate-800/70"
                >
                  <Mail className="h-3.5 w-3.5 text-indigo-400" />
                  <span className="truncate">adscalezenonline@gmail.com</span>
                </a>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-400">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Official Meta Tech Provider • Transparent Fee Breakdown • Dedicated Support</span>
            </div>
          </div>

          {/* Right Column: Interactive 3D Atom / Orbital Ecosystem */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center">
            <div
              ref={containerRef}
              className="relative w-full max-w-[540px] h-[360px] sm:h-[460px] flex items-center justify-center select-none overflow-hidden"
            >
              {/* SVG 3D Elliptical Orbits */}
              <svg
                viewBox="-260 -230 520 460"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(99, 102, 241, 0.45)" />
                    <stop offset="55%" stopColor="rgba(16, 185, 129, 0.16)" />
                    <stop offset="100%" stopColor="rgba(7, 11, 20, 0)" />
                  </radialGradient>
                </defs>
                <circle cx="0" cy="0" r="155" fill="url(#coreGlow)" />
                {ORBIT_CONFIGS.map((orbit, idx) => (
                  <g key={idx} transform={`rotate(${orbit.tiltDeg})`}>
                    <ellipse
                      cx="0"
                      cy="0"
                      rx={orbit.rx}
                      ry={orbit.ry}
                      fill="none"
                      stroke={orbit.stroke}
                      strokeWidth="1.5"
                      strokeDasharray={idx === 1 ? '6 6' : undefined}
                    />
                  </g>
                ))}
              </svg>

              {/* Center Nucleus (3D Glowing Sphere/Core) */}
              <div
                className="relative z-20 flex flex-col items-center justify-center text-center rounded-full w-40 h-40 sm:w-48 sm:h-48 p-4 border border-indigo-400/50 shadow-[0_0_65px_rgba(99,102,241,0.45),inset_0_0_32px_rgba(16,185,129,0.28)]"
                style={{
                  background:
                    'radial-gradient(circle at 32% 28%, rgba(99, 102, 241, 0.55), rgba(15, 23, 42, 0.96) 62%, rgba(7, 11, 20, 1) 100%)',
                }}
              >
                <div className="absolute -inset-2 rounded-full border border-emerald-400/20 animate-pulse pointer-events-none" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300/90 mb-1">
                  Ecosystem Core
                </span>
                <div className="text-lg sm:text-xl font-black tracking-tight bg-gradient-to-r from-white via-indigo-100 to-emerald-200 bg-clip-text text-transparent">
                  AdScaleZen
                </div>
                <div className="mt-1.5 h-px w-16 bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />
                <div className="mt-1.5 text-[10px] sm:text-[11px] font-semibold text-slate-200 leading-tight">
                  Pankaj Swami
                </div>
                <div className="text-[9px] sm:text-[10px] font-medium text-indigo-300">
                  CEO &amp; Founder
                </div>
              </div>

              {/* 6 Interactive Orbiting Nodes (Billboarded — Always Upright & Readable) */}
              {ORBITAL_NODES.map((node) => {
                const pos = positions[node.id] || { x: 0, y: 0, z: 0, scale: 1, opacity: 1 };
                const isHovered = hoveredId === node.id;
                const zIndex = isHovered ? 40 : pos.z >= 0 ? 30 : 10;

                const pillStyle = node.verified
                  ? 'border-emerald-400/70 bg-emerald-950/90 text-emerald-100 shadow-[0_0_24px_rgba(16,185,129,0.45)]'
                  : node.accent === 'emerald'
                  ? 'border-emerald-400/45 bg-slate-900/90 text-white shadow-[0_0_18px_rgba(16,185,129,0.22)] hover:border-emerald-300'
                  : node.accent === 'blue'
                  ? 'border-sky-400/45 bg-slate-900/90 text-white shadow-[0_0_18px_rgba(56,189,248,0.22)] hover:border-sky-300'
                  : node.accent === 'violet'
                  ? 'border-violet-400/45 bg-slate-900/90 text-white shadow-[0_0_18px_rgba(139,92,246,0.22)] hover:border-violet-300'
                  : 'border-indigo-400/45 bg-slate-900/90 text-white shadow-[0_0_18px_rgba(99,102,241,0.25)] hover:border-indigo-300';

                const content = (
                  <div
                    className={`group flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full border backdrop-blur-md transition-all duration-200 cursor-pointer whitespace-nowrap ${pillStyle} ${
                      isHovered ? 'ring-2 ring-white/40 scale-105' : ''
                    }`}
                  >
                    <NodeIcon icon={node.icon} />
                    <span className="text-[11px] sm:text-xs font-bold tracking-tight">
                      {node.label}
                    </span>
                    {node.verified && (
                      <span className="ml-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 px-1.5 py-0.2 text-[9px] font-extrabold uppercase tracking-wider text-emerald-300">
                        Verified
                      </span>
                    )}
                  </div>
                );

                return (
                  <div
                    key={node.id}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      zIndex,
                      opacity: isHovered ? 1 : pos.opacity,
                      transform: `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${isHovered ? 1.08 : pos.scale.toFixed(3)})`,
                      willChange: 'transform',
                    }}
                  >
                    {node.external ? (
                      <a href={node.href} target="_blank" rel="noopener noreferrer">
                        {content}
                      </a>
                    ) : (
                      <Link href={node.href}>{content}</Link>
                    )}
                  </div>
                );
              })}

              {/* Subtle Hover Tooltip */}
              {hoveredNode && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full bg-slate-900/95 border border-slate-700 text-[11px] text-slate-200 shadow-xl whitespace-nowrap pointer-events-none">
                  <span className="font-bold text-white">{hoveredNode.label}:</span>{' '}
                  <span className="text-slate-300">{hoveredNode.subtitle}</span>
                </div>
              )}
            </div>

            <p className="mt-1 text-[11px] text-slate-400 text-center">
              Hover any orbiting node to pause &amp; inspect &bull; Click to explore
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
