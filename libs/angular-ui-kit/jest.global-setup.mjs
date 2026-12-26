/**
 * The time zone of the specs where the machine names none, as in CI: one with summer time, so that
 * the two nights the clock changes are tested. Node reads it before a spec starts; set inside a
 * spec, it has no effect.
 *
 * An `.mjs` file, because Jest loads it without compiling it. A `.cjs` file goes through the plain
 * `ts-jest` of the Nx preset, which then compiles the specs of the same process as well and drops
 * the signal inputs of the components they declare.
 */
export default () => {
  process.env.TZ ??= 'Europe/Berlin';
};
