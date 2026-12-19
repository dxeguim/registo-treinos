// Vibração curta nos botões.
// Android (Chrome, Brave): usa a API de vibração.
// iPhone (Safari 18 ou mais recente): um interruptor escondido dispara o toque do sistema.
// Onde não há suporte (computador, versões antigas), não acontece nada e nada falha.

let aExecutar = false

export function haptic(forte = false) {
  if (aExecutar) return
  aExecutar = true

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(forte ? [12, 40, 12] : 8)
    } else if (typeof document !== 'undefined') {
      const etiqueta = document.createElement('label')
      etiqueta.setAttribute('aria-hidden', 'true')
      etiqueta.style.display = 'none'

      const campo = document.createElement('input')
      campo.type = 'checkbox'
      campo.setAttribute('switch', '')
      etiqueta.appendChild(campo)

      document.head.appendChild(etiqueta)
      try {
        etiqueta.click()
      } finally {
        document.head.removeChild(etiqueta)
      }
    }
  } catch {
    // sem suporte, ignora
  } finally {
    aExecutar = false
  }
}
