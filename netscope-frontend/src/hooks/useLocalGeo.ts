import { useEffect } from 'react'
import { useMapStore } from '../store/mapStore'

const API = 'http://127.0.0.1:8000/api'

// Fetch the local machine's geo location once on app start. Backend caches
// the ip-api response in-process, so refreshes / re-mounts are cheap. If
// the lookup fails we keep the Beijing placeholder rather than dropping
// the marker entirely.
export function useLocalGeo() {
  const setLocal = useMapStore((s) => s.setLocal)

  useEffect(() => {
    let cancelled = false
    fetch(`${API}/local-geo`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        if (typeof data.lon !== 'number' || typeof data.lat !== 'number') return
        const label = data.city || data.country || 'Local'
        setLocal([data.lon, data.lat], label, {
          city: data.city ?? '',
          country: data.country ?? '',
          countryCode: data.country_code ?? '',
          isp: data.isp ?? '',
        })
      })
      .catch(() => {
        /* keep placeholder */
      })
    return () => {
      cancelled = true
    }
  }, [setLocal])
}
