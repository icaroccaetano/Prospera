import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

interface ToastMsg {
  id: number
  texto: string
}

interface ToastCtx {
  mostrarErro: (texto: string) => void
}

const Ctx = createContext<ToastCtx>({ mostrarErro: () => {} })

export const useToast = () => useContext(Ctx)

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastMsg[]>([])

  const mostrarErro = useCallback((texto: string) => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, texto }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000)
  }, [])

  return (
    <Ctx.Provider value={{ mostrarErro }}>
      {children}
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50 max-w-xs">
        {toasts.map(t => (
          <div key={t.id} className="px-4 py-3 rounded-lg text-sm text-white bg-red-500 shadow-lg">
            {t.texto}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
