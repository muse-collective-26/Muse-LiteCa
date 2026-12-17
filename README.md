# Muse LiteCa

A Muse Collective node for ComfyUI that makes full-step **MiniMax H3** renders faster.
Some sampling steps are rebuilt from a small cache instead of running the whole model,
so 20–50 step renders take less time with almost the same picture.

It's a ComfyUI port of **LiteCa** by Mian-Heng Shan and co-authors (see [Credits](#credits)).

> **Test release.** Tested on MiniMax H3 only. Please report errors and your render times.

![8-step Turbo vs 20, 30 and 50 steps](docs/h3-steps-vs-time.png)

## What you get

On our test (same prompt, seed and official H3 Ref2VA int8 model, 32 GB card):

| Run | Total time | Result |
|---|---|---|
| 8 steps + Turbo LoRA (node off) | 4:03 | Fastest, lost the sleeves, background changed most |
| 20 steps + Muse LiteCa | 5:41 | Close to 50 steps |
| 30 steps + Muse LiteCa | 7:35 | Near-equal to 50 steps |
| 50 steps + Muse LiteCa | 11:53 | Best quality |

The same 50-step render without the node sampled in 973 s, against 605 s with it (about 1.6x faster).
Your times will differ with your card and settings.

## Requirements

- **ComfyUI 0.46.0 or newer** (it uses ComfyUI's newer H3 code). On an older ComfyUI the node
  stops straight away and tells you to update.
- No extra Python packages and no model downloads.

## Install

**ComfyUI Manager:** Install via Git URL → `https://github.com/muse-collective-26/Muse-LiteCa`

**Or by hand:**

```
cd ComfyUI/custom_nodes
git clone https://github.com/muse-collective-26/Muse-LiteCa
```

Or download the ZIP from this page (Code → Download ZIP), unzip it into `ComfyUI/custom_nodes`,
and rename the folder to `Muse-LiteCa`. Then restart ComfyUI.

## Use

1. Add **Muse LiteCa** (category *Muse Collective*).
2. Plug it in on the model line: **after** your model loader and all your LoRAs, **before** the
   sampler (or the Muse Director's model input).
3. Leave the settings as they are:
   - **speed:** balanced (quality = safer, fast = quicker)
   - **turbo LoRA:** Auto (find it)
   - **switch at (steps):** 12
   - **cache device:** auto
4. Use **20 to 30 steps**, sampler **euler**, scheduler **simple** or **beta**.

**Don't** use it with LCM or other turbo samplers, or at 8 steps. There's nothing to save there.

To turn it off, bypass the node (Ctrl+B).

## The Turbo LoRA switch

Keep your Turbo / step-distill LoRA plugged in as normal. The node recognises it in the model's
LoRA chain (nothing extra is loaded):

- **Under 12 steps:** a normal Turbo run. Nothing is cached.
- **12 steps or more:** only the Turbo LoRA is switched off for that run, so full steps aren't
  ruined by it. Your other LoRAs stay on. It's put back afterwards.

Set **turbo LoRA** to *None (never switch)* to keep it on, or pick one LoRA by name.

## Memory

The cache needs some memory (about 5–6 GB in our H3 tests). With
**cache device: auto** it stays on the GPU when there's room and moves to system RAM when there
isn't, so on a 16 GB card it will usually use system RAM.

## Credits

- **LiteCa method and code:** *LiteCa: Memory-Efficient Feature Caching for Diffusion Acceleration*,
  Mian-Heng Shan, Cheng-De Fan, Cheng-Yu Yang, Cheng-Kuan Lin, Yu-Chee Tseng, Yu-Lun Liu
  (arXiv 2612.06318). <https://github.com/samynhn/LiteCa>, Apache-2.0.
- **ComfyUI port with MiniMax H3 support:** WAS Node Suite by Jordan Thompson (WASasquatch),
  <https://github.com/WASasquatch/was-node-suite-comfyui>, MIT.
- **Muse Collective:** standalone package, Turbo LoRA switch, auto cache device, newer-ComfyUI
  check, Muse report panel.

Full details in [NOTICE.md](NOTICE.md) and [liteca/NOTICE.md](liteca/NOTICE.md).

## Licence

- Muse Collective's own code: MIT ([LICENSE](LICENSE)).
- Code taken from WAS Node Suite: MIT ([LICENSE.was-node-suite](LICENSE.was-node-suite)).
- Code taken from LiteCa: Apache-2.0 ([liteca/LICENSE.liteca](liteca/LICENSE.liteca)).
