import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

const TAU = Math.PI * 2;

const getLoopProgress = (frame: number, durationInFrames: number, phase = 0) => {
  const duration = Math.max(1, durationInFrames);
  const offset = (frame + phase) % duration;
  return offset < 0 ? offset / duration + 1 : offset / duration;
};

const wave = (frame: number, durationInFrames: number, amplitude: number, phase = 0) => {
  return Math.sin(getLoopProgress(frame, durationInFrames, phase) * TAU) * amplitude;
};

const createPrimaryGradient = (color: string) => {
  return `radial-gradient(circle at center, rgba(${color}, 1) 0%, rgba(${color}, 1) 26%, rgba(${color}, 0.58) 48%, rgba(${color}, 0) 70%)`;
};

const createSoftGradient = (color: string, maxAlpha = 0.8) => {
  return `radial-gradient(circle at center, rgba(${color}, ${maxAlpha}) 0%, rgba(${color}, ${maxAlpha * 0.82}) 18%, rgba(${color}, ${maxAlpha * 0.38}) 38%, rgba(${color}, 0) 50%)`;
};

const createBlobAnchorStyle = (size: string): React.CSSProperties => {
  return {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: size,
    height: size,
    transform: 'translate(-50%, -50%)',
  };
};

const createBlobStyle = ({
  backgroundImage,
  blendingValue,
  opacity,
  transform,
  transformOrigin,
}: {
  backgroundImage: string;
  blendingValue: React.CSSProperties['mixBlendMode'];
  opacity: number;
  transform: string;
  transformOrigin: string;
}): React.CSSProperties => {
  return {
    position: 'absolute',
    inset: 0,
    backgroundImage,
    backgroundRepeat: 'no-repeat',
    mixBlendMode: blendingValue,
    opacity,
    transform,
    transformOrigin,
  };
};

const createPointerStyle = (
  frame: number,
  fps: number,
  width: number,
  height: number,
  pointerColor: string,
  blendingValue: React.CSSProperties['mixBlendMode']
): React.CSSProperties => {
  const x = wave(frame, fps * 26, width * 0.18, fps * 3) + wave(frame, fps * 11, width * 0.06, fps * 7);
  const y = wave(frame, fps * 19, height * 0.16, fps * 2) + wave(frame, fps * 33, height * 0.05, fps * 9);

  return {
    position: 'absolute',
    inset: '-50%',
    backgroundImage: createSoftGradient(pointerColor, 0.72),
    backgroundRepeat: 'no-repeat',
    mixBlendMode: blendingValue,
    opacity: 0.66,
    transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`,
  };
};

type BackgroundGradientAnimationProps = {
  gradientBackgroundStart?: string;
  gradientBackgroundEnd?: string;
  firstColor?: string;
  secondColor?: string;
  thirdColor?: string;
  fourthColor?: string;
  fifthColor?: string;
  pointerColor?: string;
  size?: string;
  blendingValue?: React.CSSProperties['mixBlendMode'];
  children?: React.ReactNode;
  interactive?: boolean;
};

export const BackgroundGradientAnimation: React.FC<BackgroundGradientAnimationProps> = ({
  gradientBackgroundStart = 'rgb(108, 0, 162)',
  gradientBackgroundEnd = 'rgb(0, 17, 82)',
  firstColor = '18, 113, 255',
  secondColor = '221, 74, 255',
  thirdColor = '100, 220, 255',
  fourthColor = '200, 50, 50',
  fifthColor = '180, 180, 50',
  pointerColor = '140, 100, 255',
  size = '80%',
  blendingValue = 'hard-light',
  children,
  interactive = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const firstTransform = `translateY(${wave(frame, fps * 30, 50).toFixed(2)}%)`;
  const secondTransform = `rotate(${(-getLoopProgress(frame, fps * 20) * 360).toFixed(2)}deg)`;
  const thirdTransform = `rotate(${(getLoopProgress(frame, fps * 40, fps * 5) * 360).toFixed(2)}deg)`;
  const fourthTransform = `translate(${wave(frame, fps * 40, 50, fps * 4).toFixed(2)}%, ${wave(frame, fps * 40, 10, fps * 11).toFixed(2)}%)`;
  const fifthTransform = `rotate(${(getLoopProgress(frame, fps * 20, fps * 7) * 360).toFixed(2)}deg)`;

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        isolation: 'isolate',
        background: `linear-gradient(40deg, ${gradientBackgroundStart}, ${gradientBackgroundEnd})`,
      }}
    >
      {children ? <div style={{ position: 'absolute', inset: 0, zIndex: 2 }}>{children}</div> : null}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          filter: 'blur(40px) saturate(140%)',
          transform: 'translateZ(0)',
        }}
      >
        <div style={createBlobAnchorStyle(size)}>
          <div
            style={createBlobStyle({
              backgroundImage: createPrimaryGradient(firstColor),
              blendingValue,
              opacity: 1,
              transform: firstTransform,
              transformOrigin: 'center center',
            })}
          />
        </div>

        <div style={createBlobAnchorStyle(size)}>
          <div
            style={createBlobStyle({
              backgroundImage: createSoftGradient(secondColor),
              blendingValue,
              opacity: 1,
              transform: secondTransform,
              transformOrigin: 'calc(50% - 400px) center',
            })}
          />
        </div>

        <div style={createBlobAnchorStyle(size)}>
          <div
            style={createBlobStyle({
              backgroundImage: createSoftGradient(thirdColor),
              blendingValue,
              opacity: 1,
              transform: thirdTransform,
              transformOrigin: 'calc(50% + 400px) center',
            })}
          />
        </div>

        <div style={createBlobAnchorStyle(size)}>
          <div
            style={createBlobStyle({
              backgroundImage: createSoftGradient(fourthColor),
              blendingValue,
              opacity: 0.7,
              transform: fourthTransform,
              transformOrigin: 'calc(50% - 200px) center',
            })}
          />
        </div>

        <div style={createBlobAnchorStyle(size)}>
          <div
            style={createBlobStyle({
              backgroundImage: createSoftGradient(fifthColor),
              blendingValue,
              opacity: 1,
              transform: fifthTransform,
              transformOrigin: 'calc(50% - 800px) calc(50% + 800px)',
            })}
          />
        </div>

        {interactive ? <div style={createPointerStyle(frame, fps, width, height, pointerColor, blendingValue)} /> : null}
      </div>
    </AbsoluteFill>
  );
};
