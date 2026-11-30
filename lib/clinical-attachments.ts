/**
 * Almacenamiento local de archivos adjuntos (IndexedDB + Respaldo en memoria/localStorage)
 * Clínica San Jorge C.A. — Sistema Clínico de Historias
 */

import { DB_NAME, DB_STORE } from "./clinic-data";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      return reject(new Error("Sin IndexedDB"));
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE, { keyPath: "pk", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => any): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise((res, rej) => {
        const t = db.transaction(DB_STORE, mode);
        const store = t.objectStore(DB_STORE);
        let out: any;
        try {
          out = fn(store);
        } catch (e) {
          db.close();
          return rej(e);
        }
        t.oncomplete = () => {
          db.close();
          res(out && out.result !== undefined ? out.result : out);
        };
        t.onerror = () => {
          db.close();
          rej(t.error);
        };
      })
  );
}

export const dbAdd = (rec: any) => tx("readwrite", (s) => s.add(rec));
export const dbAll = () => tx<any[]>("readonly", (s) => s.getAll());
export const dbDelete = (pk: number) => tx("readwrite", (s) => s.delete(pk));
