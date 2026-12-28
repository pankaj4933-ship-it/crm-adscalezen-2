'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  ExternalLink,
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
  accent: 'purple' | 'emerald' | 'blue' | 'indigo';
  icon: 'megaphone' | 'target' | 'book' | 'graduation' | 'whatsapp' | 'verified';
}

const ORBIT_CONFIGS = [
  { rx: 215, ry: 78, tiltDeg: -24, speed: 0.22, stroke: 'rgba(124, 58, 237, 0.34)' },
  { rx: 215, ry: 78, tiltDeg: 30, speed: -0.19, stroke: 'rgba(79, 70, 229, 0.3)' },
  { rx: 205, ry: 74, tiltDeg: 84, speed: 0.17, stroke: 'rgba(16, 185, 129, 0.34)' },
] as const;

const ORBITAL_NODES: OrbitalNodeConfig[] = [
  {
    id: 'meta-ads-setup',
    label: 'Meta Ads Setup',
    subtitle: 'One-time campaign setup (7d / 15d / 1m / Lifetime)',
    href: '/meta-ads-setup',
    orbitIndex: 0,
    initialAngle: 0.25,
    accent: 'purple',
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
    subtitle: 'Coming Soon — ad structures & media-buying guides',
    href: '/meta-ads-learnings',
    orbitIndex: 1,
    initialAngle: 0.9,
    accent: 'blue',
    icon: 'book',
  },
  {
    id: 'meta-ads-masterclasses',
    label: 'Meta Ads Masterclasses',
    subtitle: 'Coming Soon — hands-on ad funnel masterclasses',
    href: '/meta-ads-masterclasses',
    orbitIndex: 1,
    initialAngle: Math.PI + 0.9,
    accent: 'indigo',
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
      return <Megaphone className="h-3.5 w-3.5 text-purple-600 shrink-0" />;
    case 'target':
      return <Target className="h-3.5 w-3.5 text-emerald-600 shrink-0" />;
    case 'book':
      return <BookOpen className="h-3.5 w-3.5 text-blue-600 shrink-0" />;
    case 'graduation':
      return <GraduationCap className="h-3.5 w-3.5 text-indigo-600 shrink-0" />;
    case 'whatsapp':
      return <MessageSquare className="h-3.5 w-3.5 text-emerald-600 shrink-0" />;
    case 'verified':
      return <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0" />;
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

  const ex = rx * Math.cos(angle);
  const ey = ry * Math.sin(angle);
  const ez = Math.sin(angle);

  const x = ex * Math.cos(tilt) - ey * Math.sin(tilt);
  const y = ex * Math.sin(tilt) + ey * Math.cos(tilt);

  const scale = 0.86 + (ez + 1) * 0.11;
  const opacity = 0.78 + (ez + 1) * 0.11;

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
    <section className="relative pt-10 pb-16 md:pt-16 md:pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
        {/* Left Column: Matching Site Light Theme Copy & CTAs */}
        <div className="lg:col-span-6 flex flex-col items-start text-left z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-purple-200 bg-purple-50/90 text-purple-700 text-xs font-semibold mb-5 shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-purple-600" />
            <span>Performance Digital Agency &amp; Automation</span>
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
            <span className="text-purple-950 font-bold">AdScaleZen</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-slate-900 leading-[1.12]">
            Scale Your Business With{' '}
            <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Smarter Digital Growth
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            Performance-driven Meta Ads setup, targeted lead buying, WhatsApp Cloud API automation, and growth services designed around your business goals.
          </p>

          <div className="mt-7 space-y-3 w-full sm:w-auto">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <Link href="/meta-ads-setup">
                <Button className="w-full sm:w-auto h-12 px-6 text-sm bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold shadow-lg shadow-indigo-500/25 rounded-xl flex items-center justify-center gap-2">
                  <span>Meta Ads Setup</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/quality-leads">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-6 text-sm border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-800 font-bold rounded-xl"
                >
                  Cold Leads Buying
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-5 text-sm border-slate-300 hover:border-purple-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl shadow-xs"
                >
                  Get Started
                </Button>
              </Link>
            </div>

            <div className="flex items-center">
              <a
                href="https://crm.adscalezen.online"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <Button className="w-full sm:w-auto h-12 px-6 text-sm bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold shadow-lg shadow-emerald-600/25 rounded-xl flex items-center justify-center gap-2 border border-emerald-400/40">
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span>WhatsApp API (CRM Dashboard)</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                </Button>
              </a>
            </div>
          </div>

          <div className="mt-7 p-4 rounded-2xl bg-white/90 border border-slate-200/90 shadow-sm w-full max-w-lg">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Talk to our team
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-semibold text-slate-700">
              <a
                href="tel:+919166763655"
                className="inline-flex items-center gap-2 hover:text-purple-600 transition-colors py-1 px-2.5 rounded-lg hover:bg-purple-50"
              >
                <Phone className="h-4 w-4 text-purple-600" />
                <span>+91 9166763655</span>
              </a>
              <a
                href="mailto:adscalezenonline@gmail.com"
                className="inline-flex items-center gap-2 hover:text-purple-600 transition-colors py-1 px-2.5 rounded-lg hover:bg-purple-50"
              >
                <Mail className="h-4 w-4 text-purple-600" />
                <span className="truncate">adscalezenonline@gmail.com</span>
              </a>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Official Meta Tech Provider • Transparent Plans • Dedicated Support</span>
          </div>
        </div>

        {/* Right Column: Interactive 3D Atom / Orbital Ecosystem (Matched Light Theme) */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <div
            ref={containerRef}
            className="relative w-full max-w-[540px] h-[360px] sm:h-[460px] flex items-center justify-center select-none overflow-hidden rounded-3xl bg-gradient-to-b from-white/80 via-purple-50/40 to-indigo-50/50 border border-slate-200/80 shadow-xl shadow-indigo-500/10"
          >
            {/* SVG 3D Elliptical Orbits */}
            <svg
              viewBox="-260 -230 520 460"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="coreGlowLight" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(124, 58, 237, 0.22)" />
                  <stop offset="55%" stopColor="rgba(79, 70, 229, 0.1)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </radialGradient>
              </defs>
              <circle cx="0" cy="0" r="165" fill="url(#coreGlowLight)" />
              {ORBIT_CONFIGS.map((orbit, idx) => (
                <g key={idx} transform={`rotate(${orbit.tiltDeg})`}>
                  <ellipse
                    cx="0"
                    cy="0"
                    rx={orbit.rx}
                    ry={orbit.ry}
                    fill="none"
                    stroke={orbit.stroke}
                    strokeWidth="1.6"
                    strokeDasharray={idx === 1 ? '6 6' : undefined}
                  />
                </g>
              ))}
            </svg>

            {/* Center Nucleus (3D Glowing Sphere/Core matching purple/indigo palette) */}
            <div
              className="relative z-20 flex flex-col items-center justify-center text-center rounded-full w-40 h-40 sm:w-48 sm:h-48 p-4 border-2 border-purple-300/70 shadow-[0_18px_50px_rgba(99,102,241,0.35),inset_0_0_28px_rgba(255,255,255,0.2)]"
              style={{
                background:
                  'radial-gradient(circle at 30% 25%, #7c3aed 0%, #4338ca 52%, #1e1b4b 100%)',
              }}
            >
              <div className="absolute -inset-2 rounded-full border border-purple-400/35 animate-pulse pointer-events-none" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-200 mb-1">
                Ecosystem Core
              </span>
              <div className="text-lg sm:text-xl font-black tracking-tight text-white">
                AdScaleZen
              </div>
              <div className="mt-1.5 h-px w-16 bg-gradient-to-r from-transparent via-purple-300/70 to-transparent" />
              <div className="mt-1.5 text-[10px] sm:text-[11px] font-semibold text-purple-50 leading-tight">
                Pankaj Swami
              </div>
              <div className="text-[9px] sm:text-[10px] font-medium text-purple-200">
                CEO &amp; Founder
              </div>
            </div>

            {/* 6 Interactive Orbiting Nodes (Always Upright & Readable) */}
            {ORBITAL_NODES.map((node) => {
              const pos = positions[node.id] || { x: 0, y: 0, z: 0, scale: 1, opacity: 1 };
              const isHovered = hoveredId === node.id;
              const zIndex = isHovered ? 40 : pos.z >= 0 ? 30 : 10;

              const pillStyle = node.verified
                ? 'border-emerald-300 bg-emerald-50/95 text-emerald-950 shadow-md shadow-emerald-500/20'
                : node.accent === 'emerald'
                ? 'border-emerald-200 bg-white/95 text-slate-900 shadow-md shadow-emerald-500/10 hover:border-emerald-400'
                : node.accent === 'blue'
                ? 'border-blue-200 bg-white/95 text-slate-900 shadow-md shadow-blue-500/10 hover:border-blue-400'
                : node.accent === 'indigo'
                ? 'border-indigo-200 bg-white/95 text-slate-900 shadow-md shadow-indigo-500/10 hover:border-indigo-400'
                : 'border-purple-200 bg-white/95 text-slate-900 shadow-md shadow-purple-500/10 hover:border-purple-400';

              const content = (
                <div
                  className={`group flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full border backdrop-blur-md transition-all duration-200 cursor-pointer whitespace-nowrap ${pillStyle} ${
                    isHovered ? 'ring-2 ring-purple-400/50 scale-105 shadow-xl' : ''
                  }`}
                >
                  <NodeIcon icon={node.icon} />
                  <span className="text-[11px] sm:text-xs font-bold tracking-tight">
                    {node.label}
                  </span>
                  {node.verified && (
                    <span className="ml-0.5 rounded-full bg-emerald-600 px-1.5 py-0.2 text-[9px] font-extrabold uppercase tracking-wider text-white">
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
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full bg-slate-900/95 text-[11px] text-slate-100 shadow-lg whitespace-nowrap pointer-events-none">
                <span className="font-bold text-white">{hoveredNode.label}:</span>{' '}
                <span className="text-slate-300">{hoveredNode.subtitle}</span>
              </div>
            )}
          </div>

          <p className="mt-2 text-[11px] text-slate-500 text-center">
            Hover any orbiting node to pause &amp; inspect &bull; Click to explore
          </p>
        </div>
      </div>
    </section>
  );
}
