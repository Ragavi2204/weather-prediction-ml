import os
from dotenv import load_dotenv
from openai import OpenAI

# Load .env
load_dotenv()

def test():
    api_key = os.getenv('OPENAI_API_KEY')
    print(f"API KEY: {api_key[:10]}...")
    client = OpenAI(api_key=api_key)
    try:
        print("Sending request to OpenAI (Sync)...")
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "Hello"}
            ],
            max_tokens=10
        )
        print(f"REPLY: {response.choices[0].message.content}")
    except Exception as e:
        print(f"CATCHED ERROR: {e!r}")

if __name__ == "__main__":
    test()
