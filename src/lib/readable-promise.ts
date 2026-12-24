/**
 * Records a promise's outcome on the promise itself, in the fields React's `use()` reads, so
 * `use(promise)` returns at once when it has already settled instead of suspending for a moment.
 * Components can then always call `use()`: calling it only while loading is an error, because
 * React expects a render that suspended in `use()` to call it again when it resumes.
 */
export function readable<T>(promise: Promise<T>): Promise<T> {
  const fields: object = promise;
  promise.then(
    (value) => {
      Object.assign(fields, { status: 'fulfilled', value });
    },
    (reason: unknown) => {
      // Returns nothing: returning the rejected promise would reject this one too, unhandled.
      Object.assign(fields, { status: 'rejected', reason });
    },
  );
  return promise;
}

/** An already fulfilled promise that `use()` reads without suspending. */
export function readableValue<T>(value: T): Promise<T> {
  return Object.assign(Promise.resolve(value), { status: 'fulfilled', value });
}
