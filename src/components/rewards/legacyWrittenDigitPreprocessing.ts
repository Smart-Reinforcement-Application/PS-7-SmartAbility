import * as tf from "@tensorflow/tfjs";

/**
 * Preserved implementation for the previous seven-class written-digit model.
 *
 * The active scanner now uses the isolated MNIST/OpenCV path. This module is
 * intentionally retained without any production-model mutation while the new
 * browser camera flow is being validated.
 */
export function preprocessLegacyWrittenDigit(video: HTMLVideoElement, canvas: HTMLCanvasElement): tf.Tensor4D | null {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || !video.videoWidth || !video.videoHeight) return null;

  const insetX = video.videoWidth * 0.12;
  const insetY = video.videoHeight * 0.12;
  const width = video.videoWidth - insetX * 2;
  const height = video.videoHeight - insetY * 2;
  canvas.width = 64;
  canvas.height = 64;
  context.drawImage(video, insetX, insetY, width, height, 0, 0, 64, 64);
  const rgba = context.getImageData(0, 0, 64, 64).data;
  const pixels = new Float32Array(64 * 64);
  for (let index = 0; index < pixels.length; index += 1) {
    const rgbaIndex = index * 4;
    pixels[index] = (rgba[rgbaIndex] * 0.299 + rgba[rgbaIndex + 1] * 0.587 + rgba[rgbaIndex + 2] * 0.114) / 255;
  }
  return tf.tensor4d(pixels, [1, 64, 64, 1]);
}
