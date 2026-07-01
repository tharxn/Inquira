chat_history = {}

def save_message(
        document_id,
        role,
        content
):
    if document_id not in chat_history:
        chat_history[document_id] = []

    chat_history[document_id].append({
        "role": role,
        "content": content
    })

def get_history(
        document_id
):
    return chat_history.get(document_id,[])