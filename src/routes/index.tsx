import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState, useCallback } from 'react'

export const Route = createFileRoute('/')({
  component: BirthdayGreeting,
})

const PHOTOS = [
  { src: 'https://picsum.photos/seed/bday1/600/400', caption: 'Adventures await' },
  { src: 'https://picsum.photos/seed/bday2/600/400', caption: 'Golden moments' },
  { src: 'https://picsum.photos/seed/bday3/600/400', caption: 'Sunlit paths' },
  { src: 'https://picsum.photos/seed/bday4/600/400', caption: 'Wild & free' },
  { src: 'https://picsum.photos/seed/bday5/600/400', caption: 'Into the horizon' },
  { src: 'https://picsum.photos/seed/bday6/600/400', caption: 'Cherished days' },
]

// Web Audio birthday tune: Happy Birthday melody
const MELODY: [number, number][] = [
  [261.63, 0.3], [261.63, 0.15], [293.66, 0.45], [261.63, 0.45],
  [349.23, 0.45], [329.63, 0.9],
  [261.63, 0.3], [261.63, 0.15], [293.66, 0.45], [261.63, 0.45],
  [392.00, 0.45], [349.23, 0.9],
  [261.63, 0.3], [261.63, 0.15], [523.25, 0.45], [440.00, 0.45],
  [349.23, 0.45], [329.63, 0.45], [293.66, 0.9],
  [466.16, 0.3], [466.16, 0.15], [440.00, 0.45], [349.23, 0.45],
  [392.00, 0.45], [349.23, 0.9],
]

function useBirthdayMusic() {
  const ctxRef = useRef<AudioContext | null>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const stopRef = useRef(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const totalDuration = MELODY.reduce((s, [, d]) => s + d + 0.05, 0)

  const play = useCallback(async () => {
    if (playing) return
    stopRef.current = false
    const ctx = new AudioContext()
    ctxRef.current = ctx
    setPlaying(true)

    let t = ctx.currentTime
    const startTime = t
    for (const [freq, dur] of MELODY) {
      if (stopRef.current) break
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.4, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur)
      osc.start(t)
      osc.stop(t + dur + 0.05)
      t += dur + 0.05
    }

    intervalRef.current = setInterval(() => {
      const elapsed = ctx.currentTime - startTime
      setProgress(Math.min(elapsed / totalDuration, 1))
      if (elapsed >= totalDuration) {
        clearInterval(intervalRef.current!)
        setPlaying(false)
        setProgress(0)
        ctx.close()
      }
    }, 100)
  }, [playing, totalDuration])

  const stop = useCallback(() => {
    stopRef.current = true
    if (intervalRef.current) clearInterval(intervalRef.current)
    ctxRef.current?.close()
    setPlaying(false)
    setProgress(0)
  }, [])

  return { play, stop, playing, progress }
}

function Confetti({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<any[]>([])
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const colors = ['#f9c74f', '#f3722c', '#f94144', '#90be6d', '#43aa8b', '#577590', '#e9c46a', '#f4a261', '#e76f51', '#a8dadc']
    const shapes = ['circle', 'rect', 'triangle']

    for (let i = 0; i < 160; i++) {
      particlesRef.current.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 300,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        size: 6 + Math.random() * 10,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.2,
        opacity: 0.9 + Math.random() * 0.1,
      })
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particlesRef.current = particlesRef.current.filter(p => p.y < canvas.height + 40)
      for (const p of particlesRef.current) {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.05
        p.rotation += p.spin
        ctx.save()
        ctx.globalAlpha = p.opacity
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.fillStyle = p.color
        if (p.shape === 'circle') {
          ctx.beginPath()
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
        } else {
          ctx.beginPath()
          ctx.moveTo(0, -p.size / 2)
          ctx.lineTo(p.size / 2, p.size / 2)
          ctx.lineTo(-p.size / 2, p.size / 2)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      }
      if (particlesRef.current.length > 0) rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => {
      cancelAnimationFrame(rafRef.current)
      particlesRef.current = []
    }
  }, [active])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      style={{ display: active ? 'block' : 'none' }}
    />
  )
}

