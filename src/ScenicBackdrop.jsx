import { useEffect, useRef } from 'react';

const smoothstep = (edge0, edge1, value) => {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

function PerspectiveDotField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return undefined;

    const draw = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const context = canvas.getContext('2d');
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const columnSpacing = width / 64;
      const columnCount = Math.ceil(width / columnSpacing);
      const rowCount = 68;

      for (let row = 1; row <= rowCount; row += 1) {
        const depth = row / rowCount;
        const perspective = Math.pow(depth, 2.05);
        const y = perspective * height;
        const distanceFade = smoothstep(0.018, 0.2, perspective);
        const nearFade = 1 - smoothstep(0.76, 1, perspective) * 0.7;
        const radiusX = 0.34 + perspective * 0.9;
        const radiusY = radiusX * 1.55;

        for (let column = 0; column <= columnCount; column += 1) {
          const bottomX = column * columnSpacing;
          const x = centerX + (bottomX - centerX) * perspective;
          const edgeDistance = Math.abs(bottomX - centerX) / centerX;
          const edgeFade = 1 - smoothstep(0.68, 1, edgeDistance) * 0.9;
          const alpha = 0.88 * distanceFade * nearFade * edgeFade;
          if (alpha < 0.015) continue;

          context.beginPath();
          context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
          context.fillStyle = `rgba(218, 246, 255, ${alpha})`;
          context.fill();
        }
      }
    };

    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(container);
    draw();

    return () => resizeObserver.disconnect();
  }, []);

  return <canvas ref={canvasRef} className="route-dots" />;
}

export default function ScenicBackdrop() {
  const backgroundImage = `url("${import.meta.env.BASE_URL}polar-background.png")`;

  return (
    <div className="scenic-backdrop" style={{ '--polar-background': backgroundImage }} aria-hidden="true">
      <div className="fsd-route-ground">
        <PerspectiveDotField />
        <span className="route-center" />
        <span className="route-line route-line-left" />
        <span className="route-line route-line-right" />
      </div>
    </div>
  );
}
