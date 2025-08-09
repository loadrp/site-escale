# AISA - Agente de IA da Escale

Uma landing page moderna e responsiva para apresentar a AISA, a agente de IA da Escale que transforma conversas em vendas.

## 🚀 Características

### Design e Visual
- **Design moderno** com glassmorphism e gradientes animados
- **Totalmente responsivo** para dispositivos móveis e desktop
- **Animações suaves** com CSS3 e JavaScript
- **Tema escuro** com acentos em roxo vibrante
- **Tipografia otimizada** com Plus Jakarta Sans

### Funcionalidades Interativas
- **Carrossel de agentes** com navegação automática e manual
- **Scroll horizontal** de casos de sucesso
- **Animações de entrada** baseadas em scroll
- **Menu mobile** responsivo
- **Efeitos hover** em botões e cards
- **Navegação suave** entre seções

### Performance e Acessibilidade
- **Otimizado para performance** com lazy loading
- **Acessível** com foco em navegação por teclado
- **SEO friendly** com estrutura semântica
- **Cross-browser** compatível

## 📁 Estrutura do Projeto

```
/home/lucas/escale/site/
├── index.html          # Página principal
├── script.js           # JavaScript para interatividade
├── styles.css          # Estilos personalizados
└── README.md          # Documentação
```

## 🎨 Paleta de Cores

```css
--main-red: #e14e25
--main-yellow: #fca502
--roxo-vibrante: #8412e2
--roxo-claro: #a350d3
--accent-text: #cd76ff
```

## 🛠️ Tecnologias Utilizadas

- **HTML5** - Estrutura semântica
- **CSS3** - Estilos e animações
- **JavaScript (ES6+)** - Interatividade
- **Tailwind CSS** - Framework CSS utilitário
- **Plus Jakarta Sans** - Tipografia

## 📱 Seções da Página

### Header
- Logo animado com gradiente
- Navegação responsiva
- Botão CTA para demonstração

### Hero
- Título principal impactante
- Descrição da solução
- Call-to-action principal com animação pulse

### Social Proof
- Cards de casos de sucesso
- Métricas de performance
- Logos de clientes

### Agentes Especializados
- Carrossel com 4 tipos de agentes
- Navegação com dots e setas
- Auto-play com pausa em hover

### Integrações
- Grid de ferramentas integradas
- Hover effects em cada item

### CTA Final
- Chamada para ação secundária
- Design glassmorphism

### Footer
- Informações da empresa
- Links para redes sociais

## 🎛️ Funcionalidades JavaScript

### Classes Principais

1. **AgentsCarousel**
   - Gerencia o carrossel de agentes
   - Auto-play com controles manuais
   - Indicadores visuais ativos

2. **SocialProofScroll**
   - Controla scroll horizontal dos cards
   - Botões de navegação

3. **AnimationObserver**
   - Animações baseadas em scroll
   - Intersection Observer API

4. **MobileMenu**
   - Menu responsivo para mobile
   - Toggle de visibilidade

## 🎨 Melhorias Implementadas

### Visual
- Efeitos de hover em cards
- Animações de entrada suaves
- Gradientes animados no logo
- Glassmorphism nos elementos

### UX/UI
- Navegação suave entre seções
- Feedback visual em interações
- Carregamento progressivo
- Estados de foco acessíveis

### Performance
- GPU acceleration para animações
- Will-change para otimização
- Debounce em eventos de scroll
- Lazy loading para imagens

## 🚀 Como Usar

1. Abra o arquivo `index.html` em um navegador
2. Ou configure um servidor local:
   ```bash
   # Python
   python -m http.server 8000
   
   # Node.js
   npx serve .
   ```

## 📝 Customização

### Cores
Edite as variáveis CSS em `styles.css`:
```css
:root {
    --main-red: #e14e25;
    --main-yellow: #fca502;
    --roxo-vibrante: #8412e2;
    --roxo-claro: #a350d3;
}
```

### Conteúdo
Modifique o texto diretamente no `index.html` nas seções desejadas.

### Animações
Ajuste os tempos de animação em `script.js`:
```javascript
// Exemplo: alterar velocidade do carrossel
setInterval(() => {
    this.nextSlide();
}, 5000); // 5 segundos
```

## 🔧 Próximas Melhorias

- [ ] Integração com formulário de contato
- [ ] Analytics e tracking
- [ ] Otimização de imagens
- [ ] PWA (Progressive Web App)
- [ ] Testes automatizados
- [ ] Integração com CMS

## 📞 Suporte

Para dúvidas ou sugestões sobre esta landing page, entre em contato com a equipe de desenvolvimento.

---

Desenvolvido com ❤️ para a Escale
