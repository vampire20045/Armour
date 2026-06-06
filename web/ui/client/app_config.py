import os
from pathlib import Path

class ConfigManager:
    """Configuration manager for environment variables"""
    
    def __init__(self):
        self._load_env_file()
    
    def _load_env_file(self):
        """Load environment variables from .env file if it exists"""
        env_file = Path(__file__).parent / ".env"
        if env_file.exists():
            with open(env_file, 'r') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#') and '=' in line:
                        key, value = line.split('=', 1)
                        os.environ[key.strip()] = value.strip()
    
    @property
    def openai_username(self) -> str:
        return os.getenv('OPENAI_USERNAME')
    
    @property
    def openai_password(self) -> str:
        return os.getenv('OPENAI_PASSWORD')
    
    @property
    def qdrant_endpoint(self) -> str:
        return os.getenv('QDRANT_ENDPOINT')
    
    @property
    def qdrant_api_key(self) -> str:
        return os.getenv('QDRANT_API_KEY')
    
    @property
    def qdrant_collection_name(self) -> str:
        return os.getenv('QDRANT_COLLECTION_NAME')
    
    @property
    def embedding_endpoint(self) -> str:
        return os.getenv('EMBEDDING_ENDPOINT')
    
    @property
    def ssl_ca_bundle_path(self) -> str:
        return os.getenv('SSL_CA_BUNDLE_PATH')
    
    @property
    def http_timeout(self) -> int:
        timeout = os.getenv('HTTP_TIMEOUT')
        return int(timeout) if timeout else None
    
    @property
    def qdrant_timeout(self) -> int:
        timeout = os.getenv('QDRANT_TIMEOUT')
        return int(timeout) if timeout else None
    
    @property
    def default_llm_model(self) -> str:
        return os.getenv('DEFAULT_LLM_MODEL')
    
    @property
    def default_research_type(self) -> str:
        return os.getenv('DEFAULT_RESEARCH_TYPE')
    
    @property
    def responses_dir(self) -> str:
        return os.getenv('RESPONSES_DIR')
    
    @property
    def max_chunks(self) -> int:
        chunks = os.getenv('MAX_CHUNKS')
        return int(chunks) if chunks else None
    
    @property
    def max_chunk_size(self) -> int:
        size = os.getenv('MAX_CHUNK_SIZE')
        return int(size) if size else None

    @property
    def reranker_url(self) ->str:
        return os.getenv('reranker_url')

# Global config instance
config = ConfigManager()