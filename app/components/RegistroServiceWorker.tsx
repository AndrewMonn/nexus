'use client'

/**
 * Registro del Service Worker para funcionalidad PWA.
 *
 * Se monta una sola vez en el layout raíz. Registra `/sw.js` cuando
 * el navegador lo soporta. Si el registro falla (SW no encontrado,
 * navegador incompatible), la app sigue funcionando normalmente
 * sin capacidades offline.
 *
 * El service worker maneja 3 estrategias de caché:
 * - Cache-first para assets estáticos
 * - Network-first para la API route
 * - Fallback a página offline para navegación
 */

import { useEffect } from 'react'

export function RegistroServiceWorker() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // El registro del service worker falló, pero la aplicación funciona sin capacidades offline
      })
    }
  }, [])

  return null
}
