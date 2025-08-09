# Splash Cursor - Efeito de Cursor Fluido

Este documento descreve a implementação do efeito de cursor fluido no site da AISA.

## 📝 Descrição

O Splash Cursor é um efeito visual interativo que cria um rastro fluido colorido quando o usuário move o mouse ou toca na tela. O efeito utiliza WebGL para renderizar simulações de fluidos em tempo real.

## 🎨 Características Visuais

### Cores Temáticas
O cursor fluido usa a paleta de cores do site:
- **Roxo Vibrante**: `#8412e2` (cor principal)
- **Roxo Claro**: `#a350d3`
- **Accent Text**: `#cd76ff`
- **Vermelho Principal**: `#e14e25`
- **Amarelo Principal**: `#fca502`

### Efeitos Visuais
- **Opacidade**: 80% para integração suave
- **Blend Mode**: Screen para efeito luminoso
- **Blur Sutil**: 0.5px para suavizar bordas
- **Z-index**: 9999 para ficar acima de todos os elementos

## ⚙️ Configuração

### Parâmetros Otimizados
```javascript
{
  SPLAT_RADIUS: 0.3,        // Raio do respingo
  SPLAT_FORCE: 4000,        // Força do movimento
  DENSITY_DISSIPATION: 0.95, // Dissipação da densidade
  VELOCITY_DISSIPATION: 0.98, // Dissipação da velocidade
  SIM_RESOLUTION: 64,       // Resolução da simulação
  DYE_RESOLUTION: 256       // Resolução da cor
}
```

## 🛠️ Implementação Técnica

### Arquitetura
1. **WebGL Context**: Inicialização com fallback para compatibilidade
2. **Shaders**: Vertex e Fragment shaders para renderização
3. **Framebuffers**: Double buffering para performance
4. **Event Listeners**: Mouse e touch events

### Shaders Principais
- **Splat Shader**: Cria os respingos de cor
- **Advection Shader**: Move as partículas fluidas
- **Display Shader**: Renderiza o resultado final

### Performance
- **Resolução Adaptativa**: Ajusta baseado na tela
- **GPU Acceleration**: Utiliza WebGL para performance
- **Fallback Graceful**: Desabilita se WebGL não disponível

## 📱 Compatibilidade

### Navegadores Suportados
- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari (WebKit)
- ✅ Edge

### Dispositivos
- ✅ Desktop (mouse)
- ✅ Mobile (touch)
- ✅ Tablet (touch)

### Fallbacks
- Cursor padrão se WebGL não disponível
- Console warnings para debugging
- Graceful degradation

## 🎯 Integração com o Site

### CSS Integration
```css
body {
  cursor: none; /* Hide default cursor */
}

#fluid-cursor-canvas {
  mix-blend-mode: screen;
  filter: blur(0.5px);
  opacity: 0.8;
}
```

### JavaScript Integration
```javascript
// Inicialização automática no DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  window.fluidCursor = new SplashCursor(config);
});
```

## 🔧 Customização

### Ajustar Intensidade
```javascript
// Mais sutil
SPLAT_FORCE: 2000,
DENSITY_DISSIPATION: 0.98

// Mais intenso
SPLAT_FORCE: 8000,
DENSITY_DISSIPATION: 0.90
```

### Alterar Cores
```javascript
generateColor() {
  // Modificar as cores no array colors[]
  const colors = [
    { r: 132/255, g: 18/255, b: 226/255 }, // Roxo
    // Adicionar mais cores...
  ];
}
```

### Ajustar Performance
```javascript
// Melhor performance
SIM_RESOLUTION: 32,
DYE_RESOLUTION: 128

// Melhor qualidade
SIM_RESOLUTION: 128,
DYE_RESOLUTION: 512
```

## 🚀 Eventos Especiais

### Mouse Events
- **mousemove**: Rastro contínuo
- **mousedown**: Explosão de cor

### Touch Events
- **touchmove**: Rastro em dispositivos móveis
- **touchstart**: Explosão ao tocar

### Resize Events
- **window.resize**: Redimensiona canvas automaticamente

## 🔍 Debugging

### Console Logs
```javascript
// Verificar inicialização
console.log('Fluid cursor initialized successfully');

// Verificar erros WebGL
console.warn('WebGL not supported, fluid cursor disabled');
```

### Performance Monitoring
- Frame rate automático via requestAnimationFrame
- Detecção de dispositivos com baixa performance
- Ajuste automático de qualidade

## 📊 Métricas de Performance

### Targets
- **FPS**: 60fps em desktop
- **FPS Mobile**: 30fps mínimo
- **Memory**: < 50MB GPU memory
- **CPU**: < 5% usage médio

### Otimizações
- Resolução adaptativa
- Texture pooling
- Shader compilation cache
- Event throttling

## 🛡️ Tratamento de Erros

### WebGL Errors
```javascript
try {
  // Inicialização WebGL
} catch (error) {
  console.warn('Fluid cursor disabled:', error);
  // Fallback para cursor normal
}
```

### Shader Compilation
- Verificação de compilation status
- Fallback shaders simplificados
- Error logging detalhado

## 📈 Melhorias Futuras

### Recursos Planejados
- [ ] Múltiplos pontos de toque simultâneos
- [ ] Efeitos de gravidade
- [ ] Integração com scroll do site
- [ ] Configuração via interface
- [ ] Presets temáticos

### Performance
- [ ] WebAssembly para cálculos complexos
- [ ] Worker threads para processamento
- [ ] Adaptive quality scaling
- [ ] Predictive loading

---

**Desenvolvido para o site AISA da Escale**  
Inspirado no componente React SplashCursor, adaptado para JavaScript vanilla.
