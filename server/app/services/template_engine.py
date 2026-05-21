from typing import Any


def build_steps(template_steps: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Copy template steps into funnel step dicts with description and agent_instructions."""
    steps = []
    for step in template_steps:
        order = step.get("order", len(steps) + 1)
        steps.append(
            {
                "name": step["name"],
                "order": order,
                "description": step.get("description", ""),
                "agent_instructions": step.get("agent_instructions", ""),
                "status": "pending",
                "output": {},
            }
        )
    return steps
