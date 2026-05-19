from copy import deepcopy
from typing import Any


def merge_config(base: dict[str, Any], override: dict[str, Any]) -> dict[str, Any]:
    merged = deepcopy(base)
    for key, value in override.items():
        if isinstance(value, dict) and isinstance(merged.get(key), dict):
            merged[key] = merge_config(merged[key], value)
        else:
            merged[key] = value
    return merged


class TemplateEngine:
    def build_steps(self, template_steps: list[dict[str, Any]], overrides: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
        steps = []
        for index, step in enumerate(template_steps, start=1):
            key = step.get("key", f"step_{index}")
            config = merge_config(step.get("config", {}), overrides.get(key, {}))
            steps.append(
                {
                    "name": step["name"],
                    "type": step["type"],
                    "order": step.get("order", index),
                    "config": config,
                }
            )
        return steps
