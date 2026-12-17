"""[2026-12-17] Muse LiteCa Turbo switch - finds the Turbo (few-step) LoRA among the LoRAs already on the model.

Andy: "it isn't loading the LoRA in the node, it's just recognising it ... auto recognition". The LoRA loaders before
the node stay as they are; this only works out which of the model's weight patches came from a Turbo LoRA file, by
comparing a fingerprint of each patch tensor (shape + first 16 values) with the tensors in the file. At sampling time
run.py takes exactly those patches off for runs at or above "switch at" steps (and caches), and leaves everything as
it is below (a normal Turbo run, no cache).

Tested offline 2026-12-17: pika_h3_flex_turbo_8step_hd_ref2va + h3_character_swap_v1.5 + Emma Turbo V2 loaded
together -> 208 of 208 Pika patches found, 0 of the others; Emma is not even a candidate.
"""
from __future__ import annotations

import logging
import os
import re

import torch

logger = logging.getLogger("muse_liteca")

AUTO = "Auto (find it)"
NONE = "None (never switch)"

# A few-step distill by its name: a step count not followed by more digits (8step, 4to8step, _4step; NOT the training
# checkpoints "V16-step00002250"), or a distill word. "Turbo" on its own does not count: Andy's "Emma Turbo" LoRAs are
# character LoRAs.
# [2026-12-17] + Pika flex (Andy: pika_h3_flex_ref2va_v1_bf16 is a few-step LoRA but its name has no step word)
RULE = re.compile(r"(\d+(?:to\d+)?[ _-]?step(?!\d)|lightx2v|dmad|anyflow|(?<![a-z])lcm(?![a-z])|opsd|distill|"
                  r"lightning|hyper[ _-]?sd|pika[ _-]?h3[ _-]?flex)", re.I)


def lora_names() -> list[str]:
    try:
        import folder_paths
        return list(folder_paths.get_filename_list("loras"))
    except Exception:
        return []


def candidates() -> list[str]:
    return [n for n in lora_names() if RULE.search(os.path.basename(n))]


def _fp(t: torch.Tensor):
    return tuple(t.shape), tuple(t.reshape(-1)[:16].detach().to("cpu", torch.float16).float().tolist())


def _tensors(value) -> list:
    weights = getattr(value, "weights", None)
    if isinstance(weights, (tuple, list)):
        return [t for t in weights if isinstance(t, torch.Tensor)]
    if isinstance(value, tuple) and len(value) == 2 and isinstance(value[1], tuple):
        return [t for t in value[1] if isinstance(t, torch.Tensor)]
    return []


def _index(model) -> dict:
    index = {}
    for patches in (getattr(model, "patches", None) or {}).values():
        for patch in patches:
            if not isinstance(patch, tuple) or len(patch) < 2:
                continue
            for t in _tensors(patch[1]):
                try:
                    index.setdefault(_fp(t), []).append(patch[1])
                except Exception:
                    continue
    return index


def _match(path: str, index: dict, first: int | None = None) -> list:
    from safetensors import safe_open

    found, seen = [], set()
    with safe_open(path, framework="pt") as f:
        keys = list(f.keys())
        for key in keys if first is None else keys[:first]:
            for value in index.get(_fp(f.get_tensor(key)), ()):
                if id(value) not in seen:
                    seen.add(id(value))
                    found.append(value)
    return found


def find(model, choice: str):
    """-> (file name or "", [patch values from it]) for the Turbo LoRA on `model` (before the node)."""
    if not choice or choice == NONE:
        return "", []
    try:
        import folder_paths
        index = _index(model)
        if not index:
            return "", []
        names = candidates() if choice == AUTO else [choice]
        for name in names:
            path = folder_paths.get_full_path("loras", name)
            if not path or not path.endswith(".safetensors"):
                continue
            try:
                if choice == AUTO and not _match(path, index, first=4):
                    continue
                values = _match(path, index)
            except Exception as error:
                logger.debug("Muse LiteCa: couldn't read %s (%s)", name, error)
                continue
            if values:
                return name, values
    except Exception:
        logger.warning("Muse LiteCa: Turbo LoRA search failed", exc_info=True)
    return "", []
