import React, { useEffect, useRef } from 'react';

export default function BackgroundEffects() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const particles = [];
    const COUNT = 45;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.0 + 0.2,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1,
        alpha: Math.random() * 0.3 + 0.05,
        // Red dominant, occasional orange
        color: Math.random() > 0.7 ? '#F97316' : '#DC2626',
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Radial gradient — red on left
      const g1 = ctx.createRadialGradient(canvas.width * 0.15, canvas.height * 0.5, 0, canvas.width * 0.15, canvas.height * 0.5, 600);
      g1.addColorStop(0, 'rgba(220,38,38,0.06)');
      g1.addColorStop(1, 'transparent');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Darker radial on right
      const g2 = ctx.createRadialGradient(canvas.width * 0.85, canvas.height * 0.3, 0, canvas.width * 0.85, canvas.height * 0.3, 400);
      g2.addColorStop(0, 'rgba(220,38,38,0.03)');
      g2.addColorStop(1, 'transparent');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Particles
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }} />

      {/* Fine grid */}
      <div className="fixed inset-0 pointer-events-none bg-grid-fine" style={{ zIndex: 0, opacity: 0.7 }} />

      {/* Coarse grid */}
      <div className="fixed inset-0 pointer-events-none bg-grid" style={{ zIndex: 0, opacity: 0.5 }} />

      {/* Diagonal lines */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 0,
          backgroundImage: 'repeating-linear-gradient(135deg, rgba(220,38,38,0.015) 0px, rgba(220,38,38,0.015) 1px, transparent 1px, transparent 80px)',
        }}
      />

      {/* Scan line */}
      <div className="fixed inset-0 pointer-events-none scanlines" style={{ zIndex: 0 }} />

      {/* Bottom vignette */}
      <div
        className="fixed bottom-0 left-0 right-0 pointer-events-none"
        style={{
          height: 200,
          background: 'linear-gradient(transparent, rgba(4,5,8,0.4))',
          zIndex: 0,
        }}
      />
    </>
  );
}
