// Optional yard adapter. Call AFTER the existing animation mixer every frame.
// Pass the app's frame delta in seconds, not integer milliseconds.
function createWolfMouth(skin, animations) {
  const ids = skin.morphTargetDictionary, weights = skin.morphTargetInfluences;
  const clip = animations.find(c => c.name === 'Pant');
  if (!ids || !weights || ids.JawOpen == null || ids.TongueOut == null || !clip) return null;
  const curve = clip.tracks.find(t => t.name.endsWith('morphTargetInfluences')).createInterpolant();
  let time = Infinity, fade = 0;
  const clamp = x => Math.min(1, Math.max(0, x));
  return {
    afterPlay() { if (time >= clip.duration) time = 0; },
    reset() { time = Infinity; fade = weights[ids.JawOpen] = weights[ids.TongueOut] = 0; },
    update(dt, jaw = 0, blocked = false) {
      if (blocked) time = Infinity;
      const t = time;
      time += Math.max(dt, 0);
      const val = t < clip.duration ? curve.evaluate(t) : [0, 0];
      const k = 1 - Math.exp(-22 * dt);
      fade += (val[1] - fade) * k;
      const open = clamp(Math.max(jaw / 0.55, val[0], fade * 0.84));
      weights[ids.JawOpen] = open;
      weights[ids.TongueOut] = Math.min(fade, open * 1.2);
    }
  };
}
