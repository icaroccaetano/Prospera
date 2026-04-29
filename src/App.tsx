import { useState, useEffect } from 'react'
import { useAuth } from './hooks/useAuth'
import { useMes } from './hooks/useMes'
import { totalEntradas, totalPlanejado, totalGasto } from './utils/calculos'
import { anoMesAtual } from './utils/datas'
import { exportarCSV, exportarJSON } from './utils/exportar'
import Login from './pages/Login'
import CardResumo from './components/CardResumo'
import PainelEntradas from './components/PainelEntradas'
import ListaCategorias from './components/ListaCategorias'
import TabelaGastos from './components/TabelaGastos'
import NavegacaoMes from './components/NavegacaoMes'
import CriarMes from './components/CriarMes'
import GraficoPizza from './components/GraficoPizza'
import PainelQuantoFalta from './components/PainelQuantoFalta'
import { ToastProvider, useToast } from './components/Toast'
import { SkeletonDashboard } from './components/Skeleton'

const AppContent = ({ userId, onSignOut }: { userId: string; onSignOut: () => void }) => {
  const [anoMes, setAnoMes] = useState(anoMesAtual)
  const { mostrarErro } = useToast()

  const {
    mesExiste, mesAnteriorExiste, sobraAnterior,
    entradas, categorias, gastos, loading, erro,
    criarMes,
    adicionarEntrada, removerEntrada,
    adicionarCategoria, editarCategoria, removerCategoria,
    adicionarGasto, editarGasto, removerGasto,
  } = useMes(userId, anoMes)

  useEffect(() => {
    if (erro) mostrarErro('Erro ao carregar dados.')
  }, [erro, mostrarErro])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <span className="font-semibold text-gray-900">Prospera</span>
        <div className="flex items-center gap-3">
          {mesExiste && (
            <button
              onClick={() => exportarCSV(gastos, categorias, anoMes)}
              className="text-xs sm:text-sm text-gray-400 hover:text-gray-700 transition-colors"
            >
              CSV
            </button>
          )}
          <button
            onClick={async () => {
              try { await exportarJSON(userId) }
              catch { mostrarErro('Erro ao exportar backup.') }
            }}
            className="text-xs sm:text-sm text-gray-400 hover:text-gray-700 transition-colors"
          >
            Backup
          </button>
          <button
            onClick={onSignOut}
            className="text-xs sm:text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <NavegacaoMes anoMes={anoMes} onNavegar={setAnoMes} />

        {loading ? (
          <SkeletonDashboard />
        ) : !mesExiste ? (
          <CriarMes
            anoMes={anoMes}
            mesAnteriorExiste={mesAnteriorExiste}
            sobraAnterior={sobraAnterior}
            onCriar={criarMes}
          />
        ) : (
          < div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CardResumo className="md:col-span-2"
              totalEntradas={totalEntradas(entradas)}
              totalPlanejado={totalPlanejado(categorias)}
              totalGasto={totalGasto(gastos)}
            />
            <PainelEntradas
              entradas={entradas}
              onAdicionar={adicionarEntrada}
              onRemover={removerEntrada}
            />
            <ListaCategorias
              categorias={categorias}
              gastos={gastos}
              onAdicionar={adicionarCategoria}
              onEditar={editarCategoria}
              onRemover={removerCategoria}
            />
            <GraficoPizza categorias={categorias} gastos={gastos} />
            <PainelQuantoFalta categorias={categorias} gastos={gastos} />
            <TabelaGastos className="md:col-span-2"
              gastos={gastos}
              categorias={categorias}
              anoMes={anoMes}
              onAdicionar={adicionarGasto}
              onEditar={editarGasto}
              onRemover={removerGasto}
            />
          </div>
        )}
      </main>
    </div>
  )
}

const App = () => {
  const { user, loading: authLoading, signOut } = useAuth()

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse h-4 w-16 bg-gray-200 rounded" />
      </div>
    )
  }

  if (!user) return <Login />

  return (
    <ToastProvider>
      <AppContent userId={user.id} onSignOut={signOut} />
    </ToastProvider>
  )
}

export default App
