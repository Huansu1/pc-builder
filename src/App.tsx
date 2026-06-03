import { useState } from 'react'
import { HomePage } from './components/home/HomePage'
import { BuilderPage } from './components/builder/BuilderPage'
import { PriceManager } from './components/admin/PriceManager'
import { SolutionAnalysis } from './components/prototypes/SolutionAnalysis'

type Page = 'home' | 'builder' | 'prices' | 'analysis'

export default function App() {
  const [page, setPage] = useState<Page>('home')

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => setPage('home')}
            className="flex items-center gap-2 text-lg font-bold text-slate-800 hover:text-indigo-600 transition-colors">
            <span className="text-2xl">🖥️</span>
            <span>装机助手</span>
          </button>
          <nav className="flex gap-1">
            {[
              { id:'home' as Page, label:'首页' },
              { id:'builder' as Page, label:'装机配置' },
              { id:'prices' as Page, label:'💰 价格管理' },
              { id:'analysis' as Page, label:'🔬 方案分析' },
            ].map(tab => (
              <button key={tab.id} onClick={() => setPage(tab.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  page === tab.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                }`}>{tab.label}</button>
            ))}
          </nav>
        </div>
      </header>

      {page === 'home' && <HomePage onStart={() => setPage('builder')} />}
      {page === 'builder' && <BuilderPage />}
      {page === 'prices' && <PriceManager />}
      {page === 'analysis' && <SolutionAnalysis />}
    </div>
  )
}