function Balloon({ color, delay, left }: { color: string; delay: number; left: string }) {
  return (
    <div
      className="absolute bottom-0 pointer-events-none"
      style={{
        left,
        animationDelay: `${delay}s`,
        animation: 'floatUp 8s ease-in-out infinite',
        animationDelay: `${delay}s`,
      }}
    >
      <svg width="48" height="64" viewBox="0 0 48 64" fill="none">
        <ellipse cx="24" cy="26" rx="20" ry="24" fill={color} opacity="0.85" />
        <ellipse cx="17" cy="16" rx="5" ry="7" fill="white" opacity="0.25" />
        <path d="M24 50 Q22 56 24 62 Q26 56 24 50" stroke={color} strokeWidth="1.5" fill="none" />
        <line x1="24" y1="50" x2="24" y2="50" stroke={color} strokeWidth="2" />
      </svg>
    </div>
  )
}

function Star({ top, left, size, delay }: { top: string; left: string; size: number; delay: number }) {
  return (
    <div
      className="absolute pointer-events-none"
      style={{ top, left, animationDelay: `${delay}s`, animation: 'twinkle 2.5s ease-in-out infinite' }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24">
        <polygon
          points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
          fill="#f9c74f"
          stroke="#f3722c"
          strokeWidth="0.5"
        />
      </svg>
    </div>
  )
}

function PhotoCard({ src, caption, index }: { src: string; caption: string; index: number }) {
  const [loaded, setLoaded] = useState(false)
  const isOdd = index % 2 === 1
  return (
    <div
      className="relative group"
      style={{
        transform: `rotate(${isOdd ? '-2.5deg' : '2deg'})`,
        transition: 'transform 0.3s ease',
        marginTop: index > 0 ? (isOdd ? '-12px' : '8px') : '0',
      }}
      onMouseEnter={e => (e.currentTarget.style.transform = 'rotate(0deg) scale(1.04)')}
      onMouseLeave={e => (e.currentTarget.style.transform = `rotate(${isOdd ? '-2.5deg' : '2deg'})`)}
    >
      <div
        className="bg-white p-3 pb-10 shadow-2xl"
        style={{ boxShadow: '4px 6px 24px rgba(0,0,0,0.25), 0 1px 0 rgba(255,255,255,0.8) inset' }}
      >
        <div className="w-full aspect-[3/2] bg-amber-100 overflow-hidden relative">
          {!loaded && (
            <div className="absolute inset-0 bg-gradient-to-br from-amber-100 to-orange-100 animate-pulse" />
          )}
          <img
            src={src}
            alt={caption}
            className="w-full h-full object-cover"
            onLoad={() => setLoaded(true)}
            style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.4s' }}
          />
        </div>
        <p
          className="absolute bottom-2 left-0 right-0 text-center text-xs"
          style={{ fontFamily: "'Dancing Script', cursive", color: '#5c4033', fontSize: '0.75rem' }}
        >
          {caption}
        </p>
      </div>
    </div>
  )
}

function MusicPlayer({ play, stop, playing, progress }: ReturnType<typeof useBirthdayMusic>) {
  return (
    <div
      className="flex flex-col items-center gap-3 p-5 rounded-2xl"
      style={{
        background: 'rgba(255,255,255,0.12)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.25)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
      }}
    >
      <p
        className="text-xs tracking-widest uppercase"
        style={{ color: '#f9c74f', letterSpacing: '0.2em', fontFamily: 'Georgia, serif' }}
      >
        ♩ Happy Birthday Melody
      </p>

      <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.2)' }}>
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{ width: `${progress * 100}%`, background: 'linear-gradient(90deg, #f9c74f, #f3722c)' }}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={playing ? stop : play}
          className="relative w-14 h-14 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 active:scale-95"
          style={{
            background: playing
              ? 'linear-gradient(135deg, #f94144, #f3722c)'
              : 'linear-gradient(135deg, #f9c74f, #f3722c)',
            boxShadow: playing
              ? '0 0 24px rgba(249,65,68,0.6), 0 4px 12px rgba(0,0,0,0.2)'
              : '0 0 24px rgba(249,199,79,0.5), 0 4px 12px rgba(0,0,0,0.2)',
          }}
          aria-label={playing ? 'Stop music' : 'Play music'}
        >
          {playing ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white" style={{ marginLeft: '2px' }}>
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
          {playing && (
            <span
              className="absolute inset-0 rounded-full"
              style={{ animation: 'ping 1.2s ease-out infinite', background: 'rgba(249,65,68,0.4)' }}
            />
          )}
        </button>
        <div className="flex gap-1 items-end h-6">
          {[1, 2, 3, 4, 5].map(i => (
            <div
              key={i}
              className="w-1 rounded-full"
              style={{
                background: '#f9c74f',
                height: playing ? `${8 + Math.random() * 16}px` : '4px',
                transition: 'height 0.15s ease',
                animation: playing ? `waveBar 0.6s ease-in-out infinite` : 'none',
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function BirthdayGreeting() {
  const music = useBirthdayMusic()
  const [confettiActive, setConfettiActive] = useState(false)
  const [revealed, setRevealed] = useState(false)

  const handleCelebrate = () => {
    setConfettiActive(true)
    music.play()
    setTimeout(() => setConfettiActive(false), 6000)
  }

  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Dancing+Script:wght@600;700&family=Lato:wght@300;400&display=swap');

        @keyframes floatUp {
          0% { transform: translateY(0) rotate(-3deg); }
          33% { transform: translateY(-60px) rotate(3deg); }
          66% { transform: translateY(-30px) rotate(-2deg); }
          100% { transform: translateY(0) rotate(-3deg); }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.7) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.1) rotate(15deg); }
        }
        @keyframes ping {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes waveBar {
          0%, 100% { transform: scaleY(0.5); }
          50% { transform: scaleY(1.4); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(32px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0%, 100% { background-position: -200% center; }
          50% { background-position: 200% center; }
        }
        @keyframes gentlePulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.03); }
        }
        .fade-up {
          animation: fadeSlideUp 0.8s ease forwards;
          opacity: 0;
        }
        .shimmer-text {
          background: linear-gradient(90deg, #f9c74f 0%, #f8edeb 30%, #f3722c 50%, #f8edeb 70%, #f9c74f 100%);
          background-size: 300% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }
      `}</style>

      <Confetti active={confettiActive} />

      {/* Background */}
      <div
        className="min-h-screen relative overflow-hidden"
        style={{
          background: 'linear-gradient(160deg, #1a0533 0%, #3d0f6b 30%, #6b1e8c 55%, #9b2c5a 80%, #c44b2e 100%)',
        }}
      >
        {/* Noise texture overlay */}
        <div
          className="fixed inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.4'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Stars */}
        {[
          { top: '8%', left: '5%', size: 18, delay: 0 },
          { top: '15%', left: '88%', size: 14, delay: 0.7 },
          { top: '25%', left: '75%', size: 22, delay: 1.2 },
          { top: '40%', left: '3%', size: 16, delay: 0.4 },
          { top: '55%', left: '92%', size: 12, delay: 1.8 },
          { top: '70%', left: '10%', size: 20, delay: 0.9 },
          { top: '80%', left: '82%', size: 15, delay: 0.2 },
          { top: '90%', left: '50%', size: 13, delay: 1.5 },
          { top: '5%', left: '45%', size: 10, delay: 2.1 },
          { top: '35%', left: '60%', size: 17, delay: 0.6 },
        ].map((s, i) => (
          <Star key={i} {...s} />
        ))}

        {/* Balloons */}
        {[
          { color: '#f94144', delay: 0, left: '5%' },
          { color: '#f9c74f', delay: 1.5, left: '15%' },
          { color: '#43aa8b', delay: 0.7, left: '80%' },
          { color: '#577590', delay: 2.1, left: '91%' },
          { color: '#f3722c', delay: 1.1, left: '50%' },
        ].map((b, i) => (
          <Balloon key={i} {...b} />
        ))}

        {/* Hero Section */}
        <div className="relative z-10 flex flex-col items-center pt-20 pb-10 px-4">
          {/* Date tag */}
          <div
            className="mb-6 fade-up"
            style={{
              animationDelay: '0.1s',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '100px',
              padding: '6px 20px',
              color: 'rgba(255,255,255,0.7)',
              fontFamily: 'Lato, sans-serif',
              fontSize: '0.75rem',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
            }}
          >
            May 3rd · A Day to Celebrate
          </div>

          {/* Main heading */}
          <h1
            className="shimmer-text fade-up text-center leading-none mb-2"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(3.5rem, 10vw, 8rem)',
              fontWeight: 900,
              animationDelay: '0.25s',
              textShadow: 'none',
              letterSpacing: '-0.02em',
            }}
          >
            Happy
          </h1>
          <h1
            className="shimmer-text fade-up text-center leading-none mb-6"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(3.5rem, 10vw, 8rem)',
              fontWeight: 900,
              fontStyle: 'italic',
              animationDelay: '0.4s',
              letterSpacing: '-0.02em',
            }}
          >
            Birthday
          </h1>

          {/* Decorative divider */}
          <div className="fade-up flex items-center gap-4 mb-8" style={{ animationDelay: '0.55s' }}>
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, transparent, #f9c74f)' }} />
            <svg width="28" height="28" viewBox="0 0 24 24" fill="#f9c74f">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, #f9c74f, transparent)' }} />
          </div>

          {/* Message */}
          <div
            className="fade-up max-w-2xl text-center mb-10 px-4"
            style={{ animationDelay: '0.7s' }}
          >
            <p
              style={{
                fontFamily: "'Dancing Script', cursive",
                fontSize: 'clamp(1.3rem, 3vw, 1.75rem)',
                color: 'rgba(255,240,210,0.95)',
                lineHeight: 1.65,
                textShadow: '0 2px 8px rgba(0,0,0,0.3)',
              }}
            >
              Today the world is brighter because you're in it.
              May this year bring you everything your heart has been quietly
              dreaming of — adventures that take your breath away,
              laughter that fills every room, and love that never runs out.
            </p>
            <p
              className="mt-4"
              style={{
                fontFamily: "'Dancing Script', cursive",
                fontSize: 'clamp(1rem, 2.5vw, 1.35rem)',
                color: 'rgba(249,199,79,0.9)',
                fontStyle: 'italic',
              }}
            >
              Here's to another trip around the sun, luminous as ever. 🌟
            </p>
          </div>

          {/* Celebrate button */}
          <button
            onClick={handleCelebrate}
            className="fade-up relative cursor-pointer transition-all duration-200 active:scale-95"
            style={{
              animationDelay: '0.85s',
              fontFamily: 'Lato, sans-serif',
              fontWeight: 400,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              fontSize: '0.8rem',
              color: '#1a0533',
              background: 'linear-gradient(135deg, #f9c74f, #f3722c)',
              border: 'none',
              borderRadius: '100px',
              padding: '14px 36px',
              boxShadow: '0 0 32px rgba(249,199,79,0.5), 0 4px 16px rgba(0,0,0,0.25)',
              animation: 'gentlePulse 2.5s ease-in-out infinite, fadeSlideUp 0.8s ease 0.85s forwards',
              opacity: 0,
            }}
          >
            Celebrate!
          </button>
        </div>

        {/* Music Player */}
        <div className="relative z-10 flex justify-center px-4 mb-16 fade-up" style={{ animationDelay: '1s' }}>
          <div className="w-full max-w-xs">
            <MusicPlayer {...music} />
          </div>
        </div>

        {/* Photo Gallery */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 mb-20">
          <h2
            className="text-center mb-10 fade-up"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
              fontWeight: 700,
              fontStyle: 'italic',
              color: 'rgba(255,240,210,0.9)',
              animationDelay: '1.1s',
            }}
          >
            A Gallery of Beautiful Moments
          </h2>

          <div
            className="grid gap-6"
            style={{
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            }}
          >
            {PHOTOS.map((photo, i) => (
              <div
                key={i}
                className="fade-up"
                style={{ animationDelay: `${1.2 + i * 0.12}s` }}
              >
                <PhotoCard src={photo.src} caption={photo.caption} index={i} />
              </div>
            ))}
          </div>
        </div>

        {/* Closing wish */}
        <div className="relative z-10 text-center pb-20 px-4 fade-up" style={{ animationDelay: '1.9s' }}>
          <div
            className="inline-block rounded-3xl px-10 py-8 max-w-lg"
            style={{
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.15)',
              backdropFilter: 'blur(16px)',
            }}
          >
            <p
              style={{
                fontFamily: "'Dancing Script', cursive",
                fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
                color: 'rgba(255,240,210,0.9)',
                lineHeight: 1.7,
              }}
            >
              "The secret to staying young is to live honestly,
              eat slowly, and <em>lie about your age</em>."
            </p>
            <p
              className="mt-3"
              style={{
                fontFamily: 'Lato, sans-serif',
                fontWeight: 300,
                fontSize: '0.75rem',
                color: 'rgba(249,199,79,0.7)',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
              }}
            >
              — Lucille Ball
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
