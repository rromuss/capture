import { drawFittedVideo } from './videoRecording.js';

self.onmessage = async ({ data: { readable, writable, width, height } }) => {
  try {
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d', { alpha: false });
    const resize = new TransformStream({
      transform(frame, controller) {
        if (frame.codedWidth === width && frame.codedHeight === height
            && frame.displayWidth === width && frame.displayHeight === height) {
          controller.enqueue(frame);
          return;
        }
        try {
          drawFittedVideo(context, frame, frame.displayWidth, frame.displayHeight);
          controller.enqueue(new VideoFrame(canvas, {
            timestamp: frame.timestamp,
            duration: frame.duration ?? undefined,
          }));
        } finally {
          frame.close();
        }
      },
    });
    await readable.pipeThrough(resize).pipeTo(writable);
  } catch (error) {
    self.postMessage(error.message || String(error));
  }
};
