import asyncio
from OpenAiService import openaiService, prompter_single_model


question_list = ["hi there how are u"]
obj = asyncio.run(prompter_single_model(question_list, "claudesonnet4"))
print(obj)