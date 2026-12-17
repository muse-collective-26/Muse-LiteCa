"""Muse LiteCa - plug-in speed-up node for MiniMax H3 (Muse Collective). [2026-12-17]
Goes on the MODEL line after every loader and LoRA, before the Director/sampler. Leave it out to switch it off."""
from comfy_api.latest import ComfyExtension, io

from .muse_liteca_node import MuseLiteCa

WEB_DIRECTORY = "./js"


class _MuseLiteCaExtension(ComfyExtension):
    async def get_node_list(self) -> list[type[io.ComfyNode]]:
        return [MuseLiteCa]


async def comfy_entrypoint() -> ComfyExtension:
    return _MuseLiteCaExtension()


__all__ = ["WEB_DIRECTORY", "comfy_entrypoint"]
