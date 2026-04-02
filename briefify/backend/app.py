import os
import re
import tempfile
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import whisper

load_dotenv()

app = Flask(__name__)
CORS(app)

app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50 MB
ALLOWED_EXTENSIONS = {'mp3', 'wav', 'm4a', 'ogg', 'flac', 'webm'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

print("Loading Whisper model...")
model = whisper.load_model("tiny")
print("Whisper loaded ✓")

def extractive_fallback(transcript):
    # Split transcript into sentences
    sentences = re.split(r'(?<=[.!?])\s+', transcript)
    sentences = [s.strip() for s in sentences if s.strip()]
    
    # Sort by length descending and take top 5
    top_sentences = sorted(sentences, key=len, reverse=True)[:5]
    return top_sentences

def generate_paragraph_summary(transcript):
    prompt = f"""Write a short, engaging summary paragraph of the following transcript. Only respond with the paragraph, nothing else.

Transcript:
{transcript}
"""

    try:
        response = requests.post('http://localhost:11434/api/generate', json={
            "model": "llama3.2",
            "prompt": prompt,
            "stream": False
        }, timeout=120)
        
        if response.status_code == 200:
            data = response.json()
            return data.get('response', '').strip()
        return "Summary generation failed."
    except:
        return "Summary generation failed (Ollama unavailable)."

def summarize_with_ollama(transcript):
    prompt = f"""Extract exactly 6 highly informative key takeaways from the following transcript. 
Provide enough substantial context in each point so that a reader perfectly understands the core message without reading the full text.

Respond ONLY with a bulleted list. Start each point with •. Do not include any introductory or concluding sentences.

Transcript:
{transcript}
"""

    try:
        response = requests.post('http://localhost:11434/api/generate', json={
            "model": "tinyllama",
            "prompt": prompt,
            "stream": False
        }, timeout=120)
        
        if response.status_code == 200:
            data = response.json()
            response_text = data.get('response', '')
            
            # Parse response: split by newline, keep lines with •, strip • and whitespace
            lines = response_text.split('\n')
            key_points = []
            for line in lines:
                if '•' in line:
                    clean_line = line.replace('•', '').strip()
                    if clean_line:
                        key_points.append(clean_line)
            
            if key_points:
                return key_points
            
        return extractive_fallback(transcript)
    except Exception as e:
        print(f"Ollama error: {e}")
        return extractive_fallback(transcript)

@app.route('/api/transcribe', methods=['POST'])
def transcribe():
    if request.form.get("demo") == "true":
        return jsonify({
            "transcript": "Today's lecture covered the fundamentals of artificial intelligence and machine learning. We began by discussing supervised learning, where algorithms learn from labeled training data to make predictions. The professor then explained unsupervised learning, which finds hidden patterns in unlabeled data through techniques like clustering. A key takeaway was that data quality and quantity significantly impact model performance. The session also addressed overfitting, where a model performs well on training data but poorly on new data. Regularization techniques like dropout and L2 penalty were introduced as solutions. The class concluded with a live demo using Python and scikit-learn to classify handwritten digits.",
            "keyPoints": [
                "Supervised learning trains algorithms using labeled data to make accurate predictions",
                "Unsupervised learning discovers hidden patterns in data without labels using clustering",
                "Data quality and quantity are the biggest factors in determining model performance",
                "Overfitting occurs when a model memorizes training data but fails on new examples",
                "Regularization techniques like dropout and L2 penalty help prevent overfitting",
                "A live scikit-learn demo showed digit classification using machine learning in Python"
            ],
            "summary": "This lecture provides a comprehensive overview of fundamental artificial intelligence concepts. It breaks down the differences between supervised and unsupervised learning while emphasizing the critical importance of data quality. Additionally, it highlights common pitfalls like overfitting and demonstrates practical solutions such as regularization and dropout, concluding with a practical scikit-learn coding demonstration.",
            "model": "llama3.2 (demo mode)",
            "warning": "",
            "demo": True
        })

    if 'audio' not in request.files:
        return jsonify({"error": "No audio file provided"}), 400
        
    file = request.files['audio']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if file and allowed_file(file.filename):
        # Save to temp file
        ext = file.filename.rsplit('.', 1)[1].lower()
        fd, temp_path = tempfile.mkstemp(suffix=f'.{ext}')
        os.close(fd)
        
        try:
            file.save(temp_path)
            
            # Transcribe
            result = model.transcribe(temp_path, fp16=False)
            transcript = result['text']
            
            # Summarize
            key_points = summarize_with_ollama(transcript)
            summary_text = generate_paragraph_summary(transcript)
            
            return jsonify({
                "transcript": transcript,
                "keyPoints": key_points,
                "summary": summary_text,
                "model": "llama3.2"
            })
            
        except Exception as e:
            return jsonify({"error": str(e)}), 500
            
        finally:
            # Delete temp file
            if os.path.exists(temp_path):
                os.remove(temp_path)
                
    else:
        return jsonify({"error": "Invalid file type"}), 400

@app.route('/api/health', methods=['GET'])
def health():
    ollama_running = False
    try:
        response = requests.get('http://localhost:11434/api/tags', timeout=5)
        if response.status_code == 200:
            ollama_running = True
    except:
        pass
        
    return jsonify({
        "whisper": True,
        "ollama": ollama_running,
        "model": "llama3.2"
    })

if __name__ == '__main__':
    app.run(port=5001, debug=True)
