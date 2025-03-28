import requests
from flask import Flask, jsonify, request
from flask_cors import CORS
import redis
import hashlib
import json

app = Flask(__name__)

CORS(app)

def load_config(config_path="config.json"):
    with open(config_path, "r") as file:
        config = json.load(file)
    return config
config = load_config()

redis_config = config["redis"]
ollama_config = config["ollama"]

if(redis_config["use_redis"]):
    try:
        r = redis.StrictRedis(host= redis_config['host'], port=redis_config['port'], password=redis_config['password'], db=redis_config['db'], decode_responses=True)
    except redis.ConnectionError:
        print("Error: Redis Connection Error")
else:
    print("Redis disabled")


def simplify_text(text):
    ollama_api_url = ollama_config["base_url"]
    payload = {
        "model": ollama_config["model"],
        "prompt": f"Simplify the following text ensuring it remains clear and natural. After simplifying, return the result in a JSON format with the key 'simplified' \"{text}\"",
        "format": "json",
        "stream": False
        }
    try:
        response = requests.post(ollama_api_url, json=payload, headers={})
        print(response.json())
        if response.status_code == 200:
            simplified = json.loads(response.json()["response"])["simplified"]
            return simplified
        else:
            return text
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/simplify', methods=['POST'])
def post_data():
    original_text = request.get_json().get('text')
    print(original_text)
    if(redis_config["use_redis"]):
        try:
            encoded_key = hashlib.sha256(original_text.encode()).hexdigest()
            print(encoded_key)
            simplified_text = r.get(encoded_key)
        except redis.ConnectionError:
            print("Error: Redis Connection Error")
            simplified_text = None            
    else:
        simplified_text = None

    if simplified_text:
        print('found in redis')
        return jsonify({'simplified_text': simplified_text})
    else:
        print('not found in redis')
        simplified_text = simplify_text(original_text)
        print(simplified_text)
        if(redis_config["use_redis"]):
            try:
                r.set(encoded_key, simplified_text)
            except redis.ConnectionError:
                print("Error: Redis Connection Error")
        return jsonify({'simplified_text': simplified_text}), 201

if __name__ == '__main__':
    app.run(debug=True)