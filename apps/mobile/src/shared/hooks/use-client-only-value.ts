import { useEffect, useState } from 'react'

/**
 * Returns `server` during SSR/hydration and `client` once mounted on web.
 * On native platforms, returns `client` immediately.
 */
export function useClientOnlyValue<S, C>(_server: S, client: C): S | C {
  const [value, setValue] = useState<S | C>(client)

  useEffect(() => {
    setValue(client)
  }, [client])

  return value
}
