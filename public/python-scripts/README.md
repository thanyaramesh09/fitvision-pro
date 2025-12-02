# FitSight Python Backend Scripts

These Python scripts are for **server-side video analysis**. They should be run on your own server (not in Lovable).

## Setup

```bash
pip install opencv-python mediapipe numpy pyttsx3
```

## Usage

Each script can be run with `--input` and `--output` CLI args for headless processing:

```bash
python bicepcurl.py --input /path/to/video.webm --output /path/to/analyzed.mp4
python squats.py --input /path/to/video.webm --output /path/to/analyzed.mp4
python pushup.py --input /path/to/video.webm --output /path/to/analyzed.mp4
python burpees.py --input /path/to/video.webm --output /path/to/analyzed.mp4
python jumpingjacks.py --input /path/to/video.webm --output /path/to/analyzed.mp4
python legraise.py --input /path/to/video.webm --output /path/to/analyzed.mp4
```

## Flask Server Example

Create a Flask server to handle video uploads and run analysis:

```python
from flask import Flask, request, jsonify
import subprocess
import uuid
import os

app = Flask(__name__)

@app.route('/session/upload', methods=['POST'])
def upload_video():
    file = request.files['video']
    session_id = str(uuid.uuid4())
    input_path = f'/tmp/{session_id}_input.webm'
    output_path = f'/tmp/{session_id}_output.mp4'
    
    file.save(input_path)
    
    exercise = request.form.get('exercise', 'bicepcurl')
    subprocess.run(['python', f'scripts/{exercise}.py', '--input', input_path, '--output', output_path])
    
    return jsonify({'sessionId': session_id, 'outputPath': output_path})

if __name__ == '__main__':
    app.run(port=5000, debug=True)
```

## Note

The React frontend in Lovable handles **real-time browser-based** pose detection using MediaPipe. These Python scripts provide **optional server-side post-processing** for recorded videos.
