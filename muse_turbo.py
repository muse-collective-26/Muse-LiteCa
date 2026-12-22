from __future__ import annotations

import logging
import os
import re

import torch

logger = logging.getLogger("muse_liteca")

AUTO = "Auto (find it)"
NONE = "None (never switch)"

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
