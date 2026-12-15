// Arquivo de suporte carregado antes de cada spec
import './commands';

// O staging carrega scripts de terceiros (Clarity, VLibras, analytics).
// Erros vindos deles não devem derrubar o teste; erros da própria aplicação sim.
Cypress.on('uncaught:exception', (err) => {
  const terceiros = /ResizeObserver|Script error|clarity|vlibras|gtag/i;
  if (terceiros.test(err.message) || terceiros.test(err.stack || '')) {
    return false;
  }
  return true;
});
