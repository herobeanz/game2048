export function createRuntimeRng() {
  return {
    next: () => Math.random(),
  };
}

