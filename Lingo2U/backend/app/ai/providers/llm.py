from abc import ABC, abstractmethod
from typing import Any, Type, TypeVar
from pydantic import BaseModel, SecretStr
from langchain_openai import ChatOpenAI
from langchain_core.language_models import BaseChatModel
from app.core.config import settings

T = TypeVar("T", bound=BaseModel)


class LLMProvider(ABC):
    @abstractmethod
    def get_chat_model(self, temperature: float = 0.4) -> Any:
        pass

    @abstractmethod
    def get_structured_model(self, schema: Type[T], temperature: float = 0.1) -> Any:
        pass


class OpenAILLMProvider(LLMProvider):
    def get_chat_model(self, temperature: float = 0.4) -> BaseChatModel:
        return ChatOpenAI(
            model=settings.LLM_MODEL,
            api_key=SecretStr(settings.OPENAI_API_KEY),
            temperature=temperature,
        )

    def get_structured_model(self, schema: Type[T], temperature: float = 0.1):
        model = self.get_chat_model(temperature=temperature)
        return model.with_structured_output(schema)


def get_llm_provider() -> LLMProvider:
    if settings.use_mock_ai:
        from app.ai.providers.mock import MockLLMProvider

        return MockLLMProvider()  # type: ignore[return-value]
    return OpenAILLMProvider()
