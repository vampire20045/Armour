"""
Minimal standalone script to call the GPT4IFX model.

Usage:
    python call_model.py "Your prompt here"
    # or just run it to use the built-in demo prompt.

Reads credentials from web/ui/client/.env via app_config.
"""

import os
import sys
from pathlib import Path

# Make the client folder importable (OpenAiService + app_config live there)
_CLIENT_DIR = str(Path(__file__).resolve().parent.parent / "client")
if _CLIENT_DIR not in sys.path:
    sys.path.insert(0, _CLIENT_DIR)

from OpenAiService import openaiService, custom_llm_call
from app_config import config as cfg


def call_model(prompt: str,
               endpoint: str | None = None,
               model_name: str | None = None) -> str:
    """Send `prompt` to the GPT4IFX endpoint and return the raw text response."""
    endpoint = endpoint or os.getenv(
        "OPENAI_ENDPOINT", "https://gpt4ifx.icp.infineon.com"
    )
    model_name = (
        model_name
        or getattr(cfg, "default_llm_model", None)
        or os.getenv("OPENAI_MODEL", "claudesonnet4")
    )

    service = openaiService()
    llm = service.init_llm_model(endpoint=endpoint, model_name=model_name)
    return custom_llm_call(llm, prompt)


if __name__ == "__main__":
    user_prompt = (
        " ".join(sys.argv[1:])
        if len(sys.argv) > 1
        else "Say hello and confirm you are reachable."
    )
    print(f"--- Prompt ---\n{user_prompt}\n")
    response = call_model(user_prompt)
    print(f"--- Response ---\n{response}")
