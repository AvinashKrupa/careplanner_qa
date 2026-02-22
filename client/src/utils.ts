export const measureRenderTime = (updateFunction, opType, setRenderingTime) => {
  const start = performance.now();

  updateFunction(); // Asynchronous state update

  // Wait for state update to reflect in the DOM
  requestAnimationFrame(() => {
    setTimeout(() => {
      const end = performance.now();
      console.log(`Updated ${opType} in: ${end - start} ms`);
      setRenderingTime(
        `Render operation ${opType} took: ${(end - start).toFixed(2)} ms`,
      );
    }, 0);
  });
};
