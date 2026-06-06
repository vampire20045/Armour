import openai
import httpx
import base64
import time
import asyncio
from app_config import config
#import numpy as np 
from llama_index.embeddings.openai import OpenAIEmbedding
from llama_index.llms.openai_like import OpenAILike


#from application.Keys.imp import list_of_models
class openaiService:

    def __init__(self) -> None:
        self.username = config.openai_username
        self.password = config.openai_password

    def _init_openai_client(self, endpoint):    
        """To initialize AML hosted services

        Args:
            endpoint (str): Centralized AML-LLM services hosted URL

        Returns:
            object: _description_
        """
        api_key, headers = self.generate_key_header()
        client = openai.OpenAI(
            api_key=api_key,
            base_url=endpoint,
            default_headers=headers,
            http_client=httpx.Client(verify=r'C:\Users\GuptaAr\Documents\Armour\Armour\web\ui\client\ca-bundle.crt', timeout=config.http_timeout)
        )
        async_client = openai.AsyncClient(
            api_key=api_key,
            base_url=endpoint,
            default_headers=headers,
            http_client=httpx.AsyncClient(verify=r'C:\Users\GuptaAr\Documents\Armour\Armour\web\ui\client\ca-bundle.crt', timeout=config.http_timeout)
        )
        return client, async_client

    def generate_key_header(self):
        api_key = self.generate_base64_string()
        headers = {
            'accept': 'application/json',
            'Authorization': "Basic {}".format(api_key)
        }
        return api_key,headers

    def generate_base64_string(self):
        """
        To Encode username & password strings into base64
        """

        sample_string = self.username + ":" + self.password
        sample_string_bytes = sample_string.encode("ascii")

        base64_bytes = base64.b64encode(sample_string_bytes)
        base64_string = base64_bytes.decode("ascii")
        return base64_string

    def init_embedding_model(self,endpoint,
                            batch_size=100,
                            model="text-embedding-ada-002",):
        """To initialize embedding model

        Args:
            endpoint (str): Centralized AML-LLM services hosted URL
            batch_size (int, optional): batch_size. Defaults to 100.
            model (str, optional): model name mapped to AML-LLM embedding model (embed-large). Defaults to "text-embedding-ada-002".

        Returns:
            object: return embedding model
        """
        client,async_client = self._init_openai_client(endpoint)
        embed_model = OpenAIEmbedding(model=model,  ## Mapped to AML-LLM embedding model (embed-large)
                                    embed_batch_size=batch_size)
        embed_model._client = client
        embed_model._aclient = async_client
        return embed_model

    def init_llm_model(self,endpoint,
                    model_name,
                    **kwargs):
        """To initialize LLM model

        Args:
            endpoint (str): Centralized AML-LLM services hosted URL
            model_name (str): model_name

        Returns:
            object: return LLM model object
        """
        client,async_client = self._init_openai_client(endpoint)

        llm =   OpenAILike(model=model_name,
                    is_chat_model=True,
                    context_window=75000,
                    max_tokens=3000,
                    temperature=0.1,
                    )
        llm._client = client
        llm._aclient = async_client
        return llm



def custom_llm_call(llm,prompt):  
    model = llm.model
    completion = llm._client.chat.completions.create(
        model=model,
        messages=[{"role": "system", "content": "You are an Infineon Bot"},
                  {"role": "user", "content": prompt}],
        stream=False,
        temperature=0,
    )

    return completion.choices[0].message.content

# Async version of custom_llm_call
async def custom_llm_call_async(llm, prompt):
    model = llm.model
    completion = await llm._aclient.chat.completions.create(
        model=model,
        messages=[{"role": "system", "content": "You are a research assistant bot for Infineon, providing detailed and accurate answers based on the provided context."},
                  {"role": "user", "content": prompt}],
        stream=False,
        temperature=0,
    )

    return completion.choices[0].message.content


async def prompter_single_model(questions: list, model: str):
    """
    Prompt multiple questions in parallel using the specified model.
    
    Args:
        questions (list): List of prompt strings to send to the LLM
        model (str): Model name to use
        
    Returns:
        list: List of responses, where each response is wrapped in a list
    """
    service = openaiService()
    llm = service.init_llm_model(endpoint="https://gpt4ifx.icp.infineon.com", model_name=model)
    
    async def process_question(question):
        start = time.perf_counter()
        response = await custom_llm_call_async(llm=llm, prompt=question)
        elapsed = time.perf_counter() - start
        return [response]
    
    tasks = [process_question(q) for q in questions]
    results = await asyncio.gather(*tasks)
    return results


