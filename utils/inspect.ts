import { watch, type WatchSource, toRaw } from "vue";

// Logs `source` immediately and on every change (deep). Returns the stop handle.
export function inspect<T>(source: WatchSource<T>, label = "inspect") {
  return watch(
    source,
    (value, old) => console.log(`[${label}]`, toRaw(old), "->", toRaw(value)),
    { immediate: true, deep: true },
  );
}
