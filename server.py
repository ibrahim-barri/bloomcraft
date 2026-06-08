'''
When you run this file you can start a local server on which the website is hosted.
'''
import http.server
import socketserver
import webbrowser
import os

PORT = 2222
DIRECTORY = os.path.abspath(os.path.dirname(__file__))

class MyHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

if __name__ == "__main__":
    with socketserver.TCPServer(("", PORT), MyHandler) as httpd:
        print(f"🌐 Server läuft auf http://localhost:{PORT}")
        webbrowser.open(f"http://localhost:{PORT}")
        httpd.serve_forever()
