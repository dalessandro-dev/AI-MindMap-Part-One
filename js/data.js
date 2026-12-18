'use strict';

const I18N = {
  en: {
    pageTitle: 'AI Agent (LLM + Harness) — Interactive Mind Map',
    headerTitle: 'AI Agent (LLM + Harness)',
    headerSubtitle: 'Interactive Mind Map · My AI Development Journey #1',
    searchPlaceholder: 'Search nodes...',
    searchClearTitle: 'Clear search',
    expandAll: 'Expand All',
    expandAllTitle: 'Expand all branches',
    collapseAll: 'Collapse All',
    collapseAllTitle: 'Collapse all branches',
    zoomOutTitle: 'Zoom out',
    zoomInTitle: 'Zoom in',
    fitView: 'Fit View',
    fitViewTitle: 'Reset and fit view',
    langButton: 'PT-BR',
    langButtonTitle: 'Switch to Portuguese (PT-BR)',
    footerHint: 'Drag to pan · Scroll to zoom · Click a branch to toggle',
    analogyTag: 'Analogy',
    analogyPrefix: /^Analogy:\s*/,
    rootToastLabel: 'Root Node',
    rootToastBody: 'AI Agent (LLM + Harness) — Combining a foundation model with surrounding infrastructure and tools creates a capable AI agent.',
    branchToast: (title, isCollapsed, count) => {
      const stateText = isCollapsed ? 'collapsed' : 'expanded';
      const nextText = isCollapsed ? 'expand' : 'collapse';
      return `${title} (${stateText} · ${count} nodes). Click again to ${nextText}.`;
    },
    mindMap: {
      id: 'root',
      title: 'AI Agent (LLM + Harness)',
      eyebrow: 'Core Architecture',
      branches: [
        {
          id: 'llm',
          title: 'LLM (The Brain)',
          color: '#22d3ee',
          side: 'right',
          children: [
            'Analogy: The intelligent core reasoning engine',
            'Natural language understanding and generation',
            'Pretraining on web data and code',
            'Multimodal support for text, images, and audio',
            'Tokenization breaking text into tokens',
            'Input and output token measurement units'
          ]
        },
        {
          id: 'harness',
          title: 'Harness (The Body)',
          color: '#34d399',
          side: 'right',
          children: [
            'Analogy: Physical limbs and surrounding environment',
            'Surrounding infrastructure around foundation model',
            'Tools for reading and writing files',
            'Environment interaction via terminal commands',
            'Retry logic and error handling',
            'Sensors and guides for behavior regulation'
          ]
        },
        {
          id: 'context',
          title: 'Context Window (Short-Term Memory)',
          color: '#fbbf24',
          side: 'right',
          children: [
            'Analogy: Working memory and active scratchpad',
            'Statelessness where each API call starts fresh',
            'History re-sent on every message',
            'Token limits constraining maximum working memory',
            'Compaction via harness-led history summarization',
            'Project files like AGENTS.md and CLAUDE.md'
          ]
        },
        {
          id: 'mcp',
          title: 'MCP (Universal Adapter)',
          color: '#a78bfa',
          side: 'left',
          children: [
            'Analogy: A universal USB-C port for tools',
            'Model Context Protocol created by Anthropic',
            'Standardized interface replacing custom integrations',
            'JSON-RPC 2.0 communication over transport',
            'Server architecture exposing tools and resources'
          ]
        },
        {
          id: 'skills',
          title: 'Skills (Rulebooks)',
          color: '#fb7185',
          side: 'left',
          children: [
            'Analogy: A pocket playbook of specialized instructions',
            'On-demand rules added directly to prompt',
            'Caveman skill example using fewer filler words',
            'Token efficiency saving context space on output',
            'Custom behavioral guidelines for local workflows'
          ]
        }
      ]
    }
  },
  'pt-BR': {
    pageTitle: 'Agente de IA (LLM + Harness) — Mapa Mental Interativo',
    headerTitle: 'Agente de IA (LLM + Harness)',
    headerSubtitle: 'Mapa Mental Interativo · Minha Jornada de Dev em IA #1',
    searchPlaceholder: 'Buscar nós...',
    searchClearTitle: 'Limpar busca',
    expandAll: 'Expandir Tudo',
    expandAllTitle: 'Expandir todos os ramos',
    collapseAll: 'Recolher Tudo',
    collapseAllTitle: 'Recolher todos os ramos',
    zoomOutTitle: 'Diminuir zoom',
    zoomInTitle: 'Aumentar zoom',
    fitView: 'Ajustar',
    fitViewTitle: 'Centralizar e ajustar visualização',
    langButton: 'EN',
    langButtonTitle: 'Mudar para Inglês (EN)',
    footerHint: 'Arraste para mover · Role para zoom · Clique em um ramo para alternar',
    analogyTag: 'Analogia',
    analogyPrefix: /^Analogia:\s*/,
    rootToastLabel: 'Nó Raiz',
    rootToastBody: 'Agente de IA (LLM + Harness) — Combinar um modelo base com infraestrutura e ferramentas ao redor cria um agente de IA capaz.',
    branchToast: (title, isCollapsed, count) => {
      const stateText = isCollapsed ? 'recolhido' : 'expandido';
      const nextText = isCollapsed ? 'expandir' : 'recolher';
      return `${title} (${stateText} · ${count} nós). Clique novamente para ${nextText}.`;
    },
    mindMap: {
      id: 'root',
      title: 'Agente de IA (LLM + Harness)',
      eyebrow: 'Arquitetura Central',
      branches: [
        {
          id: 'llm',
          title: 'LLM (O Cérebro)',
          color: '#22d3ee',
          side: 'right',
          children: [
            'Analogia: O motor inteligente de raciocínio central',
            'Compreensão e geração de linguagem natural',
            'Pré-treinamento em dados da web e código',
            'Suporte multimodal para texto, imagens e áudio',
            'Tokenização dividindo texto em tokens',
            'Unidades de medida de tokens de entrada e saída'
          ]
        },
        {
          id: 'harness',
          title: 'Harness (O Corpo)',
          color: '#34d399',
          side: 'right',
          children: [
            'Analogia: Membros físicos e ambiente ao redor',
            'Infraestrutura ao redor do modelo base',
            'Ferramentas para ler e escrever arquivos',
            'Interação com o ambiente via comandos de terminal',
            'Lógica de repetição e tratamento de erros',
            'Sensores e guias para regulação de comportamento'
          ]
        },
        {
          id: 'context',
          title: 'Janela de Contexto (Memória de Curto Prazo)',
          color: '#fbbf24',
          side: 'right',
          children: [
            'Analogia: Memória de trabalho e rascunho ativo',
            'Ausência de estado onde cada chamada de API começa do zero',
            'Histórico reenviado a cada mensagem',
            'Limites de tokens restringindo a memória máxima de trabalho',
            'Compactação via resumo do histórico conduzido pelo harness',
            'Arquivos de projeto como AGENTS.md e CLAUDE.md'
          ]
        },
        {
          id: 'mcp',
          title: 'MCP (Adaptador Universal)',
          color: '#a78bfa',
          side: 'left',
          children: [
            'Analogia: Uma porta USB-C universal para ferramentas',
            'Model Context Protocol criado pela Anthropic',
            'Interface padronizada substituindo integrações customizadas',
            'Comunicação JSON-RPC 2.0 sobre transporte',
            'Arquitetura de servidor expondo ferramentas e recursos'
          ]
        },
        {
          id: 'skills',
          title: 'Skills (Manuais de Regras)',
          color: '#fb7185',
          side: 'left',
          children: [
            'Analogia: Um manual de bolso com instruções especializadas',
            'Regras sob demanda adicionadas diretamente ao prompt',
            'Exemplo da skill Caveman usando menos palavras de enchimento',
            'Eficiência de tokens economizando espaço de contexto na saída',
            'Diretrizes comportamentais personalizadas para fluxos locais'
          ]
        }
      ]
    }
  }
};
