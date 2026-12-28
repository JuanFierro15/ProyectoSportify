/**
 * Si el foco está dentro de lo que anima `entrada` (un tween de GSAP), la deja
 * en su estado final y detenida. Se llama cuando entra el foco y en
 * `onLeaveBack`, para que el `reverse` del scroll no oculte lo enfocado.
 */
export function mantenerVisibleConFoco(entrada) {
  if (entrada.targets().some((el) => el.contains(document.activeElement))) {
    entrada.progress(1).pause();
  }
}
