// Node module hook: when public/app.js imports ./firebase-client.js, give it the test stub instead.
const stubUrl = new URL('./firebase-stub.js', import.meta.url).href;
export async function resolve(specifier, context, nextResolve) {
  if (specifier === './firebase-client.js' && context.parentURL?.endsWith('/public/app.js')) {
    return { url: stubUrl, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
