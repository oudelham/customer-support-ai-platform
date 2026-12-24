"""Mock AI providers for running Lingo2U locally without an OpenAI API key."""
from __future__ import annotations

import base64
import re
from typing import Any, TypeVar

from langchain_core.messages import AIMessage, BaseMessage
from pydantic import BaseModel

from app.ai.graph.report_graph import MistakeItem, SessionReportSchema, VocabItem
from app.ai.graph.state import CorrectionOutput, LevelGuardOutput, UnderstandResult

T = TypeVar("T", bound=BaseModel)

_SILENT_MP3_B64 = base64.b64encode(b"\xff\xfb\x90\x00" + b"\x00" * 413).decode("ascii")

_SAMPLE_CORRECTIONS: list[tuple[str, str, str, str, str]] = [
    (
        r"\byesterday i go\b",
        "Yesterday I went",
        "Use 'went' when you talk about yesterday.",
        "tense",
        "yesterday i go",
    ),
    (
        r"\bi want eat\b",
        "I want to eat",
        "Add 'to' between 'want' and 'eat'.",
        "preposition",
        "i want eat",
    ),
    (
        r"\bhow much it is\b",
        "how much is it",
        "Put 'is' before 'it' in a question.",
        "word_order",
        "how much it is",
    ),
    (
        r"\bi like play\b",
        "I like playing",
        "Say 'like playing' or 'like to play'.",
        "word_order",
        "i like play",
    ),
]


class _MockStructuredRunnable:
    """Mimics LangChain's structured-output runnable for deterministic local runs."""

    def __init__(self, schema: type[T]):
        self.schema = schema

    async def ainvoke(self, messages: list[BaseMessage]) -> Any:
        human = str(messages[-1].content) if messages else ""
        match = re.search(r"<learner_input>(.*?)</learner_input>", human, re.DOTALL)
        text = (match.group(1) if match else human).strip()
        lowered = text.lower()

        if self.schema is UnderstandResult:
            if not lowered:
                return UnderstandResult(intent="unclear")
            if any(w in lowered for w in ("quantum", "mars", "python code", "football game in 1998")):
                return UnderstandResult(intent="off_topic")
            if any(w in lowered for w in ("help", "what should i say", "don't know")):
                return UnderstandResult(intent="needs_help")
            if any(w in lowered for w in ("repeat", "say again", "pardon")):
                return UnderstandResult(intent="repeat")
            return UnderstandResult(intent="on_topic")

        if self.schema is CorrectionOutput:
            for pattern, replacement, reason, error_type, trigger in _SAMPLE_CORRECTIONS:
                if trigger in lowered:
                    return CorrectionOutput(
                        has_error=True,
                        original=text,
                        corrected=re.sub(pattern, replacement, text, flags=re.IGNORECASE),
                        reason=reason,
                        error_type=error_type,  # type: ignore[arg-type]
                    )
            return CorrectionOutput(has_error=False, original=text, corrected=text, reason="", error_type="none")

        if self.schema is LevelGuardOutput:
            return LevelGuardOutput(
                is_beginner_safe=True,
                rewritten_reply="Good job! That is very clear. What would you like to say next?",
            )

        if self.schema is SessionReportSchema:
            return SessionReportSchema(
                summary="Great work practicing with Sam! You answered in clear, simple English.",
                top_mistakes=[
                    MistakeItem(
                        wrong="Yesterday I go to the cafe.",
                        right="Yesterday I went to the cafe.",
                        why="Use 'went' for the past tense.",
                    )
                ],
                new_words=[
                    VocabItem(word="menu", meaning="a list of food and drinks", example="Can I see the menu?"),
                    VocabItem(word="coffee", meaning="a hot dark drink", example="I would like a coffee."),
                ],
                strengths="You practiced speaking in full sentences.",
                next_tip="Try using past-tense verbs like 'went' and 'ate' in your next session.",
            )

        raise ValueError(f"Unsupported mock schema: {self.schema}")


class _MockChatRunnable:
    """Mimics a LangChain chat model for Sam's tutor replies and short tip translations."""

    async def ainvoke(self, messages: list[BaseMessage]) -> AIMessage:
        sys_msg = str(messages[0].content).lower() if messages else ""
        human = str(messages[-1].content) if messages else ""
        lowered = human.lower()

        if "translate this short grammar explanation" in sys_msg:
            return AIMessage(content=f"[Translated tip] {human}")
        if "off-topic flag is true (true)" in sys_msg:
            return AIMessage(
                content="That is an interesting topic! Let us go back to our practice. What would you like to say?"
            )
        if any(w in lowered for w in ("cafe", "coffee", "sandwich", "tea", "water")):
            return AIMessage(content="Good try! A sandwich and coffee sound nice. Would you like water too?")
        return AIMessage(content="Good job! Nice to hear that from you. What do you like to do next?")


class MockLLMProvider:
    """In-memory LLM provider used when USE_MOCK_AI=true or OPENAI_API_KEY is unset."""

    def get_chat_model(self, temperature: float = 0.4) -> _MockChatRunnable:
        return _MockChatRunnable()

    def get_structured_model(self, schema: type[T], temperature: float = 0.1) -> _MockStructuredRunnable:
        return _MockStructuredRunnable(schema)


class MockSTTProvider:
    """In-memory STT provider returning a sample beginner transcript."""

    async def transcribe(self, audio_bytes: bytes, filename: str) -> str:
        return "Yesterday I go to the cafe."


class MockTTSProvider:
    """In-memory TTS provider returning a short silent MP3 clip."""

    async def synthesize_base64(self, text: str, slow: bool = False) -> str:
        return _SILENT_MP3_B64
