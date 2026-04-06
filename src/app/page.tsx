export default function Home() {
  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="bg-primary text-white">
        <div className="max-w-5xl mx-auto px-6 py-24 md:py-32 text-center">
          <div className="mb-6">
            <svg
              className="mx-auto w-16 h-16 md:w-20 md:h-20 text-accent"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="32" cy="24" r="10" stroke="currentColor" strokeWidth="2.5" />
              <path
                d="M32 34 L26 50 L32 46 L38 50 Z"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="2" opacity="0.3" />
            </svg>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
            Ciclo Ol&iacute;mpico
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed">
            Prepara&ccedil;&atilde;o gratuita para olimp&iacute;adas cient&iacute;ficas com
            intelig&ecirc;ncia artificial
          </p>
          <button
            disabled
            className="inline-flex items-center gap-2 bg-accent/40 text-white/70 font-semibold px-8 py-3 rounded-lg cursor-not-allowed text-base"
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
              <circle cx="10" cy="10" r="8" />
            </svg>
            Em breve
          </button>
        </div>
      </section>

      {/* Problem Section */}
      <section className="bg-white">
        <div className="max-w-4xl mx-auto px-6 py-20 md:py-24 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-6">
            O Desafio
          </h2>
          <p className="text-lg text-gray-600 leading-relaxed max-w-3xl mx-auto">
            Milh&otilde;es de estudantes brasileiros, especialmente em escolas p&uacute;blicas,
            n&atilde;o t&ecirc;m acesso a materiais de qualidade para se preparar para
            olimp&iacute;adas cient&iacute;ficas. A falta de recursos personalizados e a
            dificuldade em encontrar quest&otilde;es adequadas ao seu n&iacute;vel criam uma
            barreira enorme entre o potencial desses alunos e as oportunidades que as
            olimp&iacute;adas oferecem.
          </p>
        </div>
      </section>

      {/* Solution Section */}
      <section className="bg-gray-50">
        <div className="max-w-5xl mx-auto px-6 py-20 md:py-24">
          <h2 className="text-3xl md:text-4xl font-bold text-primary text-center mb-14">
            Nossa Solu&ccedil;&atilde;o
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-primary mb-3">
                Quest&otilde;es Geradas por IA
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Motor de IA que cria exerc&iacute;cios calibrados por n&iacute;vel a partir de
                provas reais da OBMEP e outras olimp&iacute;adas.
              </p>
            </div>
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M3 9h18" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-primary mb-3">
                Simulados Personalizados
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Gere simulados sob medida para sua olimp&iacute;ada e n&iacute;vel de
                dificuldade.
              </p>
            </div>
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-primary mb-3">
                100% Gratuito e Open Source
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Acesso livre para todos. C&oacute;digo aberto no GitHub.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Olympiads Section */}
      <section className="bg-white">
        <div className="max-w-4xl mx-auto px-6 py-20 md:py-24 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-12">
            Olimp&iacute;adas Suportadas
          </h2>
          <div className="grid sm:grid-cols-3 gap-6 mb-8">
            <div className="bg-primary/5 rounded-xl p-6 border border-primary/10">
              <div className="text-3xl mb-3">
                <svg className="w-10 h-10 mx-auto text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="2" x2="12" y2="6" />
                  <line x1="12" y1="18" x2="12" y2="22" />
                  <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" />
                  <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
                  <line x1="2" y1="12" x2="6" y2="12" />
                  <line x1="18" y1="12" x2="22" y2="12" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-primary mb-1">OBMEP</h3>
              <p className="text-gray-500 text-sm">Matem&aacute;tica</p>
            </div>
            <div className="bg-primary/5 rounded-xl p-6 border border-primary/10">
              <div className="text-3xl mb-3">
                <svg className="w-10 h-10 mx-auto text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-primary mb-1">OBFEP</h3>
              <p className="text-gray-500 text-sm">F&iacute;sica</p>
            </div>
            <div className="bg-primary/5 rounded-xl p-6 border border-primary/10">
              <div className="text-3xl mb-3">
                <svg className="w-10 h-10 mx-auto text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-primary mb-1">OBA</h3>
              <p className="text-gray-500 text-sm">Astronomia</p>
            </div>
          </div>
          <p className="text-accent font-medium text-sm">
            Mais em breve...
          </p>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="bg-gray-50">
        <div className="max-w-4xl mx-auto px-6 py-20 md:py-24 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-14">
            Como Funciona
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold mb-5">
                1
              </div>
              <h3 className="text-lg font-semibold text-primary mb-2">
                Escolha a olimp&iacute;ada
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Selecione entre OBMEP, OBFEP, OBA e outras olimp&iacute;adas dispon&iacute;veis.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold mb-5">
                2
              </div>
              <h3 className="text-lg font-semibold text-primary mb-2">
                A IA gera quest&otilde;es do seu n&iacute;vel
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Nossa intelig&ecirc;ncia artificial cria exerc&iacute;cios personalizados com
                base no seu progresso.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold mb-5">
                3
              </div>
              <h3 className="text-lg font-semibold text-primary mb-2">
                Pratique e evolua
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Resolva quest&otilde;es, acompanhe seu desempenho e se prepare para
                conquistar uma medalha.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary-dark text-white/70">
        <div className="max-w-5xl mx-auto px-6 py-10 text-center">
          <p className="text-sm leading-relaxed mb-3">
            <span className="text-white font-semibold">Ciclo Ol&iacute;mpico</span>{" "}
            &mdash; Um projeto open source para democratizar o acesso &agrave;s
            olimp&iacute;adas cient&iacute;ficas no Brasil.
          </p>
          <a
            href="https://github.com/gabrielfior/ciclo-olimpico"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-accent hover:text-accent-light transition-colors text-sm font-medium"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            Ver no GitHub
          </a>
        </div>
      </footer>
    </main>
  );
}
