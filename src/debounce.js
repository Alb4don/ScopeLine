export const createDebouncer = (action) => {
  let timer = null;

  const cancel = () => {
    clearTimeout(timer);
    timer = null;
  };

  const schedule = (delay) => {
    cancel();
    timer = setTimeout(action, delay);
  };

  return { schedule, cancel };
};
