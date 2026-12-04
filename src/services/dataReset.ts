// "Borrar mis datos" (G6): todo lo que la app guarda vive bajo el prefijo `gravity-crema-`
// (localStorage y cachés del service worker). Borrar por prefijo cubre claves viejas
// (`-onboarding-v1/-v2`) y cualquier clave futura sin mantener una lista a mano.
export const DATA_PREFIX = "gravity-crema-";

export type EnumerableStorage = Pick<Storage, "length" | "key" | "removeItem">;
export type CacheStore = Pick<CacheStorage, "keys" | "delete">;

/** Borra las claves `gravity-crema-*` y devuelve cuáles borró. Las ajenas quedan intactas. */
export function clearLocalData(storage: EnumerableStorage): string[] {
  const keys: string[] = [];

  // Primero se juntan: borrar mientras se recorre corre los índices.
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key?.startsWith(DATA_PREFIX)) {
      keys.push(key);
    }
  }

  keys.forEach((key) => storage.removeItem(key));
  return keys;
}

/** Borra las cachés `gravity-crema-*` del service worker. */
export async function clearOfflineCaches(cacheStore: CacheStore): Promise<string[]> {
  const names = (await cacheStore.keys()).filter((name) => name.startsWith(DATA_PREFIX));
  await Promise.all(names.map((name) => cacheStore.delete(name)));
  return names;
}

/** Borra todo y recarga: sin recarga, el estado en memoria volvería a escribir la partida. */
export async function eraseAllDataAndReload(): Promise<void> {
  const clearStorage = () => {
    try {
      clearLocalData(window.localStorage);
    } catch {
      // Sin localStorage no hay nada que borrar.
    }
  };

  clearStorage();

  try {
    if ("caches" in window) {
      await clearOfflineCaches(window.caches);
    }
  } catch {
    // La caché offline es opcional; la recarga igual deja la app limpia.
  }

  // Otra vez justo antes de recargar: mientras se borraban las cachés, un efecto en curso
  // (stats, logros, partida) pudo volver a escribir.
  clearStorage();
  window.location.replace("/");
}
