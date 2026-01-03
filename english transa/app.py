import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
# Enable CORS for the local frontend
CORS(app)

API_KEY = os.getenv("API_KEY")
# Using the specific model ID requested: deepseek/deepseek-r1-0528:free
MODEL_NAME = "deepseek/deepseek-r1-0528:free"
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

@app.route('/translate', methods=['POST'])
def translate():
    data = request.json
    text = data.get('text')
    source_lang = data.get('from', 'auto')
    target_lang = data.get('to', 'es')

    if not text:
        return jsonify({"error": "No text provided"}), 400

    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5000", # Required by OpenRouter
        "X-Title": "Glolbe Translater"
    }

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": f"You are a professional translator. Translate the text from {source_lang} to {target_lang}. Return ONLY the translated text without any explanations or 'thinking' process."
            },
            {
                "role": "user",
                "content": text
            }
        ]
    }

    try:
        response = requests.post(OPENROUTER_URL, headers=headers, json=payload)
        response.raise_for_status()
        result = response.json()
        
        if 'choices' in result:
            translated_text = result['choices'][0]['message']['content']
            # Clean up potential <think> tags if they still appear
            import re
            cleaned_text = re.sub(r'<think>.*?</think>', '', translated_text, flags=re.DOTALL).strip()
            return jsonify({"translation": cleaned_text})
        else:
            return jsonify({"error": "Unexpected response format from OpenRouter", "details": result}), 502

    except requests.exceptions.HTTPError as e:
        status_code = e.response.status_code
        try:
            err_details = e.response.json()
        except:
            err_details = e.response.text
        return jsonify({"error": f"API Error: {status_code}", "details": err_details}), status_code
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv("PORT", 5000))
    print(f"Glolbe Translater Backend running on http://localhost:{port}")
    app.run(host='0.0.0.0', port=port, debug=True)
