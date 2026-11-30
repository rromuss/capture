// A separate video track makes the recorder receive frames at the chosen size.

// Chrome can report a scaled display size while delivering a larger coded frame.
export async function sampleVideoSize(track) {
  let reader;
  let timer;
  try {
    reader = new MediaStreamTrackProcessor({ track }).readable.getReader();
    timer = setTimeout(() => { void reader.cancel().catch(() => {}); }, 500);
    const { value: frame } = await reader.read();
    if (!frame) return null;
    try {
      if (frame.codedWidth === frame.displayWidth && frame.codedHeight === frame.displayHeight) {
        return { width: frame.codedWidth, height: frame.codedHeight };
      }
    } finally {
      frame.close();
    }
  } catch {
    // The regular scaling path also supports browsers without a frame processor.
  } finally {
    clearTimeout(timer);
    if (reader) {
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  }
  return null;
}

export function drawFittedVideo(context, frame, sourceWidth, sourceHeight) {
  const { width, height } = context.canvas;
  const scale = Math.min(width / sourceWidth, height / sourceHeight);
  const w = sourceWidth * scale;
  const h = sourceHeight * scale;
  context.fillRect(0, 0, width, height);
  context.drawImage(frame, (width - w) / 2, (height - h) / 2, w, h);
}

function scaledFrameStream(track, size, onError) {
  let input;
  let output;
  let worker;
  function close() {
    worker?.terminate();
    input?.stop();
    output?.stop();
  }
  try {
    input = track.clone();
    output = new MediaStreamTrackGenerator({ kind: 'video' });
    const { readable } = new MediaStreamTrackProcessor({ track: input });
    const { writable } = output;
    worker = new Worker(new URL('./videoRecordingWorker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => onError(data);
    worker.onerror = (event) => {
      event.preventDefault();
      onError(event.message);
    };
    worker.postMessage({ readable, writable, ...size }, [readable, writable]);
    return { stream: new MediaStream([output]), size, close };
  } catch (error) {
    close();
    throw error;
  }
}

function scaledCanvasStream(track, size, fps, onError) {
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext('2d', { alpha: false });
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.srcObject = new MediaStream([track]);
  const stream = canvas.captureStream(fps);
  const useFrameCallback = typeof video.requestVideoFrameCallback === 'function';
  let closed = false;
  let frameRequest;

  function draw() {
    if (closed) return;
    if (video.videoWidth && video.videoHeight) {
      drawFittedVideo(context, video, video.videoWidth, video.videoHeight);
    }
    frameRequest = useFrameCallback ? video.requestVideoFrameCallback(draw) : setTimeout(draw, 1000 / fps);
  }

  video.play().then(draw).catch((error) => {
    if (!closed) onError(error.message);
  });
  return {
    stream,
    size,
    close() {
      closed = true;
      if (useFrameCallback) video.cancelVideoFrameCallback(frameRequest);
      else clearTimeout(frameRequest);
      video.pause();
      video.srcObject = null;
      stream.getVideoTracks()[0].stop();
    },
  };
}

export function createScaledVideoInput(track, settings, targetWidth, targetHeight, onError) {
  const width = settings.width || targetWidth;
  const height = settings.height || targetHeight;
  const scale = Math.min(1, targetHeight / height);
  const even = (pixels) => Math.max(2, 2 * Math.floor(pixels / 2));
  const size = { width: even(width * scale), height: even(height * scale) };

  if (typeof MediaStreamTrackProcessor === 'function' && typeof MediaStreamTrackGenerator === 'function'
    && typeof OffscreenCanvas === 'function' && typeof Worker === 'function') {
    try {
      return scaledFrameStream(track, size, onError);
    } catch {
      // A browser can expose the track APIs without transferable streams.
    }
  }
  return scaledCanvasStream(track, size, settings.frameRate || 30, onError);
}
