# Muse LiteCa — credits (2026-12-17)

- **LiteCa** method: *LiteCa: Memory-Efficient Feature Caching for Diffusion Acceleration*,
  Mian-Heng Shan et al. <https://github.com/samynhn/LiteCa> — Apache-2.0, see `liteca/LICENSE.liteca`
  and `liteca/NOTICE.md`.
- **ComfyUI port with MiniMax H3 support**: WAS Node Suite by Jordan Thompson (WASasquatch),
  <https://github.com/WASasquatch/was-node-suite-comfyui> v3.19.9 — MIT, see `LICENSE.was-node-suite`.
  Taken: `modules/model/liteca/*` and `nodes/sampling/liteca.py`.

Muse Collective changes: own package (no WAS Node Suite needed), node renamed "Muse LiteCa"
(`MuseLiteCa`, category Muse Collective), WAS logger/report widget swapped for standard logging
and a Muse-styled report panel (`js/muse_liteca.js`, event `muse.liteca.report`). The caching
code itself is unchanged.

Added by Muse Collective (2026-12-17): the Turbo LoRA switch (`muse_turbo.py`, finds the Turbo
LoRA already in the model by its weights and turns only it off for full-step runs), the "auto"
cache device (GPU when there is room, else system RAM) and a check that stops on ComfyUI versions
whose H3 code is too old.
