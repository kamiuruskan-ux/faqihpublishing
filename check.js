const globals = Object.getOwnPropertyNames(globalThis);
const illegal = [];
for (const g of globals) {
  try {
    const fn = globalThis[g];
    if (typeof fn === 'function') {
      try {
        fn();
      } catch (e) {
        if (e.message.includes('Illegal constructor') || e.message.includes("Class constructor") && e.message.includes("cannot be invoked without 'new'")) {
          illegal.push(g);
        }
      }
    }
  } catch (e) {}
}
console.log(illegal.join(', '));
