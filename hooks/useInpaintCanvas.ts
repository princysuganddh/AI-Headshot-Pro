import { useRef, useState, useEffect, useCallback } from 'react';

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  brushSize: number;
}

interface UseInpaintCanvasProps {
  width: number;
  height: number;
  onMaskChange: (mask: string | null) => void;
  brushSize: number;
}

export function useInpaintCanvas({ width, height, onMaskChange, brushSize }: UseInpaintCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const currentStrokeRef = useRef<Stroke | null>(null);
  
  // Zoom & Pan State
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const lastPanRef = useRef<Point | null>(null);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, [width, height]);

  const redrawCanvas = useCallback((strokesToDraw: Stroke[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'white';

    strokesToDraw.forEach(stroke => {
      if (stroke.points.length === 0) return;
      
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(stroke.points[0].x, stroke.points[0].y, stroke.brushSize / 2, 0, Math.PI * 2);
      ctx.fill();

      if (stroke.points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        ctx.lineWidth = stroke.brushSize;
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
      }
    });
  }, []);

  const saveHistory = useCallback(() => {
    if (currentStrokeRef.current) {
      setStrokes(prev => {
        const newStrokes = prev.slice(0, historyIndex + 1);
        return [...newStrokes, currentStrokeRef.current!];
      });
      setHistoryIndex(prev => prev + 1);
      currentStrokeRef.current = null;
    }
  }, [historyIndex]);

  // Debounced mask notification to prevent UI stutter
  useEffect(() => {
    const timer = setTimeout(() => {
      const canvas = canvasRef.current;
      if (canvas && historyIndex >= 0) {
        onMaskChange(canvas.toDataURL('image/png'));
      } else if (historyIndex === -1) {
        onMaskChange(null);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [historyIndex, onMaskChange]);

  const undo = useCallback(() => {
    if (historyIndex <= 0) {
      // Clear if at start
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setHistoryIndex(-1);
      }
      return;
    }

    const newIndex = historyIndex - 1;
    setHistoryIndex(newIndex);
    redrawCanvas(strokes.slice(0, newIndex + 1));
  }, [strokes, historyIndex, redrawCanvas]);

  const redo = useCallback(() => {
    if (historyIndex >= strokes.length - 1) return;

    const newIndex = historyIndex + 1;
    setHistoryIndex(newIndex);
    redrawCanvas(strokes.slice(0, newIndex + 1));
  }, [strokes, historyIndex, redrawCanvas]);

  // Coordinate Mapping
  const getCanvasCoordinates = (e: React.MouseEvent | React.TouchEvent): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    // Calculate position relative to the displayed element
    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);

    return { x, y };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    // If spacebar is held or middle click, start panning instead
    if (('button' in e && e.button === 1) || (e as any).altKey) {
      setIsPanning(true);
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      lastPanRef.current = { x: clientX, y: clientY };
      return;
    }

    setIsDrawing(true);
    const coords = getCanvasCoordinates(e);
    if (!coords) return;

    currentStrokeRef.current = { points: [coords], brushSize };

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (isPanning && lastPanRef.current) {
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      
      const dx = clientX - lastPanRef.current.x;
      const dy = clientY - lastPanRef.current.y;
      
      setOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      lastPanRef.current = { x: clientX, y: clientY };
      return;
    }

    if (!isDrawing) return;
    const coords = getCanvasCoordinates(e);
    if (!coords) return;

    currentStrokeRef.current?.points.push(coords);

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.lineTo(coords.x, coords.y);
      ctx.strokeStyle = 'white';
      ctx.lineWidth = brushSize;
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    if (isPanning) {
      setIsPanning(false);
      lastPanRef.current = null;
      return;
    }
    if (isDrawing) {
      setIsDrawing(false);
      saveHistory();
    }
  };

  const zoomIn = () => setScale(s => Math.min(s * 1.2, 5));
  const zoomOut = () => setScale(s => Math.max(s / 1.2, 0.5));
  const resetZoom = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const getMaskDataUrl = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas && historyIndex >= 0) {
      return canvas.toDataURL('image/png');
    }
    return null;
  }, [historyIndex]);

  return {
    canvasRef,
    startDrawing,
    draw,
    stopDrawing,
    undo,
    redo,
    getMaskDataUrl,
    canUndo: historyIndex >= 0,
    canRedo: historyIndex < strokes.length - 1,
    scale,
    offset,
    zoomIn,
    zoomOut,
    resetZoom,
    isPanning
  };
}
