from config import search_tool

results = search_tool.invoke({
    'query': ' What are multi-agen AI systems?'
})

print(results)