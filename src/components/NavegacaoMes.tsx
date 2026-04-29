import { anoMesAnterior, anoMesProximo, formatarMes } from '../utils/datas'

interface Props {
  anoMes: string
  onNavegar: (anoMes: string) => void
}

const NavegacaoMes = ({ anoMes, onNavegar }: Props) => (
  <div className="flex items-center justify-center gap-6">
    <button
      onClick={() => onNavegar(anoMesAnterior(anoMes))}
      className="text-gray-400 hover:text-gray-600 text-2xl font-light transition-colors w-8 text-center leading-none"
    >
      ‹
    </button>
    <span className="text-base font-semibold text-gray-800 w-44 text-center">
      {formatarMes(anoMes)}
    </span>
    <button
      onClick={() => onNavegar(anoMesProximo(anoMes))}
      className="text-gray-400 hover:text-gray-600 text-2xl font-light transition-colors w-8 text-center leading-none"
    >
      ›
    </button>
  </div>
)

export default NavegacaoMes
