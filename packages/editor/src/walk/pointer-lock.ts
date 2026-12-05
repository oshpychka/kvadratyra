let lock: (() => void) | null = null;

export const registerPointerLock = (request: () => void) => {
  lock = request;
  return () => {
    if (lock === request) lock = null;
  };
};

export const requestPointerLock = () => lock?.();

export const togglePointerLock = () => {
  if (document.pointerLockElement) document.exitPointerLock();
  else lock?.();
};
