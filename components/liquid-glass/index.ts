// Liquid Glass — selected pilots for Xirel (Phase 4).
// Byte-copied from github.com/bilalgursen/liquid-glass (MIT, (c) 2026 Bilal
// Abdullah Gürşen) `src/components/liquid-glass/`, trimmed to the three files
// this app pilots: GlassButton (hero over-image CTA), GlassSlideToConfirm
// (checkout confirmation), and sweepPage (single order-confirmation sweep).
// Only files reachable from these pilots are kept; the rest of the upstream
// folder (dialogs, menus, carousels, inputs, …) is deliberately NOT shipped.
// Behaviour guards (prefers-reduced-motion freeze, WebGL-off / context-lost
// CSS fallback) live in the copied engine — do not add duplicate guards here.
// See DESIGN.md → Motion for where glass may and may not appear.
export { GlassButton, type GlassButtonProps, type GlassButtonSize } from "./glass-button";
export {
  GlassSlideToConfirm,
  type GlassSlideToConfirmProps,
  type GlassSlideState,
  type GlassSlideSize,
} from "./glass-slide-to-confirm";
export { sweepPage, sweepFrom, type SweepOptions, type SweepFrom } from "./glass-sweep";
